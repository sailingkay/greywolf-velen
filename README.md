# 白狼：維倫之獸 v0.19.0 / 原創版《灰狼：霧沼之獸》

非官方粉絲技術樣本，純 HTML5 Canvas 2D、零框架。v0.16 Steam Input／Deck profile；v0.17 成就、Steam 雲端、分享碼 QR；v0.18 難度選項；**v0.19 視覺重製（月夜標題、地面細節、水體動態、火光餘燼）＋渲染效能優化（大量減少 Canvas draw call 同 DOM 重寫）**，測試 143 項。

> 粉絲版：《The Witcher》角色與地名屬 CD Projekt Red，只作技術示範，不可上架或商用。
> 原創版：《灰狼：霧沼之獸》由 `tools/make_original_ip.py` 自動改名，適合做上架基礎（美術仍建議重製）。

**🌐 網頁版（GitHub Pages）：https://sailingkay.github.io/greywolf-velen/**

![Village](screenshots/02-village.png)

## 快速開始

雙擊 `白狼-維倫之獸.html`（Edge／Chrome），按 **Enter** 開始。全程滑鼠可玩。

| 參數 | 作用 |
|---|---|
| `?test=1` | 143 項內建自動測試 |
| `?play=1&fresh=1` | 直接新遊戲 |
| `?diff=easy` / `?diff=normal` / `?diff=hard` | 指定難度（測試／截圖用，唔會寫入設定） |
| `?pos=mill` / `?pos=side` | 傳送到磨坊／支線沼澤 |
| `?pose=combat` / `?pose=boss` / `?pose=matriarch` / `?pose=were` / `?pose=cure` | 定格場景（cure＝變身中） |
| `?pose=dirs` | 8 方向 idle／walk 展示 |
| `?dialog=elder` / `?dialog=widow` / `?dialog=werewolf` | 指定對話 |
| `?show=inventory` / `?show=journal` / `?show=smith` | 展示面板 |
| `?show=save` / `?show=settings` | 存檔槽／設定面板 |
| `?show=controls` | 按鍵／手掣重映射面板 |
| `?show=rumble` | 震動 pattern 編輯面板 |
| `?show=ach` | 成就面板 |
| `?rumble=WR1-…` | 用分享碼直接匯入震動設定 |
| `?deck=1` | Steam Deck 800p profile（HUD／面板縮放） |
| `?pad=xbox` / `?pad=ps` | 模擬手掣（截圖／測試用） |
| `?epilogue=1` | 直接看後日談 |
| `?dirs=0` | 停用 8 方向動畫 |

## v0.19：視覺重製＋渲染效能（143 項）

### 1. 標題畫面
- Canvas 月夜森林：星空、月暈、山脊、三層松林剪影、飄移霧帶、上升火餘燼；標題 overlay 改半透明，加金色細線裝飾同月光呼吸。

### 2. 場景細節
- **地面 tile**（預烘焙，零逐幀成本）：苔／濕土色斑、立體草叢、四色野花、小石、路邊碎石、車轍水窪、池塘睡蓮。
- **樹木**：松樹 4 層樹冠、橡樹多層樹冠＋月光邊＋葉斑；按半徑／變體烘焙 sprite，保留隨風搖曳。
- **岩石**：多面高光＋裂紋＋苔蘚；**蘆葦**：香蒲穗＋風擺。
- **動態**：池塘漣漪／月光閃爍、沼澤微光、火堆餘燼、燈籠暖塵、低血量紅色暗角心跳。

### 3. 效能
- 可視範圍 cull 先於 y-sort（之前 2557 件全部排序）。
- 光暈／霧／暗角／月光預烘焙 sprite（逐幀 createRadialGradient → drawImage）。
- 雨線合併單一 path；影子層只畫需要嘅物件；樹／石／蘆葦 sprite cache。
- HUD、任務文字 DOM diff：只在數值有變先寫（唔再每幀重建 `innerHTML`／查詢 8 個 sign）。
- 量度（headless 軟件 raster，`tools/drawstats.mjs`，村莊 `?play=1&fresh=1`）：

| 每幀 Canvas 呼叫 | v0.18 | v0.19 |
|---|---:|---:|
| `fill` | 2435 | **383** |
| `beginPath` | 2617 | **496** |
| `ellipse` | 1861 | **84** |
| `createRadialGradient` | 80 | **7** |
| `save` / `restore` | 253 | **158** |

  headless fps 會隨機身負載波動（v0.18 約 34–45、v0.19 約 35–39 同場對比），draw-call 數字係確定性；軟件 raster 下幀率升幅較細，但真實低階 GPU／手機 CPU 受益於少 70–85% path 建立同 gradient。
