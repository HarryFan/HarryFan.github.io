---
title: '一鍵複製，不用再裝 Clipboard.js 了'
description: '以前做「一鍵複製」幾乎都會裝 Clipboard.js，現在瀏覽器內建的 navigator.clipboard.writeText 就做得到。這篇講原生寫法、為什麼在 http 網址上會失效、要不要留舊瀏覽器的備案，最後包成一個 Vue 3 的 useCopy，按下去顯示「已複製」兩秒。'
pubDate: 2026-12-18
category: ['frontend', 'vue']
heroImage: '/blog/2026-12-18-copy-to-clipboard-native/cover.png'
draft: false
---

**一句話：現在的瀏覽器，一行 `navigator.clipboard.writeText()` 就能複製，大多數情況不用再裝套件。**

後台很常需要「一鍵複製」：複製訂單編號、複製優惠碼、複製分享連結。以前要做這個功能，幾乎都會裝 Clipboard.js，因為當時瀏覽器能用的只有 `document.execCommand('copy')`，寫起來很麻煩：要先建一個隱藏的 textarea、把文字塞進去、選取、執行、再刪掉。

現在不用了。

## 原生寫法

```js
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    console.log('已複製')
  } catch (err) {
    console.error('複製失敗', err)
  }
}
```

`writeText` 回傳的是 Promise，所以可以 `await`，也可以知道到底成功了沒。這點比舊寫法好很多：舊的 `execCommand` 失敗時常常什麼都不說。

## 本機好好的，上線就失效？

這是最常見的狀況，原因通常是這兩個：

**一、網址不是 https。**
`navigator.clipboard` 只能在「安全環境」使用：`https` 的網站，或是 `localhost`。所以本機開發時一切正常，部署到內網一個 `http://` 開頭的測試機，`navigator.clipboard` 就變成 `undefined`。

<figure>
  <img src="/blog/2026-12-18-copy-to-clipboard-native/01-https-only.png" alt="窗仔拿著寫著「優惠碼」的紙條，從開著的 https 門走過去，旁邊的 http 門上了鎖，箭頭繞過鎖住的門，指向剪貼簿" loading="lazy" />
  <figcaption>剪貼簿只開 https 這扇門。</figcaption>
</figure>

**二、不是使用者主動觸發的。**
瀏覽器不讓網頁在背景偷偷改你的剪貼簿，複製最好放在使用者點擊的事件裡。特別是先 `await` 打完 API、拿到資料才複製的情況，在 Safari 上比較容易失敗。可以的話，先把要複製的內容準備好，按下去就直接複製。

另外，如果你的頁面被放在別人的 iframe 裡，外層的 iframe 要加 `allow="clipboard-write"`，不然也會被擋。

## 要不要留舊寫法當備案？

如果你的網站一定是 https，而且不用支援很舊的瀏覽器，我會直接用原生寫法就好。

如果會跑在 http 的內網環境，可以留一個退路：

```js
async function copy(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  // 備案：舊的 execCommand（已被標為不建議使用，但大多數瀏覽器還能用）
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(textarea)
  if (!ok) throw new Error('複製失敗')
}
```

`execCommand` 已經被標為不建議使用，未來可能會被拿掉，所以它只是備案，不是主要寫法。

## 包成 Vue 3 的 useCopy

複製完要給使用者回饋，按鈕文字變成「已複製」，兩秒後再變回來。這種每個專案都會用到的東西，我會包成 composable：

```js
// useCopy.js
import { ref, onUnmounted } from 'vue'

export function useCopy(resetAfter = 2000) {
  const copied = ref(false)
  let timer = null

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      copied.value = true
      clearTimeout(timer)
      timer = setTimeout(() => (copied.value = false), resetAfter)
      return true
    } catch {
      copied.value = false
      return false
    }
  }

  onUnmounted(() => clearTimeout(timer))

  return { copied, copy }
}
```

用起來：

```vue
<script setup>
import { useCopy } from './useCopy'

const props = defineProps({ code: String })
const { copied, copy } = useCopy()
</script>

<template>
  <button type="button" @click="copy(props.code)">
    {{ copied ? '已複製' : '複製優惠碼' }}
  </button>
</template>
```

`timer` 被關在 composable 的閉包裡，元件卸載時順手清掉，不會留下跑到一半的計時器。

如果專案裡已經有裝 VueUse，它也有現成的 `useClipboard`，功能差不多，直接用就好。

## 小結

| 情況 | 建議 |
|---|---|
| 網站是 https、不用支援舊瀏覽器 | `navigator.clipboard.writeText` 就好 |
| 會在 http 內網執行 | 原生寫法加上 `execCommand` 備案 |
| 頁面放在別人的 iframe 裡 | 外層 iframe 要加 `allow="clipboard-write"` |
| 已經有裝 VueUse | 直接用 `useClipboard` |

很多以前一定要裝的套件，現在瀏覽器都內建了。少裝一個套件，就少一個要更新、要擔心安全性的東西。

---

**前端基本功，用我的方式再講一次**（系列）

1. [?. 和 ??：表單裡的 0，不該被當成「沒填」](/blog/2026-12-18-optional-chaining-nullish-coalescing/)
2. [閉包與作用域：Vue composable 為什麼會「共用到同一份資料」](/blog/2026-12-18-closure-scope-vue-composable/)
3. [Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單](/blog/2026-12-18-playwright-form-acceptance/)
4. [一鍵複製，不用再裝 Clipboard.js 了](/blog/2026-12-18-copy-to-clipboard-native/)
5. [前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去](/blog/2026-12-18-webhook-middleware-nodejs/)
6. [Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方](/blog/2026-12-18-vue2-to-vue3-debug-checklist/)
