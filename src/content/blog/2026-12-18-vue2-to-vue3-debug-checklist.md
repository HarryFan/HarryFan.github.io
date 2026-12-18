---
title: 'Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方'
description: 'Vue 2 升 Vue 3 之後，最麻煩的不是報錯，而是不報錯：事件觸發兩次、v-model 綁不上、陣列改了 watch 卻沒反應。這篇整理升級後最常見的七種「怪怪的」，每一種寫上症狀、原因和改法，最後附上我用來找問題的工具。'
pubDate: 2026-12-18
category: 'frontend'
heroImage: '/blog/2026-12-18-vue2-to-vue3-debug-checklist/cover.png'
draft: false
---

**一句話：Vue 3 升級最難的不是報錯，是不報錯但行為變了。**

我參與過一次後台系統從 Vue 2 全面升級到 Vue 3。編譯錯誤其實最好處理，錯誤訊息會直接告訴你哪一行有問題。真正花時間的，是那些**畫面能跑、但行為怪怪的**地方：點一下送出了兩次、輸入框打了字沒反應、清單改了畫面沒更新。

這篇把這種「怪怪的」整理成一張檢查表。每一項都寫症狀、原因和改法。

## 一、事件觸發了兩次

**症狀：** 點一下按鈕，`submit` 跑了兩次，API 打了兩次。

**原因：** Vue 3 的元件，如果 `emit` 了一個事件，卻沒有在 `emits` 裡宣告，父層綁的監聽器會被當成「原生事件」，同時掛到元件最外層的元素上。如果這個事件名稱剛好跟原生事件一樣，例如 `click`，就會觸發兩次：一次是你 emit 的，一次是瀏覽器原生的。

**改法：** 每個元件都把要 emit 的事件宣告清楚。

```js
// <script setup>
const emit = defineEmits(['click', 'submit'])
```

這是我最推薦升級時第一個做的事：一次把所有元件的 `emits` 補齊。

<figure>
  <img src="/blog/2026-12-18-vue2-to-vue3-debug-checklist/01-click-twice.png" alt="窗仔按了一下按鈕，頭上冒出兩個一模一樣的「送出！」對話框和問號，旁邊一張清單寫著「emits 補齊了嗎？」並打了一個橘色大勾" loading="lazy" />
  <figcaption>按一下送出兩次，先查 emits。</figcaption>
</figure>

## 二、自己做的表單元件，v-model 綁不上

**症狀：** 自訂的輸入元件，在 Vue 2 用 `v-model` 好好的，升級後打字沒反應。

**原因：** 元件上的 `v-model`，背後用的名稱改了：

| | Vue 2 | Vue 3 |
|---|---|---|
| 傳進來的值 | `value` | `modelValue` |
| 更新的事件 | `input` | `update:modelValue` |

**改法：**

```js
const props = defineProps({ modelValue: String })
const emit = defineEmits(['update:modelValue'])

function onInput(e) {
  emit('update:modelValue', e.target.value)
}
```

Vue 3.4 之後也可以直接用 `defineModel()`，更短。

## 三、陣列改了，watch 沒反應

**症狀：** 對陣列 `push` 一筆資料，畫面有更新，但 `watch` 沒有被觸發。

**原因：** 在 Vue 3 裡，`watch` 盯一個用 `ref` 宣告的陣列時，預設只在「整個陣列被換掉」時觸發。在陣列裡面加、刪、改，要加上 `deep: true` 才會觸發。

**改法：**

```js
watch(list, (val) => {
  save(val)
}, { deep: true })
```

反過來說，Vue 2 時代為了觸發更新寫的 `this.$set`、`Vue.set`，在 Vue 3 都不需要了，可以直接拿掉。

## 四、class 和 style 跑到奇怪的地方

**症狀：** 父層傳給元件的 class，Vue 2 時只套在最外層，升級後出現在不該出現的元素上；或是元件裡面的監聽器失效了。

**原因：** Vue 3 拿掉了 `$listeners`，事件監聽器全部併進 `$attrs`。而且 `class` 和 `style` 現在也算在 `$attrs` 裡。如果元件寫了 `inheritAttrs: false`，再用 `v-bind="$attrs"` 綁到裡面某個元素上，class、style 和事件會全部一起跟過去。