- 新工具：`node tools/drawstats.mjs --game=... --query='?play=1&fresh=1'`、`node tools/fuzz.mjs --seconds=40 --seed=1`（隨機真實鍵鼠輸入，報 uncaught exception／NaN／出界）。
- 測試 139 → **143**：快取重用、樹木 sprite 快取、標題氛圍可繪製、水面／低血暗角；UI smoke 46/46；輸入 fuzz 多 seed 零 exception。

## v0.17 新增：成就、Steam 雲端、分享碼 QR

### 1. 成就系統（11 個）

- 成就：初次見血、維倫清道夫（25 殺）、老練獵魔人（LV5）、水鬼婆／墓中妖靈／夜泣王終結、真相的重量、善意的謊言、新的守夜人、解除詛咒、四處奔走（全支線）。
- 解鎖即時 toast＋成就面板（設定 →「成就」或 `?show=ach`）；本地寫入 `whitewolf_achievements`。
- 有 Steamworks 時經 wrapper `client.achievement.activate(API_NAME)` 同步；冇 Steam 照玩。
- 條件由 `checkAchievements()` 每 1.2 秒＋擊殺／升級／結局時檢查。

### 2. Steam 雲端存檔

- `saveGame()` 鏡像去 `client.cloud.writeFile('whitewolf_save_slotN.json', json)`；`loadGame()` 本地冇檔時 fallback 讀 Cloud。
- 冇 Steamworks 自動跳過，localStorage 照用。
- 實機 smoke（appid 480）：`cloudApi: true`、`cloudWrite: true`、`cloudRead: "ok"`。
- 正式 AppID 要喺 Steamworks 開 Cloud，加 file pattern `whitewolf_save_slot*.json`。

### 3. 震動分享碼 QR

- 內嵌 MIT `qrcode-generator`（`src/vendor/qrcode.min.js`，bundle 注入），震動面板顯示 QR。
- QR 內容係 `網址?rumble=WR1-…`；手機掃 → 開遊戲 → 自動匯入。
- `file://` 版本只適合同機測試；https 網頁版最方便。

### 4. Steamworks 實機驗證（appid 480）

| 項目 | 結果 |
|---|---|
| `steamworks.init(480)` | ✅ 玩家 `sailingkay` |
| `client.input.init()` | ✅（0 手掣） |
| `client.achievement` API | ✅ 存在；`activate('TEST_ACH')` 回 false（480 未定義） |
| `client.cloud.writeFile/readFile` | ✅ write true、read `"ok"` |
| Action handles | 0（480 冇 manifest） |

### 5. 正式 AppID／manifest（**未做，需你嘅 Steamworks 帳號**）

我冇 partner 憑證／AppID／Depot，無法代建 App 或上傳 manifest。已準備：
- `steam/steam_input/steam_input_manifest.vdf`（`node tools/validate_steam_manifest.mjs` 通過）
- wrapper 接線、`tools/steam-smoke.mjs`
- `steam/README-STEAM.md` 逐步流程
你提供 AppID＋權限後即可實測 action。

### 6. Steam Deck

本機 **冇實體 Deck**，只有 800p 模擬＋自動偵測／profile；實機清單喺 `steam/STEAM-DECK.md`。

### 7. 測試

- 上游 v0.16.3（120）＋ v0.17 新增 9 項 ＋ v0.17.1 加 5 項 → **134 項**：成就、QR、Steam 成就 API、雲端存寫、成就載入／面板／刪檔。
- 合併咗上游 v0.16.2 HUD 提示跟綁定／v0.16.3 震動驗證，全部保留。


### 1. Steam Input 實機接線（steamworks.js + ISteamInput）

- Electron wrapper 真正接 ISteamInput：
  - `steamworks.init(STEAM_APPID)` → `client.input.init()`
  - 讀 `getActionSet('Gameplay')`、`getDigitalAction()`、`getAnalogAction('move')`
  - 每 frame poll 第一個 controller → digital actions／analog move → sync IPC
- `preload.js` 暴露 `window.steamEnv`（available／appId／isSteamDeck）＋ `window.steamInput.poll()`。
- Renderer `steamInputPoll()` 將 actions 交 `inputAction()`、軸交類比移動；Steam 有訊號時 HUD 顯示 `STEAM`。
- **實機測試結果**（Windows + Steam 執行中 + appid 480）：
  - `init` OK、玩家 `sailingkay`、`input.init()` OK、`getControllers()` 可用（0 個手掣）；
  - action handle 全 0（appid 480 冇我哋 manifest；正式 AppID + 上傳 manifest 後生效）。
  - 指令：`node tools/steam-smoke.mjs <node_modules> 480`
- 冇 Steamworks 時自動 fallback Gamepad API。

