---
title: '做自媒體的人，為什麼要聽 AI 聲音？會聽、會說話、還能作曲：DevFest Taipei 2026「What''s new in AI Audio?」筆記'
description: '我自己錄 Podcast、剪影片，最花時間的就是逐字稿、配音和配樂，所以選了這場。DevFest Taipei 2026 上，Google DeepMind 的 Thor Schaeff 一口氣介紹 Gemini 的聲音家族：Live Translate、Gemini Transcribe 智慧轉錄、Decisions API、Gemini 3.8 Flash TTS 聲音設計，Gemini 4 Live 把難的工作丟到背景去想，最後再加碼 Lyria 3.5 做音樂。整理現場 demo 和我自己的前端觀察。'
pubDate: 2026-12-13
category: ['events', 'ai-media']
heroImage: '/blog/2026-12-13-devfest-taipei-whats-new-in-ai-audio/cover.png'
draft: false
---

> 本文是 2026/12/13 DevFest Taipei 2026 的議程心得。
>
> - 議程：What's new in AI Audio?
> - 講者：Thor（雷神）Schaeff，Google DeepMind
> - 時間地點：11:10–11:50，臺大博雅教學館 101，英文議程
> - [官方議程表](https://devfest-taipei.gdg.tw/2026/#program)
>
> 內容來源是我現場的筆記，文中是我聽完後的整理與轉述，不是講者原話。理解有偏差的話是我的問題，不是講者的。

## 為什麼我會選這場

我除了寫程式，也在做自媒體：錄 Podcast「妖你聽新聞」、經營 YouTube 頻道，也會拍介紹產品的短影片。做久了就知道，真正花時間的不是錄，而是錄完之後的三件事。

**第一，逐字稿和剪輯。** 一集 Podcast 錄完，要先轉逐字稿，再把口誤、重講、講到一半改口的地方一段一段剪掉。轉錄工具能把每個字打出來，但它分不出哪一句是我真正想留下的。

**第二，配音。** 有些內容需要旁白，或是需要不同的聲音。我之前試過 AI 語音和聲音複製，也做過一場 ElevenLabs 的閃電講，但好用的工具大多要付月費，聲音也常常不夠自然。

**第三，配樂。** 影片要有背景音樂，但找到風格對、又不會有版權問題的音樂很麻煩。剪片時也常常音樂一放下去就蓋過人聲，音量和風格都得自己一直調。

議程標題是「What's new in AI Audio?」，我就是想知道，這三件事有沒有新的解法。

## 這場在講什麼

這場坐下來最有感的一件事，是**我看的中文字幕，就是這場要介紹的東西做出來的。**

講者一開場就說，教室螢幕上那個即時翻譯，是他自己（還有大量 AI 協助）做的 Live Translate，原始碼放在 GitHub 上，大家可以拿回去給自己的活動用。所以整整 40 分鐘，我一邊聽英文，一邊看 Gemini 即時翻成的繁體中文，偶爾翻得有點怪，但大致都跟得上。

整場的主軸很清楚：**聽懂聲音 → 判斷聲音 → 產生聲音 → 即時對話**，最後再加碼一段音樂生成。下面照這個順序整理。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-whats-new-in-ai-audio/01-four-steps.png" alt="窗仔依序站在四個台階上，台階上分別寫著聽懂、判斷、說話、對話" loading="lazy" />
  <figcaption>整場議程的四個台階。</figcaption>
</figure>

---

## 0. 現場字幕：Live Translate

這個即時翻譯 App 是用 Gemini Live API 加上 LiveKit 做的，開源在 [google-gemini/gemini-live-translate-livekit](https://github.com/google-gemini/gemini-live-translate-livekit)，repo 裡也有部署到 Google Cloud 的教學。講者說他自己的演講和 Google 內部的活動都在用。

如果你也在辦社群活動、有外國講者，這個可以直接拿來試。

---

## 1. 聽懂：Gemini Transcribe 的「智慧轉錄」

講者先講 Google DeepMind 對聲音的目標：任何語言、各種語言混著講、不同口音和方言、有背景噪音（例如在飛機上），都要能聽懂，還要能對聽到的內容做推理。

這個能力其實本來就在 Gemini 模型裡，丟音訊進去就能問問題。這次多了專門做轉錄的模型：**Gemini Transcribe 1**，以及即時版的 **Gemini Transcribe Live 1**。即時版可以透過 Live API 用，把即時轉錄直接接進自己的 App。（[官方介紹](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/)）

現場 demo 很生活化：**點珍珠奶茶。**

講者故意講得很猶豫：「我要一杯大杯珍珠奶茶，綠茶……不對，紅茶。冰塊多一點……不對，我要熱的。要加珍珠，還有燕麥。」

畫面左右兩欄對照：

| 逐字轉錄 | 智慧轉錄 |
|---|---|
| 把每一次改口都照打出來 | 把反悔的部分劃掉，只留下最後的決定 |

智慧轉錄最後整理成「一杯大杯珍珠奶茶，紅茶，熱的」。更有趣的是，接著講者直接用嘴巴說「把紅茶換成綠茶」，它就去改那段文字，而不是把這句話也打進去。最後再說一句「翻成台灣國語」，整段就翻好了。

這個 demo 是同事 Ramsey 在 Google AI Studio 裡做的，可以直接 [打開來玩或 remix](https://ai.studio/apps/1d6ab208-42cf-4ea9-8770-2b39c47443c2)；AI Studio 也有內建的 [即時轉錄範例](https://aistudio.google.com/apps/bundled/gemini-3-5-transcribe-live?showPreview=true&showAssistant=true)。

講者說他在 Threads 上發的中文貼文，其實就是對著手機講英文，再叫它翻成台灣中文。

講者也提到幾個現在就能用的地方：

- Pixel 10 以後的手機，Gboard 鍵盤已經內建這個模型，對著手機講，它會給你一份乾淨的文字。
- Gemini 的 macOS App 按住 fn 鍵就能講，在任何 App 裡都能用。不過他也說不確定台灣是不是已經開放。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-whats-new-in-ai-audio/02-smart-transcribe.png" alt="左邊一張紙條寫滿劃掉又重寫的點餐內容，右邊窗仔拿著一張乾淨的紙條，只寫著大杯、紅茶、熱的" loading="lazy" />
  <figcaption>逐字稿記下你說了什麼，智慧轉錄記下你決定了什麼。</figcaption>
</figure>

---

## 2. 判斷：Gemini Decisions API

全場問有沒有人聽過 Decisions API，只有一個人點頭。

它不是用來「生成」文字的，而是**回答問題**：

- 是非題（例如：有沒有溢出？）
- 選擇題
- 量表或分數（例如：這個人有多生氣，0 到 1）

背後的模型叫 **Gemini Decision 1**。輸入可以是文字、JSON、PDF、圖片、音訊，甚至影片，最多 256K tokens。輸出就只是每個問題的答案，而且每個答案都附一個信心分數（confidence），不用產生一大段文字，所以很快。官方介紹在這篇：[Gemini Decisions API](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)。

現場 demo：把麥克風的聲音切成 **3 秒的滑動視窗**，即時丟進 Decisions API，同時問七個問題：這是人說話嗎？什麼語言？男聲還是女聲？幾個人在說話？情緒是什麼？

講者改用德文講「這一切都很蠢」，畫面馬上判斷出「生氣的德文」，每次回答只要幾百毫秒。他笑出來，也會被判斷成「笑聲」。這些都是光看文字逐字稿做不到的判斷。

最後還有一個小遊戲叫 [WildCall](https://ai.studio/apps/6bfa0b0f-0e0d-47fa-8b47-4b74d49caed1)：畫面出一種動物，你對著麥克風學牠叫，Decisions API 越快猜中，你的分數越高，還會判斷你投入了多少「能量」。講者學青蛙叫，結果能量不夠，現場一陣笑。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-whats-new-in-ai-audio/03-decisions.png" alt="窗仔對著麥克風大叫，旁邊一個儀表板顯示是不是人聲、什麼語言、情緒，指針停在生氣" loading="lazy" />
  <figcaption>不寫作文，只回答問題，所以快。</figcaption>
</figure>

---

## 3. 說話：Gemini 3.8 Flash TTS 的聲音設計

TTS 就是文字轉語音，這次推出 **Gemini 3.8 Flash TTS** 和更輕量的 **3.8 Flash-Lite TTS**（[官方介紹](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-8-text-to-speech/)）。重點是：**聲音可以用一段文字描述「設計」出來**，也可以複製自己的聲音，支援超過 100 種語言。

最簡單的試法是到 Google AI Studio 的 [語音生成頁面](https://ai.dev/generate-speech)。講者現場輸入：「親切的台灣阿姨，台北口音，介紹各種好吃的台灣菜。」它生出三個版本，講者問大家哪個最像台北，現場選了第一個。

選好之後：

1. 複製這個聲音的 voice ID，就能在 Gemini API 上用同一個聲音生成語音。
2. 還可以「重新混音」這個聲音，例如再下一句「語調低沉一點」，得到一個新的聲音。

講者也說它的日文表現很好，有興趣的可以試試。

---

## 4. 對話：Gemini 4 Live，難的工作丟到背景想

最後一段是把前面全部串起來：原生音訊的即時語音對話。想自己動手的話，官方範例都放在 [gemini-live-api-examples](https://github.com/google-gemini/gemini-live-api-examples)。

這次推出 **Gemini 4 Live** 和 **Gemini 4 Live Translate**（[官方介紹](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/)）。Gemini 4 Live 就是 Gemini App 裡語音對話背後的模型，開發者可以透過 **Live API** 使用。Live API 是一個有狀態的 WebSocket，可以一邊送文字、音訊片段、影片畫面，模型即時推理、即時回應。

這裡有一個取捨：**語音模型想得越多，回應就越慢。**所以現在可以讓語音模型負責聊天，把需要大量推理的工作交給背景的文字推理模型。

現場 demo：

- **最少思考：**「把背景換成台灣國旗的藍色」「改回白色」，回應幾乎是瞬間的。接著叫它「畫一杯珍珠奶茶的 SVG」，也很快，但畫出來的東西不太像。
- **思考調成中等：**再叫它畫同一杯珍珠奶茶。語音模型立刻回話，同時把畫 SVG 的工作丟到背景去做；等的這段時間，它還能繼續陪你聊。過一下子，一杯像樣的珍珠奶茶就出現了。

投影片上有一張圖把兩種模式畫得很清楚，對寫前端的人特別有用：

| | 一般模式 | 有思考的模式 |
|---|---|---|
| 呼叫工具時 | 語音停下來，等工具回來才繼續講 | 先講一句「我查一下喔」，工具在背景跑 |
| 前端收到的狀態 | 只有 turnComplete | 多了 `IN_PROGRESS`、`IDLE` 這類狀態 |
| 畫面可以怎麼做 | 安靜等待 → 說話 → 閒置 | 思考中／過場話 → 執行工具 → 最終回答 → 閒置 |

也就是說，前端可以靠這些狀態把「它正在想」這件事做進畫面裡，不用讓使用者對著一片安靜乾等。

想自己試 Gemini 4 Live，到 [ai.studio/live](https://ai.studio/live) 就能直接跟它講話，還可以分享相機和螢幕。講者說這個 demo（用工具呼叫來換背景色、畫 SVG）也放在 [gemini-live-api-examples](https://github.com/google-gemini/gemini-live-api-examples) 裡。另外官方也有給程式碼 Agent 用的 [gemini-skills](https://ai.google.dev/gemini-api/docs/coding-agents)，裝進去之後，讓 Agent 幫你串 Live API 會比較順。

講者也秀了第三方評測機構 Artificial Analysis 的語音模型比較，其中一張是「每小時輸入音訊的成本」，Gemini 的 Live 模型排在最便宜的那一端。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-whats-new-in-ai-audio/04-background-thinking.png" alt="前景的窗仔拿著麥克風跟觀眾聊天，後面另一個窗仔在書桌前認真畫一杯珍珠奶茶" loading="lazy" />
  <figcaption>前台負責聊，後台負責想。</figcaption>
</figure>

---

## 5. 加碼：用 Lyria 做音樂

最後一段時間不多，講者很快帶過音樂生成（官方文件：[Generate music with Lyria](https://ai.google.dev/gemini-api/docs/music-generation)）：

- **Lyria 3 Clip（預覽版）：**生成 30 秒的短片段、循環音樂，輸出 MP3。
- **Lyria 3.5：**生成有主歌、副歌、橋段的完整歌曲，長度大約幾分鐘，可以用提示詞控制。

收尾的 demo 是他最喜歡的 [Live Jukebox](https://go.thor.bio/lyria-3-live-jukebox)：Gemini Live 負責聊天，再呼叫 Gemini API 用 Lyria 3.5 生成音樂。講者先請它「用台灣國語跟我講話，我講英文」，接著點歌：「來一首台灣 80 年代流行歌的風格，歌詞是在講台灣這些很棒的 AI 開發者，給我們一個驚喜。」

完整長度的歌要等一下才生得出來。歌放出來之後，講者自己也笑說聽不太出來到底在唱什麼。不過用一首「80 年代台灣流行歌」收尾，對台下的我們來說還是很有親切感。

---

## 現場 Q&A

**Q：音訊裡有好幾個人在講話，Decisions API 能分辨哪一句是誰講的嗎？**

講者說他沒試過這個情境。Decisions API 可以判斷「有幾個人在講話」，例如一個、兩個、三個、四個以上，但因為沒辦法給它每個人的參考聲音，很難判斷「這句是誰講的」。真的要分講者，比較適合用 Gemini Transcribe，它本身就有講者分離（speaker diarization）的功能。如果還是想用 Decisions API，可以試著把問題設計成選擇題。

**Q：Gemini 可以翻唱歌曲嗎？**

不行。Gemini API 內建了不少安全和著作權的過濾機制，就算只是在提示詞裡提到某位知名歌手的風格，都可能直接回錯誤。受著作權保護的歌不能翻唱；沒有著作權的古典音樂就沒問題。

**Q：Google Meet 裡的 Gemini 轉錄，常常把不同人說的話混在一起？**

講者說他不確定 Google Meet 用的是哪一個模型，要再跟 Meet 團隊確認，也歡迎提問的人在 LinkedIn 上私訊他，後續再回覆。

---

## 回到我的三個問題

**一、逐字稿和剪輯：智慧轉錄記下的是「決定」，不是每個字。**
珍珠奶茶那個 demo 最打中我。它會把反悔的部分劃掉，只留下最後的決定，還能用說的直接改文字。錄 Podcast 最花時間的，就是剪掉講錯和重講的地方；如果轉錄這一步就能分出「哪些是口誤、哪些是真正要留的」，剪輯可以省下一大截。

**二、配音：聲音可以用一段文字「設計」出來。**
「親切的台灣阿姨，台北口音」這樣一句描述，就能生出三種聲音讓你挑；挑好之後用 voice ID 重複使用，還能再微調語調。對做內容的人來說，這代表同一個節目或頻道，可以有一個固定、穩定的聲音，不用每次重新找。

**三、配樂：Lyria 能做完整的歌，但別想翻唱。**
Lyria 3 Clip 生 30 秒的循環音樂，剛好適合當影片的背景；Lyria 3.5 則能做有主歌、副歌的完整歌曲。不過 Q&A 也提醒了：受著作權保護的歌不能翻唱，連在提示詞裡提到知名歌手的風格都可能被擋。想要「像某某人的歌」，得自己用文字描述風格。

## 另外兩個前端觀察

**一、「先回應、背景再做」，是前端很熟的那一套。**
Gemini 4 Live 把難的工作丟到背景，前台先讓使用者知道「收到了」。這跟前端做樂觀更新、loading 狀態、背景同步是同一個道理：使用者在意的是「有沒有被理會」，不一定是「是不是馬上做完」。以後做語音介面，UX 的思考方式應該可以直接沿用。

**二、Decisions API 很適合拿來做「把關」。**
以前要讓 AI 做分類，常常是叫它生一段文字，再自己去解析，還要擔心格式跑掉。如果只需要「是或不是」「幾分」，直接拿到一個數字，程式好寫很多，也更好測試。

---

## 延伸連結

- [google-gemini/gemini-live-translate-livekit](https://github.com/google-gemini/gemini-live-translate-livekit)：現場字幕用的 Live Translate 原始碼
- [google-gemini/gemini-live-api-examples](https://github.com/google-gemini/gemini-live-api-examples)：Live API 的官方範例集
- [智慧轉錄 demo（Google AI Studio）](https://aistudio.google.com/apps/1d6ab208-42cf-4ea9-8770-2b39c47443c2)
- [Gemini Decisions API 官方介紹](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)
- [Live translation with Gemini Live API](https://ai.google.dev/gemini-api/docs/live-api/live-translate)
- [Live transcription with Gemini Live API](https://ai.google.dev/gemini-api/docs/live-api/live-transcribe)
- [Voice design｜Gemini API](https://ai.google.dev/gemini-api/docs/voice-design)
- [Live Jukebox demo](https://go.thor.bio/lyria-3-live-jukebox)
- [Generate music with Lyria 3.5](https://ai.google.dev/gemini-api/docs/music-generation)
- [Thinking in the Live API](https://ai.google.dev/gemini-api/docs/live-api/thinking)
- [Getting Started with the Gemini Decisions API（Codelab）](https://codelabs.developers.google.com/getting-started-with-gemini-decisions-api)

文中的 demo 和連結，都是整理自講者會後分享的投影片。