**改法：** 檢查每個用到 `inheritAttrs: false` 或 `$listeners` 的元件，確定 `$attrs` 綁在你想要的那個元素上。

## 五、v-if 和 v-for 寫在一起，結果變了

**症狀：** 同一個元素上同時寫了 `v-for` 和 `v-if`，升級後報錯說找不到變數，或是過濾的結果不一樣了。

**原因：** 兩者的優先順序反過來了。Vue 2 是 `v-for` 先跑，Vue 3 是 `v-if` 先跑。所以 `v-if` 裡用到迴圈變數時，Vue 3 會找不到。

**改法：** 本來就不建議寫在一起。先用 computed 過濾好資料，或是把 `v-for` 移到外面的 `<template>` 上。

```vue
<template v-for="item in items" :key="item.id">
  <li v-if="item.visible">{{ item.name }}</li>
</template>
```

## 六、filter 和 event bus 都不見了

**症狀：** template 裡的 `{{ price | currency }}` 報錯；用 `this.$on`、`this.$off` 做的事件匯流排失效。

**原因：** Vue 3 拿掉了 filters，也拿掉了元件實例上的 `$on`、`$off`、`$once`。

**改法：**

- filter 改成普通的函式或 computed：`{{ formatCurrency(price) }}`
- event bus 改用小套件 [mitt](https://github.com/developit/mitt)，或是乾脆改用 Pinia 管共用的狀態。

## 七、UI 套件跟著換，行為也跟著變

**症狀：** 元件的 props 名稱、事件名稱、插槽都對不上。

**原因：** Element UI 不支援 Vue 3，要換成 Element Plus 或其他套件。我們那次是換成 Ant Design Vue。換套件不只是改 import，每個元件的 API 都要重新對一遍。

**改法：** 不要在專案裡直接到處用第三方元件，先包一層自己的元件（例如 `BaseButton`、`BaseSelect`）。升級或換套件時，只要改這一層。我們後來也是這樣整理出共用元件庫，再配上 Storybook，一個元件一個元件對畫面。

## 找問題的兩個工具

**一、Vue 的 migration build（`@vue/compat`）。**
它讓專案先用「相容模式」跑在 Vue 3 上，所有 Vue 2 的寫法還能動，但會在 console 印出警告，告訴你哪裡用到了改過的行為。照著警告一個一個改，改完再拿掉相容模式。

**二、Vue Devtools。**
事件觸發兩次、資料沒更新這類問題，打開 Devtools 看事件紀錄和元件狀態，通常很快就知道是哪個元件出的事。

## 小結

| 症狀 | 先查 |
|---|---|
| 事件觸發兩次 | `emits` 有沒有宣告 |
| v-model 沒反應 | `modelValue`／`update:modelValue` |
| 陣列改了 watch 沒動 | `deep: true` |
| class、事件跑錯地方 | `$attrs` 和 `inheritAttrs` |
| v-if 找不到變數 | 跟 v-for 寫在同一個元素上 |
| filter、$on 報錯 | 改成函式、mitt 或 Pinia |
| UI 元件全部對不上 | 先包一層自己的元件 |

升級不是一次把所有東西改完，而是讓相容模式先跑起來，再一個警告、一個警告慢慢清掉。

---

**前端基本功，用我的方式再講一次**（系列）

1. [?. 和 ??：表單裡的 0，不該被當成「沒填」](/blog/2026-12-18-optional-chaining-nullish-coalescing/)
2. [閉包與作用域：Vue composable 為什麼會「共用到同一份資料」](/blog/2026-12-18-closure-scope-vue-composable/)
3. [Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單](/blog/2026-12-18-playwright-form-acceptance/)
4. [一鍵複製，不用再裝 Clipboard.js 了](/blog/2026-12-18-copy-to-clipboard-native/)
5. [前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去](/blog/2026-12-18-webhook-middleware-nodejs/)
6. [Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方](/blog/2026-12-18-vue2-to-vue3-debug-checklist/)
