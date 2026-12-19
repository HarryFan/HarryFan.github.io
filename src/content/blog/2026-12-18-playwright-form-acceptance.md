---
title: 'Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單'
description: '大家認識 Puppeteer，多半是因為爬蟲。同一套「用程式開瀏覽器」的能力，我拿來做另一件事：用 Playwright 照規格逐條驗收表單規則，像使用者一樣點、打字、看錯誤訊息，再截圖留證據。這篇講兩者差在哪、怎麼寫一條驗收測試，以及幾個讓測試不再時好時壞的習慣。'
pubDate: 2026-12-18
category: ['testing']
heroImage: '/blog/2026-12-18-playwright-form-acceptance/cover.png'
draft: false
---

**一句話：用程式開瀏覽器，不只能爬資料，也能代替你一條一條驗收表單。**

很多人第一次接觸 Puppeteer，是為了寫爬蟲：打開網頁、等它載入、把資料抓下來。

我後來發現，同樣的能力換個方向用，反而更有價值。我做的大多是規則很多的後台表單：這欄填了什麼，那欄就要必填；格式不對，就要出現哪一句紅字。這些規則，以前都是我自己一條一條點、一條一條看。

現在我交給 Playwright。

## Puppeteer 和 Playwright 差在哪

兩個都是「用程式控制瀏覽器」的工具，用法也很像。差別大概是這樣：

| | Puppeteer | Playwright |
|---|---|---|
| 開發團隊 | Google Chrome 團隊 | Microsoft |
| 瀏覽器 | 以 Chrome 為主（也支援 Firefox） | Chromium、Firefox、WebKit（Safari 的引擎） |
| 內建測試框架 | 沒有，要自己搭 | 有，`@playwright/test` |
| 等元素出現 | 常要自己寫等待 | 大多數操作會自動等 |

如果只是寫個小爬蟲，兩個都好用。如果要寫測試，我會選 Playwright：測試框架、截圖、錄影、追蹤紀錄全都內建，裝好就能用。

## 一條規則，一個測試

假設規格書上有這一條：

> R-03：手機號碼不是 09 開頭的 10 碼數字，點「送出」時要擋下，欄位下方顯示「手機號碼格式不正確」。

寫成 Playwright 測試：

```ts
import { test, expect } from '@playwright/test'

test('R-03 手機號碼格式不正確時，擋下送出', async ({ page }) => {
  await page.goto('/member/new')

  await page.getByLabel('手機號碼').fill('12345')
  await page.getByRole('button', { name: '送出' }).click()

  // 訊息要逐字比對，差一個字都不算過
  await expect(page.getByText('手機號碼格式不正確', { exact: true })).toBeVisible()
  // 資料不該送出：畫面還停在原本的頁面
  await expect(page).toHaveURL(/\/member\/new/)

  await page.screenshot({ path: 'evidence/R-03-negative.png', fullPage: true })
})

test('R-03 手機號碼正確時，可以送出', async ({ page }) => {
  await page.goto('/member/new')

  await page.getByLabel('手機號碼').fill('0912345678')
  await page.getByRole('button', { name: '送出' }).click()

  await expect(page.getByText('手機號碼格式不正確')).toHaveCount(0)
})
```

一條規則至少寫兩個測試：一個正向（填對的會過），一個反向（填錯的會被擋）。只測正向，你永遠不知道它是真的有檢查，還是根本沒檢查。

<figure>
  <img src="/blog/2026-12-18-playwright-form-acceptance/01-two-tests.png" alt="窗仔拿著 R-03 規則卡、脖子掛著相機，站在岔路口；左邊路牌「正向：0912345678」，右邊路牌「反向：12345」，終點是「手機號碼格式不正確」的牌子，兩條路的終點都打勾" loading="lazy" />
  <figcaption>一條規則，正反兩個測試，都拍照留證據。</figcaption>
</figure>

## 讓測試不再時好時壞的四個習慣

**一、用「使用者看得到的東西」找元素。**
`getByLabel('手機號碼')`、`getByRole('button', { name: '送出' })`，比 `#app > div:nth-child(3) input` 穩定很多。版面一改，CSS 選擇器就壞了，但欄位的名稱通常不會變。這樣寫還有一個附加好處：如果 Playwright 找不到這個欄位，往往代表 label 沒有正確綁在 input 上，那本身就是一個無障礙的問題。

**二、不要用 `waitForTimeout` 等。**
`await page.waitForTimeout(2000)` 是測試時好時壞的頭號原因。電腦快的時候浪費時間，電腦慢的時候兩秒又不夠。改用 `expect(...).toBeVisible()` 這類會自動等待的斷言，它會一直重試，等到條件成立或逾時為止。

**三、錯誤訊息逐字比對。**
規格寫「手機號碼格式不正確」，畫面顯示「手機格式不正確」，人眼很容易看過去，測試不會。加上 `exact: true`，差一個字就不算過。

**四、每一條都留證據。**
截圖存起來，檔名對應規則編號。驗收的時候不用口頭說「我測過了」，直接拿圖出來。測試失敗時，也可以打開 Playwright 的追蹤紀錄，看它每一步到底點了什麼：

```bash
npx playwright test --trace on
npx playwright show-trace test-results/某個測試/trace.zip
```

## 單元測試過了，為什麼還要這個？

我以前也覺得，邏輯有寫單元測試就夠了。後來發現，單元測試只能證明「函式算對了」，不能證明「使用者看到的是對的」。

規則函式回傳 `false` 是對的，但錯誤訊息可能沒顯示出來、可能被別的元件蓋住、可能出現在錯的欄位下面。這些只有真的打開畫面、真的去點，才會發現。

所以現在我的習慣是：**一條規則，要在瀏覽器裡實際操作過，才算完成。** Playwright 就是讓我不用每次都自己點的那個幫手。

## 順便講一下爬蟲

Playwright 一樣可以拿來爬資料，寫法跟上面差不多。只是爬別人的網站之前，記得先看對方的使用條款和 `robots.txt`，也不要短時間內大量請求，把對方的伺服器打掛。

---

**前端基本功，用我的方式再講一次**（系列）

1. [?. 和 ??：表單裡的 0，不該被當成「沒填」](/blog/2026-12-18-optional-chaining-nullish-coalescing/)
2. [閉包與作用域：Vue composable 為什麼會「共用到同一份資料」](/blog/2026-12-18-closure-scope-vue-composable/)
3. [Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單](/blog/2026-12-18-playwright-form-acceptance/)
4. [一鍵複製，不用再裝 Clipboard.js 了](/blog/2026-12-18-copy-to-clipboard-native/)
5. [前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去](/blog/2026-12-18-webhook-middleware-nodejs/)
6. [Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方](/blog/2026-12-18-vue2-to-vue3-debug-checklist/)