### 2. Steam Deck 800p profile 與驗證

- 自動偵測：`window.steamEnv.isSteamDeck`（Steamworks API）或 UA fallback；亦可 `?deck=1` 強制。
- `body.deck`：HUD 縮放、面板縮細、canvas `object-fit:contain`（1280×720 遊戲畫面喺 800p 上下黑邊）。
- 模擬驗證：1280×800 viewport 截圖＋自我測試 143/143；詳見 `steam/STEAM-DECK.md`。
- 未能做實體 Deck 驗證（fps／休眠／Steam Input manifest 載入要真機）。

### 3. 震動分享碼（匯出／匯入）

- 震動模式面板新增「分享碼」：`WR1-` + base64url（enabled／intensity／四個 pattern）。
- 「匯出」放入欄位＋剪貼簿；「匯入」貼上即套用到當前存檔槽。
- 驗證：要 `WR1-` 前綴、合法 base64／JSON、pattern 格式正確；壞碼會被拒絕。
- 適合分享自訂震動節奏畀朋友。

### 4. 震動無障礙選項

- 設定新增三個全域選項：
  - **減少震動**：強度 ×0.5、每段時長 ×0.6；
  - **只震動重要事件**：只保留受傷／Boss，命中／重擊跳過；
  - **視覺震動提示**：每次震動時畫面邊緣紅色閃光（適合聽障／無震動裝置）。
- 呢啲係全域設定（跨存檔槽），同每槽 pattern／強度並存。

### 5. 測試

- 89 → **97 項**：分享碼匯出／驗證／匯入、減少震動、只限重要事件、視覺提示、Deck profile、Steam Deck 偵測。


## v0.15 新增：震動 pattern 編輯、圖示主題、每槽震動、Steam Input

### 1. 震動 pattern 編輯器

- 設定 →「震動模式」開編輯面板（或 `?show=rumble`）。
- 四個事件：**受傷／命中／重擊／Boss**，每個可自訂節奏。
- 格式：`毫秒:強:弱`，逗號分隔多段，例如：
  - 受傷：`70:0.9:0.5,60:0.35:0.2`（重一下、輕一下）
  - 重擊：`90:0.8:0.4,50:0.25:0.15`
  - Boss：`180:0.95:0.7,120:0.4:0.25,200:0.9:0.6`
- 每段 20–1200ms、最多 8 段；「試」即時預覽；可重設。
- 重擊 pattern 只喺 **重斬命中** 時觸發（320ms throttle），同普通命中分開節奏。

### 2. HUD 圖示主題（Xbox／PS 手動 override）

- 設定 →「手掣圖示主題」：自動／Xbox／PlayStation。
- 自動會由手掣 ID 判斷；手動 override 後 HUD 圖示條、重映射面板嘅手掣標籤同步轉（PS：✕ ○ □ △、L1／R1）。
- `?pad=xbox`／`?pad=ps` 可模擬。

### 3. 每個存檔槽獨立震動設定

- 震動啟用、強度、四個 pattern 全部按槽儲存（`whitewolf_rumble`，槽 1–3）。
- 切換存檔槽即載入該槽震動設定；音量／動畫／自動存檔等仍然全域。
- 震動面板標題會顯示「存檔槽 N」。

### 4. Steam Input 整合（骨架）

- `steam/steam_input/steam_input_manifest.vdf`：Gameplay／Menu action sets，actions 對齊遊戲 `inputAction()`。
- Electron wrapper 已預留橋接：
  - `preload.js` 用 `contextBridge` 暴露 `window.steamInput.poll()`；
  - `main.js` 可選 `steamworks.js` 初始化（`STEAM_APPID`）＋ sync IPC polling；
  - 冇 Steamworks 時自動 fallback Gamepad API，遊戲照玩。
- Renderer 每 frame `steamInputPoll()`：actions → `inputAction()`、move axis → 類比移動；HUD 顯示 `STEAM` tag。
- 限制：Steam Input 震動／glyph 未接；manifest 欄位需對照 SDK 版本官方文件（本機冇 Steamworks app，未能實機驗證）。

### 5. 測試

- 82 → **89 項**：pattern 解析／播放、編輯面板、圖示主題切換、每槽震動、每槽震動可關、Steam Input 橋接。


## v0.14 新增：震動回饋、手掣圖示、類比慢行、每槽按鍵

### 1. 手掣震動回饋

- 用 `gamepad.vibrationActuator.playEffect('dual-rumble')`，舊式 `hapticActuators[0].pulse()` 作 fallback。
- 觸發時機：受傷（強）、命中敵人（短）、Boss 甦醒／神龕（長）。
- 設定 →「震動強度」0–100%，即時生效並記住；冇支援震動嘅手掣會靜靜跳過。

