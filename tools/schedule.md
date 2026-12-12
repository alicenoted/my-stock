# 每日排程怎麼跑

原作者的做法是：Mac 上的 launchd 抓資料＋推 GitHub，Claude 排程產報告，持股放 Notion。
這個版本改成**全部在 Claude 雲端排程裡跑**，不需要一台整晚開著的 Mac：

| 時間（台北，週二到週六；週六產的是下週一的報告） | 步驟 | 依據 |
|---|---|---|
| 06:40 起 | 1. 抓 22 檔 ETF JSON、產 ETF 報告 | `tools/etf-prompt.md` |
| 接著 | 2. 更新核心名單＋起漲點掃描（讀剛產出的 ETF 報告） | `bash tools/daily.sh` |
| 07:30 前後 | 3. 產盤前晨報（含我的持股、起漲點追蹤） | `tools/premarket-prompt.md` |
| 最後 | 4. 重建首頁、commit、push 到 GitHub Pages | `bash tools/autopush.sh` |

## 雲端環境需要的設定

- **Repository**：`alicenoted/my-stock`
- **網路允許的主機**：`www.twse.com.tw`、`www.tpex.org.tw`、`www.taifex.com.tw`、`mopsov.twse.com.tw`、`query1.finance.yahoo.com`、`query2.finance.yahoo.com`、`finance.yahoo.com`、`tw.stock.yahoo.com`、`etfedge.xyz`
- **Setup script**：`pip install yfinance`

## 排程送出的訊息（每次觸發都開新的對話）

```
你在 alicenoted/my-stock 這個 repo 裡。今天是台股交易日的話，依序做：
1. 照 tools/etf-prompt.md 產出今天的 ETF 報告。
2. 執行 bash tools/daily.sh（起漲點掃描；失敗不擋後面的步驟，記下錯誤即可）。
3. 照 tools/premarket-prompt.md 產出今天的盤前晨報。
4. 執行 bash tools/autopush.sh 推到 GitHub Pages。
休市日（週末、國定假日、颱風假）只回一行「今日休市」，什麼都不做。
任何一步失敗都不要卡住，繼續下一步，最後用 3～5 行回報結果與缺口。
```

改報告內容或規則時，改 `tools/*.md` 就好，排程訊息本身不用動。

## 想改回用自己的 Mac 跑

`tools/launchd/` 與 `tools/setup-autopush.sh` 保留了原作者的 macOS 版設定（plist 裡的 `__REPO_DIR__` 會在安裝時換成你的 repo 路徑），步驟見 `tools/launchd/INSTALL.md`。
