---
title: '叫得出名字，AI 才做得對：52 個文字動畫與運鏡術語，我怎麼拿來寫 prompt 和 GSAP'
description: '跟 AI 說「標題帥一點跳出來」，它每次給的都不一樣。techpill.ai 整理了 40 個文字動畫和 12 個運鏡的英文名稱，我挑出最常用的幾個，對照成 GSAP 和 CSS 寫法，也整理了寫動畫 prompt 的公式，以及 Dolly In 跟 Zoom In 到底差在哪。'
pubDate: 2026-12-20
category: ['creative', 'ai-media']
heroImage: '/blog/2026-12-20-motion-terms-prompt-vocabulary/cover.png'
draft: true
---

> 這篇的術語清單來自 <a href="https://techpill.netlify.app/motion-terms/" target="_blank" rel="noopener noreferrer">techpill.ai 的「Text motion 及運鏡 terms」</a>（Prompt Pack 10），每個效果都有示範影片，建議直接打開看。GSAP 與 CSS 寫法是我自己補的，2026/12/20 整理。

**一句話：動畫做不出你要的樣子，常常不是 AI 不會，而是你沒講出它的名字。**

## 為什麼我需要這份清單

我上個月寫過一篇〈[沒靈感、不會配色、叫不出動效名字？](/blog/2026-11-20-six-ui-inspiration-sites/)〉，裡面最痛的就是最後一點：**看到很酷的動效，卻叫不出名字。**

叫不出名字，就只能跟 AI 形容：「標題要有感覺地跳出來」、「字幕要很有節奏」。結果每次生出來都不一樣，改來改去，最後還是自己打開 GSAP 調參數。

我平常會遇到動畫的地方有三種：

- 前端頁面：落地頁的標題進場、數字統計、品牌字。
- 短影音：Podcast 精華片段的字幕、片頭標題。
- AI 影片：跟影片模型描述鏡頭要怎麼動。

這三種情況，其實都卡在同一件事：**要用對方聽得懂的詞，把畫面講清楚。** techpill.ai 這份清單剛好把詞整理好了。

<figure>
  <img src="/blog/2026-12-20-motion-terms-prompt-vocabulary/01-name-it.png" alt="左邊窗仔對著小機器人比手畫腳，對話框裡只有一團亂線，機器人頭上冒問號；右邊窗仔拿出寫著「Stagger In」的小卡，機器人眼睛發亮，螢幕上的方塊一個一個依序出現" loading="lazy" />
  <figcaption>用形容的，AI 只能猜；叫出名字，它就知道要做什麼。</figcaption>
</figure>

---

## 52 個術語，分成 6 類

| 分類 | 數量 | 用途 | 例子 |
| --- | --- | --- | --- |
| 衝擊系 Impact | 8 | 出場時抓住視線 | Pop In、Stagger In |
| 切換系 Switch | 8 | 同一個位置換成另一句話 | Typewriter、Rolling Counter |
| 流動系 Flow | 8 | 讓文字持續動 | Marquee、Word-by-Word Captions |
| 空間系 Depth | 8 | 加入前後景深 | Blur Reveal、Tracking In |
| 質感系 Style | 8 | 同一個字換一種質感 | Highlighter、Shine Sweep |
| 運鏡 Camera | 12 | 鏡頭怎麼移動 | Dolly In、Orbit |

完整清單和示範影片請看原網站，它還有「複製全部」按鈕，可以一次把 52 個術語貼進筆記或 AI 對話裡。

---

## 我最常用的 6 個，換成程式碼長這樣

名字的好處是：講給 AI 聽它懂，自己寫 code 也有方向。下面是我在 Vue 專案裡實際會用到的幾個，用 GSAP 或 CSS 寫。

### 1. Stagger In（逐字錯開）

每個字依序延遲進場，最常用在大標題。

```js
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

const split = SplitText.create('.hero-title', { type: 'chars' })
gsap.from(split.chars, {
  opacity: 0,
  y: 20,
  duration: 0.4,
  stagger: 0.05, // 每個字晚 0.05 秒
  ease: 'power2.out',
})
```

GSAP 現在連 SplitText 外掛都免費了，不用再自己拆字。

### 2. Blur Reveal（模糊浮現）

從失焦變清楚，適合副標或第二段文字，比單純淡入更有層次。

```js
gsap.from('.hero-subtitle', {
  opacity: 0,
  filter: 'blur(12px)',
  duration: 0.8,
  delay: 2,
  ease: 'power2.out',
})
```

### 3. Tracking In（字距收攏）