### 2. HUD 按鈕圖示（Xbox／PS）

- 自動由手掣 ID 判斷類型：Xbox（`xbox|xinput|045e`）／PlayStation（`playstation|dualsense|054c`）／通用。
- 連接後左下顯示圖示條：`Ⓨ 互動　Ⓐ 快攻　Ⓑ 翻滾　Ⓧ 重斬　LB 藥水　RB 炎印　L3 行囊　▣ 日誌`。
- PS 手掣會用 `✕ ○ □ △`、`L1／R1` 等符號；按鍵重映射後圖示會跟新綁定更新。
- `?pad=xbox`／`?pad=ps` 可模擬手掣睇效果。

### 3. 類比慢行

- 搖桿／觸控輕推時移動速度按力度縮放：`0.42 + 0.58 × 力度`（最慢約 42% 速度）。
- 推到底（>0.88）仍然自動衝刺；鍵盤移動維持全速。
- 轉彎、潛行繞怪、精細走位更自然。

### 4. 每個存檔槽獨立按鍵設定

- 綁定按存檔槽分開儲存（`whitewolf_bindings`，槽 1–3）；切換存檔槽（存／讀／新遊戲）即自動載入該槽綁定。
- 重映射面板標題會顯示「存檔槽 N」；舊版全域綁定會自動遷移到槽 1。
- 震動、音量、自動存檔等設定仍然全域共用。

### 5. 測試

- 75 → **82 項**：震動（強度縮放／關閉／無支援）、Xbox／PS 圖示、HUD 圖示條、類比慢行、每槽獨立按鍵，其餘全部回歸。


## v0.13 新增：手掣（Gamepad API）＋按鍵重映射

### 1. Gamepad API（PC／手機藍牙手掣）

- 自動偵測 `gamepadconnected`／`gamepaddisconnected`；優先使用第一個已連接手掣。
- 左搖桿類比移動（deadzone 0.28），D-pad 亦可移動；推到底（>0.88）自動衝刺。
- 標準 mapping 預設：

| 手掣按鈕 | 動作 |
|---|---|
| A | 快攻 |
| B | 翻滾 |
| X | 重斬 |
| Y | 互動 |
| LB | 藥水 |
| RB | 炎印 |
| LT | 震印 |
| RT | 盾印 |
| Back | 日誌 |
| L3 | 行囊 |
| R3 | 快速旅行 |

- 對話：A 選第一項、B 關閉、D-pad 上／下揀選項；標題／結局 A 開始或後日談。
- 按鈕用 edge-trigger（按落一次只觸發一次），同鍵盤、滑鼠、觸控並存。

### 2. 按鍵／手掣重映射

- 設定 →「按鍵／手掣重映射」：每個動作可獨立綁鍵盤鍵同手掣按鈕。
- 點「鍵盤」再按鍵、點「手掣」再按手掣按鈕即完成；衝突會自動同舊綁定交換。
- 可「重設全部」；設定寫入 localStorage（`SETTINGS.bindings`／`padBindings`），重開保留。
- 預設新增鍵盤動作：**F 快攻、G 重斬、Space 翻滾、T 快速旅行**（原本 E／R／I／J／1-3 不變）。
- `?show=controls` 可直接開面板截圖／測試。

### 3. 測試

- 68 → **75 項**：按鍵預設／重映射／持久化／衝突回退、手掣連接、搖桿 deadzone、手掣攻擊、手掣重映射，其餘回歸全數保留。


## v0.12 新增：存檔槽、設定、觸控

### 1. 三個存檔槽（v0.10）

- 主選單／標題畫面可揀 **3 個存檔槽**；每槽顯示等級、進度、時間。
- 新遊戲可選槽位；舊版單一存檔會自動遷移到第 1 槽。
- 自動存檔＋手動存檔並存；槽位資料同設定分開保存（localStorage）。

### 2. 設定面板（v0.10）

- 音量、粒子效果、畫面震動、8 方向動畫、自動存檔、觸控模式等選項。
- 設定即時套用並持久化；`?show=settings` 可直接開。

### 3. 觸控／虛擬搖桿（v0.12）

- 類比虛擬搖桿（`Touch.x/y/mag`），支援 8 方向移動強度。
- 攻擊、重斬、翻滾、法印、互動、藥水等圓形觸控按鈕（8+ 個）。
- 設定內可開關；開啟時 `body.touchmode` 會隱藏桌面快捷列。
- `?show=save`、`?show=settings` 方便截圖／測試。

### 4. 模組化原始碼

