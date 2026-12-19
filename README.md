# 灰狼：霧沼之獸 — 原創 IP 版

**現時版本：v1.0.0**（211 項自我測試）　·　https://sailingkay.github.io/greywolf-velen/

**站點圖示**：`index.html` `<head>` 有靜態 favicon links — `favicon.ico`（16/24/32/48 多解析度）、`favicon-16.png`、`favicon-32.png`、`icon-192.png`、`apple-touch-icon.png`（180×180，iOS 主畫面）——圖示係現有 PWA 徽章（裝備／免安裝）；分頁、書籤、iOS 主畫面同 PWA manifest 全部用同一套狼徽章。

**PWA 可安裝／離線可玩**：Pages root 有 `manifest.webmanifest`、`sw.js`（cache 版本 `ww-v1.0.1`，precache 包括 favicon 圖示）、`icon-192.png`／`icon-512.png`；首次載入後離線 reload 仍可玩，40 個角色／場景素材全部由 cache 載入（實測 `online:false`、`imgs=40`、0 page error）。

由 fan 版自動改名而來（`tools/make_original_ip.py`）。

## 改名對照

| 原 | 新 |
|---|---|
| 白狼：維倫之獸 | 灰狼：霧沼之獸 |
| 傑洛特 | 洛恩 |
| 維倫 | 霧沼 |
| 水鬼／水鬼婆 | 沼屍／沼婆 |
| 妖靈 | 夜泣 |
| 狼學派 | 狼紋 |
| 貓之銀劍 | 銀刃 |
| 伊格尼／阿爾德／昆恩 | 炎印／震印／盾印 |
| 阿蓮 | 莉婭 |

## 注意

- **文字層面**已換成原創名，但 SDXL 角色美術仍然係「白髮獵魔人」風格；
  真正上架前建議用原創角色設定重新生成所有 sprite。
- 遊戲邏輯、關卡、故事結構不變。
- 測試：`?test=1` 應為 **211/211**（與 fan 版相同）；`README.md`／`CHANGELOG.md`／`ARCHITECTURE.md` 喺 fan repo 有完整逐版紀錄，原創版 HTML 由 `tools/make_original_ip.py` 自動同步。
- 本版（v1.0.0）內容：9 段主線＋4 支線＋3 Boss、7 魔物圖鑑＋擊殺數、3 頁筆記、16 成就、跨局獵魔人紀錄、NG+（保留裝備／道具／金幣，敵人輪迴強化）、本局歷程統計、存檔碼匯入匯出、PWA 離線、手機 3×3 觸控＋底部選單、無障礙（OS 減少動態／高對比、ARIA、live regions）、低特效模式、相片模式。
- 工程驗證：內建自測 211/211、Edge release gate 16 組、Chrome gate 6/6、獨立 auditor 三輪審計 13 findings 全修、長跑 soak 全部 0 exception／0 invariant violation。
