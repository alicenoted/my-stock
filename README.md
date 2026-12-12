# 我的台股每日追蹤

每個交易日自動更新的台股報告，線上閱讀：**https://alicenoted.github.io/my-stock/**

改編自 [romanlee821116/daily-stock-analysis-report](https://github.com/romanlee821116/daily-stock-analysis-report)，把「我的持股」換成自己的，並改成全部由 Claude 雲端排程執行。

## 每日盤前分析

開盤前的重點整理，頁面結構比照原作者（固定 10 節）：今日結論、關鍵數據看板、籌碼與過熱、今天發生了什麼（事件與產業影響）、產業轉強轉弱一覽、**我的持股：今日開盤**（佔比、開盤估、損益%、重訊）、三情境與關鍵價位、起漲點追蹤、今日紀律提醒、上次命中。版型在 `tools/premarket-template.html`。

## ETF 每日追蹤

追蹤台股主動式 ETF 的持股異動：產業資金流向、個股淨買超／淨賣超排行、多檔 ETF 同方向操作的共識訊號、最大檔 ETF 專章、全體 ETF 淨買賣超一覽，以及與我持股相關的異動。

## 起漲點掃描

`tools/breakout_scan.py` 以「ETF 池 ∪ 成交值前 150 名」為觀察池，依規則標出潛伏／蓄勢／起漲個股，結果放在 `data/scan/`，由晨報讀取。邏輯說明見 `tools/SCAN_LOGIC.md`，回測在 `backtest/`。

## 換持股

只要改 **`data/holdings.json`**（代號、名稱、族群、平均成本、股數、對照美股、停損停利），commit 之後隔天的晨報就會用新的。

## 檔案配置

| 路徑 | 內容 |
|---|---|
| `premarket/YYYYMMDD.html` | 盤前晨報 |
| `tools/premarket-template.html` | 盤前晨報版型（CSS 與 10 節結構，比照原作者） |
| `reports/YYYYMMDD.html` | ETF 每日追蹤（前 20 份沿用原作者的歷史報告，供起漲點掃描暖機） |
| `data/holdings.json` | 我的持股（手動維護） |
| `data/holdings-close.json` | 持股最新收盤（排程回填） |
| `data/tracking/` | 每日預估與隔日對帳（取代原作者的 Notion） |
| `data/scan/` | 起漲點掃描結果 |
| `tools/premarket-prompt.md`、`tools/etf-prompt.md` | 排程實際執行的 prompt |
| `tools/schedule.md` | 排程與雲端環境設定 |

> 報告為公開資料的事實彙整與分類統計，以及主觀推估，不構成投資建議。