- `src/template.html`＋`src/parts/part-01..15.js`（含 `part-14b-touch.js`），由 `src/parts/index.json` 排序。
- `node tools/bundle.mjs --publish` → 重新產生單檔 `白狼-維倫之獸.html`（可直接雙擊）。
- 測試維持 **68 項**，新增存檔槽、舊檔遷移、設定持久化、觸控層／觸控操作／關閉觸控等覆蓋。

## v0.8.1 新增：10 個 bug 修正

每項都加咗回歸測試（57 → **68 項**）：

| Bug | 影響 |
|---|---|
| `startGame()` 冇收埋 `#epilogue` | 通關後再開新遊戲，畫面被 overlay 蓋住、點擊被吞 → soft-lock |
| 補給箱 `taken` 冇重置／冇存檔 | 第二輪只撿到 2 箱，支線永遠完成唔到 |
| `wraithsLeft()` 計全地圖妖靈 | 清完墓園神龕仍然沉默（要殺埋廢塔 2 隻） |
| `memSave` 只寫唔讀 | localStorage 寫入失敗時存檔「消失」 |
| `saveGame()` 喺 dialog mode 直接 return | 村長最後選擇嗰下冇存到檔 |
| 銅匣喺 quest 2 就跳 quest 4 | 燒巢步驟被靜靜跳過 |
| 同一次 keydown 處理兩次 | I／J／E 一開即關（行囊／日誌／鐵匠／傳送面板） |
| 鎖定目標蓋過 WASD | 想走都走唔到，被拖入近戰 |
| 變身動畫中途存檔 | 重載變返一隻滿血狼人（改成即時結算 + 補回丈夫 NPC） |
| `resetGame()` 冇清 `#bossbar` class | 重試後血條浮喺冇 Boss 嘅地圖 |

## v0.8 新增

### 1. Tile 化地面（分塊渲染）

- 唔再用 5200×3400 嘅單一 70MB canvas，改為 **512×512 tile 按需生成＋LRU cache（上限 40 塊）**。
- 用世界座標畫路、沼澤、池塘、村莊空地，鄰接 tile 會畫返同一批元素，**邊界無縫**。
- 相機移動時只生成視野內 tile；記憶體由 ~70MB 降到 ~10–30MB，載入更快。
- `getTile(tx,ty)` 可直接測試（測試會驗證回傳 512×512 同 cache 重用）。

### 2. 快速旅行路牌

- 6 個路牌：村莊、磨坊、墓園、池塘、廢塔、伐木營地；行近 **170px 自動解鎖**（有 toast）。
- 按 E／點路牌開面板，列出已解鎖點、距離、上次位置；點「前往」即傳送。
- 未解鎖顯示「未發現」；小地圖有路牌點。
- **解鎖狀態同上次位置寫入存檔**（`G.travel`），讀檔保留。

### 3. 新區域專屬委託

**池塘水鬼（漁婦 阿珍）**
- 接委託 → 清 3 隻池塘水鬼（擊殺計數 HUD 顯示）→ 用 **炎印燒水鬼巢** → 回報。
- 報酬：150 克朗、魚油膏 ×2、100 XP；水鬼巢燒毀後會變焦黑。

**廢塔夜泣王（古老石碑）**
- 調查石碑 → 選擇喚醒 Boss：**夜泣王**（HP 420、瞬移、半血召喚 2 隻夜泣）。
- 專屬 Boss 血條、Boss 音樂層；擊敗 +250 克朗、妖靈塵 ×4、320 XP。
- 石碑／Boss 狀態寫入存檔。

### 4. 測試

- 47 → **57 項**：tile 地面、發現傳送點、快速旅行、傳送點存檔、池塘四步、夜泣王甦醒／擊敗。
## v0.7 新增：地圖增大 4 倍

- 世界由 **2600×1700 → 5200×3400**（面積 4 倍），全部村莊、道路、沼澤、墓園、磨坊按比例遷移。
- 密度同步提升：樹 920、石 190、蘆葦 820、草叢／花／菇 780、地面草 21,000、落葉 2,800。
- 三個新區域：
  - **池塘（西南）**：水面向反光、蘆葦、岸邊木桶與推車，2 隻沼屍。
  - **廢塔（東北）**：石柱環、營火、骨頭，2 隻夜泣。
  - **伐木營地（東南）**：營火、推車、木桶、乾草、報廢貨車。
- 村莊多咗一間屋；新增 6 盞路燈；玩家移速 215→270、衝刺 305→380 以配合大地圖。
- 小地圖加入池塘、營火點；相機、任務標記、羅盤全部跟新尺寸運作。
- 測試：新增「地圖 4×」→ **47/47**。
## v0.6 新增

### 1. 三幕後日談

- 結局畫面按 Enter → **後日談**：按你嘅選擇逐段交代——
  - 主線真相／隱瞞；
  - 妖靈之心封印／保留；
  - 補給車支線完成與否；
  - 狼人結局（解除詛咒／殺死／未完成）。
