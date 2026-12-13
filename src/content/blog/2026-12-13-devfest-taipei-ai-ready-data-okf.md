---
title: 'AI 不是笨，是資料沒準備好：用 OKF 打通 AI Ready Data 與 Agent｜DevFest Taipei 2026 筆記'
description: 'DevFest Taipei 2026，Shawn Ho 用金融業的五個「卡到陰」現場，說明 Agent 答錯常常不是模型的問題，而是資料沒有變成 AI 讀得懂、信得過的形式。整理 Open Knowledge Format（OKF）的三代演進、三次翻轉，BigQuery 上的 Before／After Demo，以及 okf-generate／okf-consume 兩個官方 Skill。'
pubDate: 2026-12-13
category: 'events'
heroImage: '/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/cover.png'
draft: false
---

> 本文是 2026/12/13 DevFest Taipei 2026 的議程心得。
>
> - 議程：打通 AI Ready Data 與 Agent 的任督二脈：以金融業為例
> - 講者：Shawn Ho
> - 時間地點：13:40–14:20，臺大博雅教學館 101，中文議程
> - [官方議程表](https://devfest-taipei.gdg.tw/2026/#program)
>
> 內容來源是我現場的筆記和拍的投影片，文中是我聽完後的整理與轉述，不是講者原話。理解有偏差的話是我的問題，不是講者的。

講者一開場丟了三個問題，只要有一個答 Yes，這 40 分鐘就是為你準備的：

1. 覺得你的模型「卡到陰」，一直一本正經地胡說八道？
2. 羨慕別人的 Agent 為什麼就是比較聰明、比較穩？
3. 覺得 RAG 怎麼調 Chunk、換 Embedding 還是答不對？

我三題都中。

這場的結論先講：**問題通常不在模型不夠聰明，也不在 Chunk Size 或 Reranker 沒調好，而是我們從來沒有餵給 Agent「AI-Ready Data」。**

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/01-haunted-ai.png" alt="窗仔看著一個頭上冒問號的 AI 機器人，機器人面前是一堆標籤錯亂、互相矛盾的資料箱" loading="lazy" />
  <figcaption>AI 沒有卡到陰，是資料先卡住了。</figcaption>
</figure>

## 先講清楚：RAG 不是不好

講者開場就先回應一個大家常問的問題：那 RAG 是不是錯的？他的回答是不是。

RAG 是一種「一招打天下」的方法：什麼資料都能丟進去，幾乎不用前處理，放上去就開始有答案，成本也低，所以它一定有存在的必要。相對地，把資料整理成知識圖譜，整理和查詢都要花 token，成本高很多，換來的是高精度。

他給的判斷很直接：

- 正確率要 95% 以上，就一定要用圖譜（Graph）。
- 正確率六、七成就能接受，用 RAG 就好，不用想太多。

兩者也可以混著用：同一個問題同時丟兩邊，圖譜答得出來就用圖譜的高精度答案；答不出來或答錯，先用 RAG 的答案回覆，再把這個缺口補進圖譜，讓下一次答得出來。


---

## 金融業的五個「卡到陰」現場

### #1 SQL 零語法錯誤，卻精準查出 0 rows

使用者問：「列出前 10 大客戶姓名、會員等級與名下所有存款總餘額。」

AI 寫出來的 SQL 語法完全正確，結果是 0 rows，還很有自信地回答「經查詢，目前查無任何客戶存款紀錄」。

翻車原因：兩張表的客戶編號欄位名字長得很像，但一個是 8 碼統編、一個是 3 碼內部代號，真正的關聯主鍵是另一個欄位。**欄位名字長得像，不代表它們能 JOIN。**

### #2 最會騙人的不是 AI，是過期的規格書

把三年前的 Excel 資料字典塞進 RAG，AI 越聽話死得越快。規格書寫風險屬性代碼是 01、02，資料庫裡真實存的卻是中文字串；條件下下去，又是 0 rows。

講者現場舉了一個更日常的例子：資料庫裡有個「性別」欄位，存的到底是「男／女」、「male／female」，還是「M／F」？讓 LLM 自己猜，三次大概錯一次。通常我們會把答案寫在外部文件裡，但只要文件忘了更新，查出來就是錯的。

投影片上那句很痛：**企業裡 90% 的規格文件早就跟真實資料庫脫節，把過期文件丟進 RAG，只會讓 AI 帶著滿滿自信查出錯誤答案。**

### #3 最恐怖的幻覺：存款憑空灌水 +69.9%

0 rows 至少你知道錯了。更可怕的是看起來很合理、但數字錯了七成的答案。

一位客戶有 3 個存款帳戶、5 筆刷卡交易，AI 直接把三張表平平地 JOIN 在一起，變成 3 × 5 = 15 列，同一筆存款被重複加了 5 次。真實餘額是 NT$ 18,811,965，AI 算出 NT$ 31,959,125，無中生有多了 69.9%。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/photo-01-flat-join.jpg" alt="現場投影片：一位客戶、三個存款帳戶、五筆刷卡交易，Flat JOIN 笛卡兒膨脹成 15 列，存款被灌水 69.9%" loading="lazy" />
  <figcaption>0 rows 你至少知道錯了；看起來合理但錯七成，才是金融業的噩夢。</figcaption>
</figure>

### #4 時空錯亂，還把內部話術唸給客戶聽

向量搜尋只懂「像不像」，不懂「新不新」「能不能給外人看」。Top-K 撈回來的三段內容：最新版的會後觀點、已經被覆蓋的舊觀點，以及一份寫著「內部參考，請勿外流」的銷售話術。AI 把三段混在一起回答客戶，前後矛盾，還洩漏了內部資訊。

講者說這種事他在客戶那邊真的看過：文件上其實有標「internal」，但那個標記剛好被切在前一個 Chunk，撈到的這一段看不出來是內部資料，就直接回出去了。

他也舉了保險條款的例子：保單名稱寫在條款最前面，後面一大段才是給付內容。客戶問「我要保住院 14 天的病房給付，該買哪一張？」RAG 撈到十個講給付的 Chunk，偏偏每一段都沒有保單名稱，最後還是答不出來。**Chunk 是 RAG 最大的罩門。**

**向量相似度 ≠ 真實性、時效性、存取權限。**

### #5 50 多份報告的多跳失憶

問題需要跨好幾份報告推理因果鏈：A 事件影響 B 產業、再影響 C 供應鏈、最後影響某檔基金。傳統 RAG 把 50 多份 PDF 切成幾千個互不認識的 Chunk，每次只撈 Top-5，因果鏈直接被砍斷。

---

## OKF：資料與 Agent 之間的標準契約

講者拿軟體工程史對照：每一次大爆發，都靠一份打通兩端的開放契約。

| 時代 | 解決什麼割裂 | 標準契約 |
|---|---|---|
| Web 時代 | 瀏覽器與伺服器各自為政 | HTTP／HTML |
| 微服務時代 | 前後端與服務之間難溝通 | OpenAPI／JSON Schema |
| 協作開發時代 | 程式碼版本混亂、無法審查 | Git |
| Agentic AI 時代 | Data Team（資料）與 Agent Team（模型）互相甩鍋 | **Open Knowledge Format（OKF）** |

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/photo-02-okf-constitution.jpg" alt="現場投影片：OKF 不只是 Format，它是資料與 Agent 的標準憲法，對照 Web、微服務、協作開發、Agentic AI 四個時代" loading="lazy" />
  <figcaption>OKF 把人類部落知識寫成人讀得懂、Agent 讀得懂、CI/CD 能驗證的標準契約。</figcaption>
</figure>

OKF 的定位是：把那些只存在資深同事腦袋裡的「部落知識」（Tribal Knowledge），寫成一份**人讀得懂、Agent 讀得懂、CI/CD 能驗證**的標準介面契約。格式本身很樸素，就是 Markdown 加 YAML。

講者說，很多人第一次看 OKF 都覺得「不就是一堆 Markdown 檔嗎」。v0.1 確實差不多就是這樣：把大文件拆成小檔，需要的知識才載入，最直接的好處是省下輸入的 token。真正的差別在後來加上的政策（policy）、受驗證的計算和信任欄位。

會前有人問講者，OKF 跟讓 LLM 自己整理的個人知識庫有什麼不同。講者說他自己電腦上也有在用那類工具，它很適合個人、以檔案為主、做到可以回頭查出處就夠了；OKF 想處理的是企業等級的問題，要描述的還包括關聯式資料庫和非結構化資料。

另一個我第一次聽到的觀念：圖資料庫底下其實就是表。講者說像 BigQuery、Spanner、PostgreSQL 這類服務的圖功能，本質上就是節點一張表、關聯另一張表。既然 OKF 描述得了資料表，就描述得了圖。Google 的期待是用 OKF 去描述所有結構化資料，以及非結構化資料整理出來的圖。

### 三代演進：從「寫得下來」到「信得過、驗得了」

| 版本 | 主題 | 重點 |
|---|---|---|
| v0.1 | 寫得下來（Knowledge-as-Code） | 用 Markdown＋YAML 描述任何資料；`index.md` 當目錄，跨檔連結成圖譜，`log.md` 記錄變更 |
| v0.2 | 信得過（Trustable Knowledge） | 加入來源（sources）、狀態、過期時間（stale_after）、是 AI 產生還是人驗證過 |
| v0.3 | 驗得了、管得住（Conformance-as-Code） | 內容改過，之前的驗證就自動降級；用 `superseded_by` 指向新版；官方提供 `okf-generate`、`okf-consume` 兩個 Agent Skill |

講者提到，現在已經有官方的 `okf-generate` skill 可以直接用。我會後查了 Google Cloud 部落格，v0.3 是 2026/11/18 發布的，兩個 skill 分工很清楚：`okf-generate` 負責寫入、更新、遷移、驗證知識包；`okf-consume` 負責回答問題，並且一併回報這份知識的信任等級、狀態和新鮮度。

---

## 三次翻轉

### 翻轉 #1【哲學層】：終結 RAG 重拼稅，走向知識複利

- **以前（Chunk RAG）**：每次查詢都在繳「重拼稅」。原始 PDF 被暴力切碎，每次提問都重新撈、重新拼，LLM 每次都重新猜定義、版本和關聯。知識停留在原始狀態，錯誤一再發生。
- **OKF**：編譯一次，知識像程式碼一樣複利。部落知識先編成 OKF 概念檔，用 Git 版控、PR 審查、Diff 追蹤演進，任何模型、團隊、工具都能直接讀。

投影片上的副標我很喜歡：**Write knowledge once — any agent, team, or tool reads it.**

### 翻轉 #2【結構層】：index.md 漸進揭露＋跨檔知識圖譜

結構化的資料表定義、非結構化的研究報告、合規政策，放在同一個知識包（Bundle）裡，彼此用標準連結串起來：

```
cymbal-bank-okf/
├── index.md          # 根地圖
├── log.md            # 變更審計日誌
├── tables/           # 結構化契約
├── research/         # 投資研究觀點
├── policies/         # 合規紅線
└── computations/     # 受驗計算
```

Agent 不會一次把所有東西塞進上下文，而是**漸進揭露（Progressive Disclosure）**：

1. 先讀 `index.md`，一份大約 200 tokens 的輕量目錄。
2. 再精準打開需要的那份文件。
3. 順著文件裡的 Markdown 連結，串到上下游概念，例如客戶版合規紅線、受驗證的計算 SQL。

這跟早上 Antigravity 那場講的 Skill「先看書背、需要才翻開」是同一個道理。

### 翻轉 #3【治理層】：把血緣、信任與有效期限寫進契約

每份知識檔的 YAML 開頭會寫：

- **來源（Provenance）**：這段內容出自哪份文件，AI 重寫也不會弄丟出處。
- **鮮度與退場（Lifecycle）**：過了 `stale_after` 就自動示警；舊版用 `superseded_by` 指向新版。
- **信任等級**：誰產生的（例如某個整理用的 agent）、誰驗證過（例如某位人類主管、什麼時間）。v0.3 規定內容在驗證之後又被改過，就自動降回「未驗證」。

最後一點我覺得最關鍵：**驗證過的東西被改過，就不再算驗證過。**這跟我們做 Code Review 的直覺完全一樣。

---

## 一圖收妖：五個卡到陰怎麼被封印

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/photo-03-five-traps.jpg" alt="現場投影片：一圖收妖，五大卡到陰現場、傳統 RAG 死穴與 OKF 封印機制對照表" loading="lazy" />
  <figcaption>每一個翻車現場，都不是靠換模型解決，而是靠 AI-Ready 契約根治。</figcaption>
</figure>

| 卡到陰現場 | 傳統 RAG 死穴 | OKF 怎麼封印 |
|---|---|---|
| #1 統編 JOIN 內部 ID（0 rows） | 只看欄位名字猜關聯 | 在資料表契約裡寫明主外鍵，統一路徑連結 |
| #2 三年前的 Excel 規格書 | 把過期文字當真理 | 實測資料輪廓（Data Profile）＋過期時間守門 |
| #3 三表 JOIN 灌水 +69.9% | 讓 LLM 自由發揮寫 SQL | 受驗證的計算（Attested Computation）鎖死已驗證的 SQL |
| #4 新舊觀點打架＋洩漏內部話術 | 向量相似度不分版本與機密 | 棄用標記＋`superseded_by`＋合規紅線分層 |
| #5 跨 50 多份報告推理失憶 | 固定切塊斬斷因果鏈 | `index.md` 漸進揭露＋跨檔概念知識圖譜 |

---

## Demo：同一個問題，設定前後差多少

講者在 Google Cloud BigQuery 上準備了一個虛構的「Cymbal Bank」資料集，再用一個自己做的 AI-Ready Data & Agent Studio 頁面，左右對照「設定前」和「設定後」。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/photo-04-demo-before-after.jpg" alt="現場 Demo 畫面：左邊設定前的 SQL 查出 0 rows，右邊加上 OKF Schema 與主外鍵契約後正確查出 5 筆" loading="lazy" />
  <figcaption>左邊是設定前，右邊是加上主外鍵契約之後。</figcaption>
</figure>

### Demo 一：結構化資料（四張表）

資料集有四張表：客戶分群、客戶屬性、存款餘額、信用卡交易，彼此用客戶序號串起來。OKF 檔裡寫清楚每張表的用途和 Schema，Agent 讀完就能自己產生正確的 SQL，也就是把自然語言轉成 SQL（NL2SQL）。

Demo 一步一步加上契約：

1. **主外鍵（PK／FK）Metadata**：同樣問前 10 大客戶的存款，設定前 0 rows；寫清楚該用哪個欄位關聯之後，正確查出結果。
2. **Data Profile**：寫明風險屬性欄位裡存的是「積極型、保守型」這些中文值，不是規格書上的 01、04。
3. **Business Glossary（業務詞彙表）**：把「高資產客戶」定義清楚，例如是 VIP、帳戶狀態有效、資產規模超過 300 萬。沒定義的時候，AI 會把它自以為的高資產客戶全部加在一起。
4. **防膨脹與受驗計算**：把容易灌水的多表計算，鎖成已驗證的 SQL。
5. 最後是自由提問，看 Agent 怎麼順著 OKF 知識包找答案。

講者特別說：這些 OKF 檔不要自己手寫，很辛苦。現在有 `okf-generate` 這個 skill，直接讓它去看你的資料庫，就會幫你寫出來，他 Demo 裡的檔案都是這樣產生的。

### 現場加碼：改一條政策，答案馬上跟著變

這段是我覺得最精彩的。講者在 Antigravity 裡：

1. 先叫 Agent 用 `okf-generate` 幫 BigQuery 資料集產生 OKF 檔，再問「財富管理客戶有哪些等級？」它查出鑽石級、白金級、銀級等等。
2. 接著跟 Agent 說：「公司政策改了，銀級取消，併入白金級。」Agent 新增一條政策，更新相關檔案。
3. 再問一次同樣的問題，結果銀級還在。原因是：這條新政策剛產生，還**沒有人驗證過**，而知識包裡另一條政策規定「沒驗證過的不採用」，所以被跳過了。
4. 補上驗證紀錄之後再問一次，銀級就消失了。

過期文件怎麼辦？沒驗證過，就不採用。規則要快速調整，跟它講一聲，它就幫你寫進去。

### Demo 二：非結構化資料

第二個 Demo 用的是二十多份虛構的投資研究與理財文件。整理成知識圖譜之後，可以問比較複雜的問題，例如某兩款 AI 晶片對某類投資的機會與風險。

畫面會顯示 Agent 的思考路徑：先讀 `index.md`，決定從哪個知識點進去；先去看合規文件；再一路走訪相關的知識節點，走過的節點會標成藍色；最後依這些節點組出答案。結構化資料和非結構化資料，走的是同一套「先查政策、再走圖、最後回答」的流程。

---

## okf-generate × okf-consume：寫的人和讀的人分開

講者接著 Live Demo 了 v0.3 的兩個官方 Skill。投影片的重點是「讀寫職責徹底分離」：寫入端嚴守來源與確定性驗證，讀取端漸進導航，並把信任門檻落實到每一次回答。

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/photo-05-okf-skills.jpg" alt="現場投影片：OKF v0.3 Skills，okf-generate 寫入與建構、okf-consume 讀取與推理兩欄對照" loading="lazy" />
  <figcaption>一個負責把知識寫對，一個負責把知識讀對。</figcaption>
</figure>

| | okf-generate（寫入與建構） | okf-consume（讀取與推理） |
|---|---|---|
| 1 | **先定範圍、看現況**：讀資料庫的 INFORMATION_SCHEMA 或文件，一個概念一份檔 | **先定位**：先讀 `index.md` 或跑掃描工具，絕不一次全載進上下文 |
| 2 | **寫概念與血緣**：每個事實都寫來源，並標明是 AI 產生的還是人驗證過的 | **判斷信任與新鮮度**：驗證時間比內容最後修改還早，就降級為未驗證；已棄用的會追到 `superseded_by` 指向的新版 |
| 3 | **維護目錄**：更新根目錄的 `index.md`、子目錄索引與變更日誌 | **衝突時有優先順序**：依時效、信任、鮮度判斷；需要計算時優先用受驗證的 SQL |
| 4 | **確定性驗證**：跑官方的驗證腳本，有錯就修，警告也要回報 | **透明附證據**：明確列出用了哪個概念、信任等級和來源，查不到的地方要說查不到 |

Demo 是在 Antigravity 裡，直接叫 Agent「幫這個 BigQuery Dataset 生成 OKF Bundle」。它讀完資料表結構，產出 `index.md`、`log.md` 和各資料表的概念檔，最後跑嚴格模式的驗證，回報 0 個錯誤，還提醒哪幾份還沒有人驗證過。

想自己試的話，官方 repo 的 README 寫了安裝方式（2026/12/13 查證）：

| 工具 | 安裝指令 |
|---|---|
| Claude Code | `/plugin marketplace add open-knowledge-format/open-knowledge-format`，再 `/plugin install okf@open-knowledge-format` |
| Codex CLI | `codex plugin marketplace add open-knowledge-format/open-knowledge-format`，再 `codex plugin add okf@open-knowledge-format` |
| Antigravity CLI 1.3.2 以上 | `agy plugin install https://github.com/open-knowledge-format/open-knowledge-format` |

---

## 誰來寫幾百份 OKF？

這是我聽到一半最想問的問題：概念檔一多，誰來寫？講者的答案分兩層。

講者說，非結構化資料最難的是「怎麼寫出好的知識圖譜」。同一份金融作業手冊，業務、法遵、一般使用者看到的重點都不一樣。不先告訴 AI「你是用誰的角度在看」，它的知識點就會亂抓。所以他建議先準備一組標準問答集（Golden QA set），再決定分類樹：例如用金融業常用的 BIAN 參考架構做第一層切分，往下再用 MECE（彼此獨立、完全窮盡）原則細分；他也提到一個叫 Simula 的框架可以參考。

**第一層，先用經典理論決定知識圖譜的粒度，避免圖譜膨脹：**

1. **Stanford Ontology 101**：先列出這個領域的能力問題（Competency Questions），用它們決定哪些東西值得成為一個概念。
2. **Codd 的第三正規化（3NF）**：每個事實只寫在一個地方，其他地方用連結指過去，不要到處複製。
3. **Kimball 維度建模**：先宣告資料粒度（Grain），分清楚維度和事實，避免多表 Join 造成扇出灌水，也就是前面那個 +69.9%。

**第二層，AI 自動萃取，再加兩道品質閘門：**

<figure>
  <img src="/blog/2026-12-13-devfest-taipei-ai-ready-data-okf/photo-06-pipeline.jpg" alt="現場投影片：AI 自動淬煉管線與雙重品質閘門，四個階段從原始金融文件到 OKF v0.3 包" loading="lazy" />
  <figcaption>AI 負責初步整理和擷取，確定性檢查和人類專家守住最後一道信任關卡。</figcaption>
</figure>

| 階段 | 做什麼 |
|---|---|
| 1. 輸入 | 原始金融文件：50 多份公開投資研究 PDF、會議聲明、理財合規紅線規範 |
| 2. AI 萃取 | 照金融業的參考架構建分類樹、展開子分類，抽出總經→產業→商品的多跳因果鏈 |
| 3. 品質閘門 | Gate 1 用 Schema 檢查欄位、連結和無效節點；Gate 2 用對抗式審查攔截幻覺；最後由人類專家簽核 |
| 4. 產出 | OKF v0.3 包：`index.md` 導覽、跨檔圖譜連結、逐句血緣註腳、版本與鮮度標記 |

又是「AI 產出、工具檢查、人簽核」的組合。今天聽的三場 AI 議程，最後都走到這個結構。

---

## 現場 Q&A

**Q：BigQuery 裡已經有驗證用的語法和內部函式，怎麼跟 OKF 搭配？**

講者建議用 OKF 的「受驗證計算」（attested computation）。例如把一段計算寫在 BigQuery 裡，再在 OKF 裡註明「這個數字要用這段計算來驗證」，回答時就會拿實際結果當證據。

**Q：企業資料常常會重整，OKF 和圖譜是不是每次都要全部重算？成本怎麼算？**

要看 Agent 的用途有沒有變：

- **用途不變**（例如一直都是回答理財商品推薦）：新文件進來時只要處理新增的部分。原本有 1,000 個節點、新增 20 個，就只算這 20 個和它們跟舊節點的關聯，切分的維度不用變。
- **用途變大**（例如還要加回答合規問題）：就要跟業務單位討論，舊資料要不要回頭補做。不需要就只做新的；需要的話就得整批重做。

先把維度切對，才能累積，不然每次都要全部重來。

**Q：怎麼讓答案的正確率再往上拉？**

講者的建議是「Tool first」：不要只靠一長串提示詞叫 AI 第一步做什麼、第二步做什麼，因為它可能會跳步驟。要把關鍵步驟改成程式（function）來處理，從 Prompt-based 變成 Programming-based。這也是他做 Graph RAG 的原因：圖譜驗證過之後，查詢是用圖查詢語言精準撈出來的，結果是確定的，不用讓 AI 自己猜上下游關係。

---

## 週一上班就能帶走的三個行動

講者最後給的建議很務實，不用全公司大改造，從一個小領域開始：

1. **先抓出你最痛的 10 個「卡到陰」問題**：分清楚是過期規格書、Join 陷阱，還是版本打架，停止盲調 Chunk Size。
2. **寫下你的第一個 OKF v0.3 Bundle**：從 1 份 `index.md`、5 份概念檔、1 個受驗證的計算開始，放進 Git。
3. **把「定義、鮮度與計算」交給確定性契約**：讓 LLM 專心推理表達，治理和驗證交給 OKF 與企業知識中樞。

投影片最後一句：**別再祈禱模型不要卡到陰了，用 OKF 把公司知識寫成 AI 讀得懂的憲法。**

---

## 我自己帶回家的想法

**一、Agent 答錯，先查資料，再怪模型。**
以前看到 AI 答錯，我第一反應是換模型、改提示詞。這場讓我改成先問三件事：它拿到的定義是最新的嗎？它知道欄位該怎麼關聯嗎？它分得出哪些內容是內部專用嗎？

**二、這套思維前端也用得上。**
我平常做後台和複雜表單，最常遇到的就是規格書和實際 API 對不起來。OKF 的「過期時間」「被取代就指向新版」「改過就要重新驗證」，放到需求文件和 API 文件上一樣成立。

**三、跟早上那場剛好接起來。**
早上 ATai 講的是「怎麼證明 AI 寫的程式做對了」，這場講的是「怎麼讓 AI 拿到對的資料」。一個管輸出，一個管輸入，兩邊都在說同一件事：**信任要靠可驗證的契約，不是靠模型自己有信心。**

---

## 延伸連結

- [Introducing OKF v0.3（Google Cloud Blog）](https://cloud.google.com/blog/products/data-analytics/introducing-okf-v0-3)
- [open-knowledge-format/open-knowledge-format（GitHub）](https://github.com/open-knowledge-format/open-knowledge-format)：講者投影片最後的 QR Code 也是指向這裡，裡面有 v0.3 規格和 okf-generate／okf-consume 兩個 skill
