---
title: '?. 和 ??：表單裡的 0，不該被當成「沒填」'
description: '後台表單最常見的兩種資料問題：API 回來的物件少了一層，畫面直接壞掉；庫存填了 0，卻被顯示成「未設定」。用可選鏈 ?. 和空值合併 ?? 解決，順便講 ?? 跟 || 差在哪、什麼時候不該用 ?.。'
pubDate: 2026-12-18
category: ['frontend']
heroImage: '/blog/2026-12-18-optional-chaining-nullish-coalescing/cover.png'
draft: false
---

**一句話：`?.` 讓你安全地往下讀資料，`??` 只在「真的沒有值」的時候才給預設值。**

我寫了很多年的後台和表單，最常遇到的資料問題，其實就兩種：

1. API 回來的物件少了一層，畫面直接噴錯，整頁白掉。
2. 使用者明明填了 `0`，畫面卻顯示「未設定」。

這兩個問題，剛好對應 JavaScript 的兩個運算子：可選鏈 `?.` 和空值合併 `??`。

## 問題一：資料少一層，整頁壞掉

假設商品資料長這樣：

```js
const product = {
  name: '保溫瓶',
  supplier: null, // 這個商品還沒設定供應商
}
```

畫面要顯示供應商的聯絡人：

```js
product.supplier.contact.name
// TypeError: Cannot read properties of null (reading 'contact')
```

`supplier` 是 `null`，往下讀就直接報錯。以前的寫法是一層一層檢查：

```js
product.supplier && product.supplier.contact && product.supplier.contact.name
```

能動，但很難讀。層數一多，一整行都是重複的變數名稱。

## 解法：可選鏈 `?.`

```js
product.supplier?.contact?.name // undefined，不會報錯
```

`?.` 的意思是：**前面如果是 `null` 或 `undefined`，就停下來回傳 `undefined`，後面不用再算了。**

它不只能讀屬性，還有兩種寫法很常用：

```js
// 讀陣列或動態的 key
order.items?.[0]?.price

// 呼叫「可能不存在」的函式
props.onChange?.(value)
```

最後一種在寫元件時特別好用：外面有傳 callback 就呼叫，沒傳就算了。

## 問題二：填了 0，卻顯示「未設定」

後台的庫存欄位，常常這樣寫預設值：

```js
const label = product.stock || '未設定'
```

`stock` 是 `undefined` 的時候，顯示「未設定」，沒問題。但如果倉庫真的賣光了，`stock` 是 `0`：

```js
0 || '未設定' // '未設定'
```

庫存明明是 0，畫面卻說「未設定」。管理員看到，還以為是資料沒填。

問題出在 `||`：只要左邊是 **falsy**，它就換成右邊的值。而 `0`、`''`（空字串）、`false`、`NaN` 全都是 falsy。

## 解法：空值合併 `??`

```js
const label = product.stock ?? '未設定'

0 ?? '未設定'         // 0
'' ?? '未設定'        // ''
null ?? '未設定'      // '未設定'
undefined ?? '未設定' // '未設定'
```

`??` 只在左邊是 `null` 或 `undefined` 時，才換成右邊的值。`0` 和空字串都是「有填」，會被保留下來。

| 左邊的值 | `x \|\| '預設'` | `x ?? '預設'` |
|---|---|---|
| `0` | `'預設'` | `0` |
| `''` | `'預設'` | `''` |
| `false` | `'預設'` | `false` |
| `null` | `'預設'` | `'預設'` |
| `undefined` | `'預設'` | `'預設'` |

我自己的判斷方式：**數字、勾選框、可以留白的文字，一律用 `??`。** 只有「空字串也要當成沒填」的情況，才用 `||`。

<figure>
  <img src="/blog/2026-12-18-optional-chaining-nullish-coalescing/01-zero-is-not-empty.png" alt="兩個篩網：寫著 || 的篩網把 0 和空白都篩進「預設」箱子，寫著 ?? 的篩網只篩掉 null，0 留了下來；窗仔在旁邊比讚，上方寫著「0 也是有填」" loading="lazy" />
  <figcaption>|| 會把 0 和空白一起篩掉，?? 只篩掉真的沒有值的。</figcaption>
</figure>

## 兩個一起用

```js
const contactName = product.supplier?.contact?.name ?? '尚未指定'
```

往下讀，讀不到就給預設值。這一行，大概是我在後台專案裡打最多次的寫法。

## 三個要注意的地方

**一、`?.` 不要撒滿整個專案。**
`?.` 會把錯誤安靜地吞掉。如果某個欄位「一定要有」，例如訂單編號，沒有就代表資料出問題了，那就不該用 `?.` 讓它默默變成 `undefined`。讓它報錯，反而比較早發現 bug。

**二、`??` 不能直接跟 `||`、`&&` 混用。**

```js
a || b ?? c   // SyntaxError
(a || b) ?? c // 加括號就可以
```

這是語言刻意的設計，逼你把優先順序寫清楚。

**三、Vue 2.6 的 template 不能用。**
Vue 3 和 Vue 2.7 的 template 都可以直接寫 `?.` 和 `??`。如果專案還在 Vue 2.6，template 會編譯失敗，要改寫在 computed 裡。這也是升級 Vue 3 之後，我覺得寫起來最舒服的小地方之一。

## 順便一提：`??=`

如果只是想「沒有值才補預設值」，可以更短：

```js
form.quantity ??= 1
// 等於 form.quantity = form.quantity ?? 1
```

適合用在初始化表單資料：使用者已經填過的值不會被覆蓋，沒填的才補上預設值。

---

**前端基本功，用我的方式再講一次**（系列）

1. [?. 和 ??：表單裡的 0，不該被當成「沒填」](/blog/2026-12-18-optional-chaining-nullish-coalescing/)
2. [閉包與作用域：Vue composable 為什麼會「共用到同一份資料」](/blog/2026-12-18-closure-scope-vue-composable/)
3. [Puppeteer 拿來爬資料，我拿 Playwright 來驗收表單](/blog/2026-12-18-playwright-form-acceptance/)
4. [一鍵複製，不用再裝 Clipboard.js 了](/blog/2026-12-18-copy-to-clipboard-native/)
5. [前端也能寫的中介層：用 Node.js 接 Webhook，把會員資料同步過去](/blog/2026-12-18-webhook-middleware-nodejs/)
6. [Vue 2 升 Vue 3，畫面怪怪的時候我先查這幾個地方](/blog/2026-12-18-vue2-to-vue3-debug-checklist/)