- 最後一句會按「好結局數量」變化（3–4 個好結果＝春天霧散；2 個＝有人記得你；其餘＝霧跟你走）。
- 後日談按 Enter 重新開始；`?epilogue=1` 可直接預覽。

### 2. 狼人變身動畫

- 解除詛咒時播放 1.9 秒變身序列：白閃、震屏、藍白粒子、狼人消失、人類丈夫 sprite 由光中淡入長大。
- 完成後村民丈夫（SDXL sprite）會留喺原地，可以對話；寡婦支線繼續。
- `?pose=cure` 定格變身中段（截圖用）。

### 3. 原創 IP 版本《灰狼：霧沼之獸》

- `tools/make_original_ip.py` 一鍵改名，輸出 `original-ip/灰狼-霧沼之獸.html`＋assets＋README-ORIGINAL。
- 改名包括：白狼→灰狼、傑洛特→洛恩、維倫→霧沼、水鬼→沼屍、妖靈→夜泣、狼學派→狼紋、貓之銀劍→銀刃、伊格尼／阿爾德／昆恩→炎印／震印／盾印、阿蓮→莉婭、存檔 key 亦分開。
- 會自動檢查 residual IP token（結果：none）；原創版同樣 **68/68** 測試通過。
- 限制：角色美術仍然係「白髮獵魔人」風格，正式上架前建議用原創設定重生成所有 sprite。

### 4. Steam 打包更新

- `tools/package_steam.ps1` 支援 `-OriginalIP`：
  - 預設打包粉絲版；
  - `-OriginalIP` 打包《灰狼：霧沼之獸》，內容以 `game/index.html` 為入口，Electron wrapper 直接載入。
- `steam/README-STEAM.md` 更新：Steam Direct US$100、AI 內容申報、steamcmd 上傳、檢查清單。

## v0.16.1 修正：輸入／存檔／舊檔遷移

| 問題 | 影響 |
|---|---|
| 移動／衝刺／翻滾無視按鍵重映射 | `update()` 讀死 KeyW/A/S/D、Shift、Space；重映射之後新鍵唔行、舊鍵照行 |
| `resolveKey()` 用預設鍵清 keyup | 重映射後放手清錯 key |
| 冇 blur／visibilitychange 清輸入 | alt-tab／Steam overlay 之後角色一直行 |
| 存檔面板熱鍵 S 同「向後」撞鍵 | 三存檔槽面板鍵盤開唔到；ESC 亦關唔到 |
| 設定／重映射／震動面板冇入口 | 存檔面板「設定」連結冇 handler；設定面板亦冇 mode、關唔到、唔會暫停 |
| 由標題「讀取」 | #title overlay 唔收，畫面被蓋住（soft-lock） |
| 由標題「存入」 | 用開機 resetGame 嘅空白狀態覆蓋真存檔（一按清檔） |
| 存入其他槽會切換當前槽 | 按鍵即時重載、之後自動存檔改寫嗰個槽 |
| 後日談 overlay 重開唔收 | 通關後再開新遊戲畫面被蓋（v0.8.1 修過，存檔槽重構後又回歸） |
| `saveGame()` 漏 'dialog' | 村長最後選擇嗰下又再存唔到檔（回歸） |
| 舊檔遷移冇清 key／開機唔執行 | 舊 v0.7 存檔唔會轉槽；刪咗第 1 槽又會復活 |
| Steam Input 放開唔清零／按住每帧重複 | 角色用最後向量一直行；行囊／日誌每帧開關 |
| 手掣 A/B 喺選單被攻擊／翻滾綁定吞咗 | 手掣玩家開唔到場、閂唔到面板 |
| 純觸控機冇「開始／繼續」 | 手機／平板入唔到場 |
| 觸控掣失焦後失效 | 我上一版清 Touch.active 引起，已改為只清搖桿向量 |
| 存檔失敗寫入記憶體但讀唔返 | localStorage 爆 quota 時存檔「消失」 |
| 輸入框打字會觸發遊戲熱鍵 | 喺震動分享碼欄打 N 會清存檔 |

## v0.16.2：HUD 提示跟綁定／槽位

- 世界提示（`Ｅ 對話`）、序章／死亡 toast、鐵匠／傳送面板提示、標題操作列、觸控「互動」掣，
  全部改由 `BIND_BY_ACTION` 動態生成（`hudKey()`），唔再寫死 `Ｅ`／`1,2,3`／`S`。
- `renderKeyHints()` 掛喺 `reindexBindings()`：重映射、重設、切換存檔槽之後即時更新。
- 加 3 項回歸測試（HUD 提示跟綁定、互動提示用當前鍵、換槽提示同步）→ **115**。