字距從很寬慢慢收窄，常見於品牌字和精品廣告，一用就有「高級感」。

```js
gsap.from('.brand-name', {
  opacity: 0,
  letterSpacing: '0.6em',
  duration: 1.2,
  ease: 'power3.out',
})
```

### 4. Rolling Counter（數字滾動）

數字跑到目標值，用在「服務 1,280 位客戶」這種統計區塊。

```js
const el = document.querySelector('.stat-number')
const counter = { value: 0 }

gsap.to(counter, {
  value: 1280,
  duration: 1.5,
  ease: 'power1.out',
  onUpdate: () => {
    el.textContent = Math.round(counter.value).toLocaleString()
  },
})
```

要注意：這段做出來是「數字往上跳」。原網站的 Rolling Counter 是每個位數各自像滾輪一樣捲動，要做到那樣，得把每一位數拆成一條 0～9 的直欄，再用 `translateY` 捲到對的位置。跟 AI 講的時候，名字講對，它就知道你要的是哪一種。

### 5. Highlighter（螢光筆）

螢光色由左到右劃過重點字，純 CSS 就能做。

```css
.mark {
  background: linear-gradient(#fde047, #fde047) no-repeat 0 85% / 0% 40%;
  transition: background-size 0.6s ease-out;
}

.mark.is-on {
  background-size: 100% 40%;
}
```

捲動到畫面時再幫它加上 `is-on`，就會一筆劃過去。

### 6. Word-by-Word Captions（逐詞字幕）

每次只顯示一個詞，跟著說話速度跳。這個我不是在網頁上用，而是在短影音字幕。做法是先用語音辨識拿到每個詞的時間點，再照時間點一個一個顯示。以前我只會說「字幕要有節奏感」，現在直接講 Word-by-Word Captions，對方就知道要什麼了。

---

## 寫動畫 prompt 的公式

原網站整理了兩個公式，我覺得很實用：

- **文字動畫**：效果名＋時長＋緩動＋先後順序
- **運鏡**：運鏡名＋方向＋速度＋主體

套到前面的例子，交給 Claude 或 Codex 寫動畫時，我會這樣講：

> 首頁大標題用 Stagger In 逐字進場，每個字間隔 0.05 秒，ease-out；停兩秒後，副標用 Blur Reveal 浮現；最下面的統計數字用 Rolling Counter，1.5 秒跑到 1,280。用 GSAP 寫成 Vue 3 的 composable。

比起「標題帥一點跳出來」，這樣寫，第一次生出來的結果就接近我要的了。

緩動詞也順便記一下：

| 緩動 | 感覺 | 適合 |
| --- | --- | --- |
| ease-out | 快速進場、慢慢停下 | 大部分進場動畫 |
| ease-in-out | 起步和收尾都放慢 | 位置移動、切換 |
| spring | 到位後輕微回彈 | Pop In 這種有彈性的效果 |
| linear | 全程等速 | 跑馬燈、片尾名單 |

---

## 運鏡：Dolly In 跟 Zoom In 不一樣

12 個運鏡裡，最容易講錯的是這一組：

- **Dolly In（推軌前進）**：攝影機本身往前移動，靠近主體。前景、背景的相對位置會改變，有「走進去」的感覺。
- **Zoom In（變焦推近）**：攝影機不動，只是把焦距拉長。畫面放大，但空間感是扁的。

跟 Kling、Veo、Seedance 這類影片模型描述鏡頭時，這兩個詞給的畫面差很多。想要「走近招牌」的臨場感，要講 Dolly In；想要「監視器拉近看細節」的感覺，才講 Zoom In。

其他幾個我常用的：Pan（左右搖鏡）、Tracking（跟拍）、Orbit（環繞）、Rack Focus（移焦）。原網站每一個都有示範影片，看一次就記得。

---

## 兩個提醒

1. **AI 影片裡的文字特效還是很容易出錯**。原網站也有提醒：字常常會糊掉或變形。如果影片裡要放標題或字幕，比較穩的做法是影片生好之後再加字。
2. **不同工具支援的程度不一樣**。同一個術語，Claude 寫程式碼通常很準，影片模型不一定每個都認得。名字講對是第一步，結果還是要自己看過、自己調。

---

## 結語

以前我覺得動畫是「感覺」的東西，很難講清楚。看完這份清單才發現，很多感覺早就有名字了。

**叫得出名字，你跟 AI、跟設計師、跟剪接師的溝通都會快很多。** 我已經把這 52 個術語存進筆記，下次要描述動畫，先查名字再開口。
