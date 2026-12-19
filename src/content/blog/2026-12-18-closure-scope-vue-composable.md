---
title: '閉包與作用域：Vue composable 為什麼會「共用到同一份資料」'
description: '閉包聽起來很抽象，但寫 Vue 3 的人其實每天都在用：每個 composable 都是一個閉包。這篇用白話講作用域和閉包，再講三個實際會踩到的坑：ref 放錯位置變成全站共用、setTimeout 拿到舊的值、元件卸載了計時器還在跑。'
pubDate: 2026-12-18
category: ['vue', 'frontend']
heroImage: '/blog/2026-12-18-closure-scope-vue-composable/cover.png'
draft: false
---

**一句話：閉包就是「函式會記得它被建立時，旁邊有哪些變數」。**

閉包是面試很愛問的題目，但很多人背得出定義，寫程式時卻沒意識到自己在用。如果你寫 Vue 3，其實你每天都在用：**每一個 composable，都是一個閉包。**

這篇不從教科書的定義開始，直接從 Vue 會踩到的坑講起。

## 先講作用域：變數住在哪裡

作用域就是「變數在哪裡看得到」。JavaScript 有三種：

```js
const site = '後台'        // 全域：哪裡都看得到

function save() {
  const url = '/api/save'  // 函式作用域：只有 save 裡面看得到

  if (true) {
    let retry = 3          // 區塊作用域：只有這個 {} 裡面看得到
  }
  // 這裡看不到 retry
}
```

`let` 和 `const` 是區塊作用域，`var` 是函式作用域。現在寫程式幾乎不用 `var`，最大的原因就是下面這題經典考題：

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100)
}
// 印出 3、3、3

for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100)
}
// 印出 0、1、2
```

`var` 只有一個 `i`，三個 callback 執行的時候，迴圈早就跑完了，大家看到的都是同一個 `3`。`let` 每一圈都是新的 `i`，每個 callback 記得的是自己那一圈的值。

「callback 記得自己那一圈的 `i`」，這就是閉包。

## 閉包：函式帶著它的背包

```js
function createCounter() {
  let count = 0
  return function () {
    count++
    return count
  }
}

const a = createCounter()
a() // 1
a() // 2

const b = createCounter()
b() // 1
```

`createCounter` 執行完就結束了，照理說 `count` 應該跟著消失。但回傳的那個函式還用得到它，所以 `count` 被留下來，像背包一樣跟著函式走。

而且每呼叫一次 `createCounter`，就是一個新的背包。`a` 和 `b` 各算各的。

## Vue 的 composable，就是這個寫法

把上面的例子換成 Vue 3：

```js
// useCounter.js
import { ref } from 'vue'

export function useCounter() {
  const count = ref(0)
  const increment = () => count.value++
  return { count, increment }
}
```

每個元件呼叫 `useCounter()`，都會拿到自己的 `count`。跟 `createCounter` 一模一樣。

## 坑一：ref 放錯位置，變成全站共用

這是我看過最多人踩的坑：

```js
// useFilter.js
import { ref } from 'vue'

const keyword = ref('') // ← 放在函式外面

export function useFilter() {
  return { keyword }
}
```

`keyword` 放在函式外面，它就不在「背包」裡，而是整個模組共用的變數。結果 A 頁面輸入搜尋關鍵字，切到 B 頁面，搜尋框裡竟然已經有字了。

**放在函式裡面：每次呼叫一份。放在函式外面：全站共用一份。**

這不一定是錯。像登入的使用者資訊，本來就該全站共用，就可以故意放在外面（不過這種需求，用 Pinia 會更清楚）。重點是，你要知道自己選的是哪一種。

<figure>
  <img src="/blog/2026-12-18-closure-scope-vue-composable/01-backpack.png" alt="左邊三個窗仔各背一個寫著 count:1 的小背包，標題「放在函式裡：一人一份」；右邊三個窗仔用繩子共用一個大背包，標題「放在外面：全站共用」" loading="lazy" />
  <figcaption>放在函式裡一人一份，放在外面全站共用。</figcaption>
</figure>

## 坑二：setTimeout 拿到的是舊的值

```js
const keyword = ref('')

function search() {
  const text = keyword.value      // 現在就把值拿出來
  setTimeout(() => {
    api.search(text)              // 0.5 秒後用的是「當時」的值
  }, 500)
}
```

`text` 是在呼叫 `search()` 的那一刻存起來的。這 0.5 秒之間使用者如果又改了關鍵字，送出去的還是舊的。

如果想要用「最新的值」，就在 callback 裡面才去讀 `keyword.value`。如果想要用「當下的值」，就先存起來。兩種都對，看需求。重點是你知道閉包記住的是哪一個。

## 坑三：元件不見了，計時器還在跑

防抖（debounce）是閉包最經典的應用：

```js
export function useDebounce(fn, delay = 300) {
  let timer = null
  const run = (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
  const cancel = () => clearTimeout(timer)
  return { run, cancel }
}
```

`timer` 被關在閉包裡，每次呼叫 `run` 都先清掉上一個，只有最後一次會真的執行。

但如果使用者打完字就馬上離開頁面，計時器還在，0.3 秒後照樣打 API，甚至去改一個已經不存在的元件的狀態。所以在元件裡用的時候，記得收尾：

```js
import { onUnmounted } from 'vue'

const { run, cancel } = useDebounce(search)
onUnmounted(cancel)
```

閉包會讓變數一直活著。不需要的時候，要自己幫它收掉。

## 小結

| 你寫的東西 | 背後的閉包 |
|---|---|
| composable 裡的 `ref` | 每次呼叫一個新背包 |
| composable 外面的 `ref` | 全站共用一份，要確定是故意的 |
| `setTimeout` 裡用的變數 | 記住的是建立時拿到的值 |
| debounce 的 `timer` | 被關在閉包裡，離開頁面要記得清掉 |

閉包不是面試才會用到的觀念。它決定了你的資料是「每個元件一份」還是「全站共用」，這是寫 Vue 每天都在做的決定。

---

**前端基本功，用我的方式再講一次**（系列）

1. [?. 和 ??：表單裡的 0，不該被當成「沒填」](/blog/2026-12-18-optional-chaining-nullish-coalescing/)
2. [閉包與作用域：Vue composable 為什麼會「共用到同一份資料」](/blog/2026-12-18-closure-scope-vue-composable/)
3. [Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單](/blog/2026-12-18-playwright-form-acceptance/)
4. [一鍵複製，不用再裝 Clipboard.js 了](/blog/2026-12-18-copy-to-clipboard-native/)
5. [前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去](/blog/2026-12-18-webhook-middleware-nodejs/)
6. [Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方](/blog/2026-12-18-vue2-to-vue3-debug-checklist/)
