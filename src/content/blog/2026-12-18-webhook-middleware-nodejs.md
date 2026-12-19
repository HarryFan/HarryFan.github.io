---
title: '前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去'
description: '兩個系統要互相傳資料，但彼此不認識怎麼辦？中間放一個小小的 Node.js 服務：A 系統一有變動就打 Webhook 過來，它整理好資料再轉給 B 系統。這篇用我做過的電商會員同步當例子，講中介層最重要的五件事：驗證簽章、先回 200、不要重複處理、失敗要留紀錄、金鑰不能寫死。'
pubDate: 2026-12-18
category: ['backend']
heroImage: '/blog/2026-12-18-webhook-middleware-nodejs/cover.png'
draft: false
---

**一句話：中介層就是兩個系統之間的翻譯兼總機，A 一有變動就通知它，它整理好再轉給 B。**

我是寫前端的，但這幾年接案，越來越常碰到這種需求：

> 「我們的電商平台有會員資料，客服平台也有一份。能不能讓會員一註冊、一更新，客服那邊就自動同步？」

兩個平台都是現成的服務，不能改它們的程式。能做的，就是在中間放一個小服務：電商平台一有變動，就打 Webhook 通知它；它把資料整理成客服平台看得懂的格式，再呼叫客服平台的 API。

我做過一個電商平台同步到客服平台的會員資料中介層。程式本身不難，難的是「上線之後不出事」。下面是我覺得最重要的五件事。

## 先看整體流程

```
電商平台 ──Webhook──▶ 中介層（Node.js）──API──▶ 客服平台
          會員有變動      驗證、整理、轉格式       建立／更新聯絡人
```

用 Express 寫，最簡單的骨架長這樣：

```js
import express from 'express'

const app = express()

app.post('/webhooks/member', express.raw({ type: 'application/json' }), async (req, res) => {
  // 下面五件事，都在這裡發生
})

app.listen(process.env.PORT || 3000)
```

注意這裡用的是 `express.raw`，不是 `express.json`。原因在第一件事。

## 一、驗證簽章：確定真的是平台打來的

Webhook 的網址是公開的，任何人都可以對它送 POST。如果不驗證，別人隨便送一包假資料，你就把它同步進客服平台了。

大多數平台會用一把共用的密鑰，對內容算出一個簽章（常見的是 HMAC-SHA256），放在 header 裡一起送來。你用同一把密鑰再算一次，對得上才處理：

```js
import crypto from 'node:crypto'

function isValidSignature(rawBody, signature, secret) {
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature || '')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
```

兩個細節：

- **要用原始內容算。** 如果先用 `express.json()` 解析成物件、再轉回字串，空白和順序可能跟原本不一樣，簽章就永遠對不上。這就是上面用 `express.raw` 的原因。
- **用 `timingSafeEqual` 比對。** 直接用 `===` 比字串，理論上可以從比對花的時間推測出正確的簽章。

每個平台的 header 名稱、編碼方式（hex 或 base64）都不太一樣，照它的文件寫。

## 二、先回 200，再慢慢處理

平台送出 Webhook 之後，通常只等幾秒。你如果先去呼叫客服平台的 API、等它回應、再回覆，一慢就逾時。平台以為你沒收到，就會**重送**。

所以順序是：驗證通過，馬上回 200，再在背景處理。

```js
if (!isValidSignature(req.body, req.get('X-Signature'), process.env.WEBHOOK_SECRET)) {
  return res.status(401).end()
}

res.status(200).end() // 先告訴平台：收到了

const event = JSON.parse(req.body.toString('utf8'))
await handleEvent(event) // 再慢慢處理
```

量大的話，比較穩的做法是先把事件丟進佇列，由另一個程式一筆一筆處理。量不大的話，像上面這樣就夠用。

## 三、同一筆事件，不要處理兩次

就算你回得很快，網路還是可能出問題，平台還是可能重送。所以要假設：**同一筆事件，一定會收到不只一次。**

做法是記住處理過的事件編號：

```js
async function handleEvent(event) {
  if (await processedEvents.has(event.id)) return // 處理過了，直接跳過
  await syncMemberToCrm(event.data)
  await processedEvents.add(event.id)
}
```

`processedEvents` 要存在資料庫或 Redis 這種重開機也不會消失的地方，不能只放在記憶體裡。

另一個保險是讓「同步」這個動作本身就能重複做：用 email 或會員編號去找客服平台上的聯絡人，有就更新、沒有才建立。這樣就算真的處理了兩次，結果也一樣。

## 四、失敗要留下紀錄，而且要能重來

客服平台的 API 也會有掛掉、限流、回錯誤的時候。最怕的是失敗了沒人知道，等客服發現某個會員的資料不對，已經是一個月後的事。

我會做三件事：

1. **每一筆失敗都寫進紀錄**：事件編號、會員是誰、錯誤訊息、發生時間。
2. **暫時性的錯誤自動重試**：例如逾時、429（請求太多），隔一段時間再試，每次間隔拉長一點。
3. **一直失敗的，留下來給人處理**：重試幾次還是不行，就停下來發通知，等人看過再手動重送。

## 五、金鑰和 Token，絕對不要寫在程式裡

Webhook 密鑰、客服平台的 API Token，全部放在環境變數裡，不要寫進程式碼，也不要 commit 進 git。

```js
const crmToken = process.env.CRM_API_TOKEN
```

我的服務部署在雲端平台上，金鑰就設定在平台的環境變數裡。還有一件很重要的事：**金鑰要能換。** 萬一哪天懷疑外洩了，你要能在幾分鐘內換一把新的，而不是要改程式、重新部署才能換。

<figure>
  <img src="/blog/2026-12-18-webhook-middleware-nodejs/01-five-checks.png" alt="窗仔戴著耳機當總機，桌上依序是驗章、200 回條、處理過名冊、失敗紀錄筆記本、上鎖的金鑰盒，信從左邊進來，通過五關後從右邊送出" loading="lazy" />
  <figcaption>五道關卡都過了，才把資料轉出去。</figcaption>
</figure>

## 小結

| 要做的事 | 沒做會怎樣 |
|---|---|
| 驗證簽章 | 任何人都能送假資料進來 |
| 先回 200 | 平台逾時重送，越送越多 |
| 記住處理過的事件 | 同一個會員被建立兩次 |
| 失敗留紀錄、能重試 | 資料錯了一個月才發現 |
| 金鑰放環境變數、能更換 | 外洩時只能手忙腳亂 |

寫前端的人常覺得後端很遠。但像這種中介層，邏輯不複雜，Node.js 也是熟悉的 JavaScript。多想一步「上線之後會出什麼事」，前端工程師也能把它做得很穩。

---

**前端基本功，用我的方式再講一次**（系列）

1. [?. 和 ??：表單裡的 0，不該被當成「沒填」](/blog/2026-12-18-optional-chaining-nullish-coalescing/)
2. [閉包與作用域：Vue composable 為什麼會「共用到同一份資料」](/blog/2026-12-18-closure-scope-vue-composable/)
3. [Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單](/blog/2026-12-18-playwright-form-acceptance/)
4. [一鍵複製，不用再裝 Clipboard.js 了](/blog/2026-12-18-copy-to-clipboard-native/)
5. [前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去](/blog/2026-12-18-webhook-middleware-nodejs/)
6. [Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方](/blog/2026-12-18-vue2-to-vue3-debug-checklist/)