## v0.16.3：震動 pattern 驗證＋分享碼 round-trip

- 震動模式輸入改為即時驗證：壞格式（`abc`、少一段、超過 8 段、負數）會被拒、輸入框變紅、toast 講清楚格式，**唔會再靜靜寫入壞 pattern**。
- `saveRumbleConfig()` 同 `encodeRumbleCode()` 都會經 `sanitizeRumbleConfig()`：壞值 fallback 預設、強度夾 0–1，所以匯出嘅碼一定 import 得返。
- `decodeRumbleCode()` 收緊：`patterns` 必須係普通物件（陣列／字串拒絕）、強度 NaN 保護。
- 設定面板嘅震動強度滑桿改讀**當前存檔槽**嘅設定（之前讀全域鏡像，換槽後會顯示另一個槽嘅數）。
- 加 5 項回歸測試（壞 pattern 會被拒、分享碼 round-trip、壞碼拒絕、強度夾 0–1、滑桿跟當前槽）→ **120**。

## v0.17.1 修正：成就載入、面板層級、雲端存檔

v0.17 落 `dev` 之後做咗一輪 debug，搵到 5 個真問題（全部有回歸測試）：

1. **成就開機唔載入** — `loadAchievements()` 從來冇喺 boot 呼叫，舊成就睇唔到；更嚴重係第一次解鎖會覆寫成個 `whitewolf_achievements`，清走之前嘅成就。→ boot 時載入＋JSON 形狀驗證。
2. **成就面板藏喺設定後面** — `#achPanel` z-index 8、設定面板 9，喺設定按「查看…」完全見唔到（同 v0.16 震動面板同一類）。→ z-index 11，另加「關閉」掣（純觸控機之前冇路走）。
3. **雲端存檔喺 UI 消失** — `hasSave()`／`slotMeta()` 只讀 localStorage，Steam Cloud 有檔都顯示「（空）」、讀取／刪除 disabled；唯一可按嘅係「存入」，會用新遊戲覆蓋雲端檔。→ 兩者都 fallback 讀 cloud。
4. **刪檔會由雲端復活** — `clearSave()` 只清本機，`loadGame()` fallback 又讀返雲端。→ wrapper 加 `steamCloud.delete`（`fileDelete`）＋本機 tombstone，`saveGame` 清 tombstone。
5. **Steam 成就冇 store** — `activate()` 之後冇 `stats.store()`，成就可能未提交。→ 立即 store；測試期間用獨立 key＋停 Steam，避免 `?test=1` 污染玩家成就。

另修：QR canvas 用固定 150×150 CSS 會拉伸模組，改為按模組數設定尺寸＋`image-rendering:pixelated`。

## v0.18：難度選項（簡單／普通／困難）

設定面板新增「難度」，即時生效並記住（`SETTINGS.difficulty`）；存檔會記住該局難度，讀檔自動套用。

| 難度 | 敵人生命 | 敵人傷害 |
|---|---|---|
| 簡單 | ×0.75 | ×0.6 |
| 普通 | ×1 | ×1 |
| 困難 | ×1.35 | ×1.5 |

- 新生成敵人按當前難度縮放（`spawnEnemy`）；中途切換會按比例 rescale 場上敵人（`setDifficulty`）。
- 玩家受傷經 `hurtPlayer()` 乘 `enemyDmg`；HP 四捨五入、最少 1。
- 標題畫面顯示當前難度；`?diff=` 可臨時指定（唔寫入設定）。
- 加 5 項回歸測試（敵人數值、受傷倍率、中途 rescale、難度跟存檔、選單）→ **139**。

## 測試（143 項）

新增：後日談、tile／傳送點／新委託、v0.8.1 回歸、手掣／重映射、震動／圖示／類比慢行／每槽按鍵、pattern 編輯／主題／每槽震動／Steam Input，以及 v0.16 嘅分享碼／無障礙震動／Deck profile。目前 **120/120**（v0.16.1 加 15 項回歸、v0.16.2 加 3 項 HUD 提示、v0.16.3 加 5 項震動驗證）。

## 開發 / CI

Repo 本身零依賴（遊戲係單一 HTML），工具只需要 Node 22+ 同一個 Chromium 系瀏覽器（Chrome／Edge／Chromium 都認）。

```bash
node tools/run_selftest.mjs              # 自動找瀏覽器，跑 143 項（失敗 exit 1）
node tools/run_selftest.mjs --rows       # 逐項列出
node tools/run_selftest.mjs --game=original-ip/灰狼-霧沼之獸.html
node tools/bench.mjs --query='?play=1&fresh=1'   # headless 量 fps（A/B 渲染改動用）
node tools/shot.mjs --out=shot.png --query='?play=1&pose=combat'
node tools/ui_smoke.mjs                 # UI 煙霧：panel 開關、soft-lock、死亡重試、resize、Deck、手掣、觸控
node tools/serve.mjs                     # http://localhost:8080，方便手機／LAN 測試
```

- 瀏覽器用 `--headless=new` 起；沙盒起唔到時自動加 `--no-sandbox` 重試（root／CI 常見）。
- 指定瀏覽器：`--browser=<path>` 或 `WHITE_WOLF_BROWSER`；舊寫法 `run_selftest.mjs <edge.exe> <url>` 仍然有效，`tools/build.ps1` 照用。
- GitHub Actions（`.github/workflows/selftest.yml`）：每次 push／PR 跑粉絲版 + 原創版自我測試 + **UI 煙霧測試**（每個 panel 開／關、標題讀檔、後日談重開、失焦、觸控），並用 `git diff` 檢查 `original-ip/` 有無 drift（`python3 tools/make_original_ip.py` 輸出必須等於 committed 檔案）。

### 多 agent 協作流程

- **Canonical runtime**：`白狼-維倫之獸.html`（CI 以佢為準跑 143 項＋UI smoke）。
- **模組源碼**：`src/template.html` + `src/parts/*.js` + `src/parts/index.json`。
- 建議改動流程：
  1. 改 `src/parts/*.js`（唔好直接改大 HTML）；
  2. `node tools/bundle.mjs --publish` 重新生成單檔；
  3. `node tools/run_selftest.mjs`（120）＋ `node tools/ui_smoke.mjs`（46）；
  4. 開 branch／PR，CI 綠先 merge。
- 如果趕時間直接 patch 咗大 HTML：跑 `python tools/split_modules.py 白狼-維倫之獸.html` 會重新拆做 `src/parts`，再 `node tools/bundle.mjs --publish` 對一次，然後 commit 兩樣（HTML＋src）保持同步。
- 多 agent 各自用 branch；`main` 只接受 CI 全綠嘅 PR，避免 HTML 同 src 再 drift。

### Branch 策略（多 agent 整合）

| Branch | 用途 | 規則 |
|---|---|---|
| `main` | 穩定／可部署版本 | 只接受 CI 全綠 PR；GitHub Pages 內容由呢邊出 |
| `dev` | **多 agent 整合區** | 各 feature branch 先合入 `dev`；每次 push 都跑 143 項＋UI smoke |
| `feature/*`、`fix/*` | 每個 agent／任務一條 | 完成後開 PR → `dev`，CI 綠先合 |

- 流程：agent branch → PR → `dev`（整合＋CI）→ 定時 `dev` → `main`（出 release／部署）。
- 唔好直接 push `main`；`dev` 都建議經 PR，等 CI 有記錄。
- 合完 `dev` 記得同步 `src/parts` 同大 HTML（見上面流程），避免 drift。

### 素材／dist 注意

- 根目錄 `白狼-維倫之獸.html` 同 `assets/` 同層，直接雙擊一定有人物素材。
- `node tools/bundle.mjs` 而家會自動複製 `assets/`（唔包 raw）去輸出資料夾，所以 `dist/白狼-維倫之獸.html` 都可以獨立雙擊。
- **如果打開舊 dist HTML 見到人物變晒做程式繪圖／空白**：即係嗰個 HTML 隔籬冇 `assets/`。重新跑 `node tools/bundle.mjs` 生成，或者用根目錄版本。
- 檢查素材載入：`node tools/asset_audit.mjs <url>`（列出 40 個 asset request 同失敗項目）。
- 素材總數：`assets/characters` 13、`assets/dir` 26（8 方向×idle/walk＋sheet）、`assets/portraits` 6。

## 檔案

```
├─ 白狼-維倫之獸.html         # 粉絲版
├─ original-ip/               # 原創 IP 版（灰狼：霧沼之獸）
├─ assets/                    # 角色 13、頭像 6、8 方向 ×2、sheet
├─ tools/                     # SDXL/改名/測試/打包腳本
├─ steam/                     # VDF、Electron wrapper、Steam 指南
├─ dist/                      # Steam 內容包（zip）
├─ screenshots/
└─ versions/                  # v1–v5 歷史版本
```

## 已知限制

- 原創版只有文字改名；美術／世界觀仍需重製先算真正原創。
- 8 方向逐張生成，風格未完全一致。
- Steam 上架需要 exe（Electron build）、商店素材、年齡評級同 IP 法律確認。
- 存檔在 localStorage。

## License

程式碼 MIT；粉絲版角色與地名屬 CD Projekt Red，不可商業發佈。原創版請自行確認美術與設定版權。
