# 每日排程怎麼跑

原作者的做法是：Mac 上的 launchd 抓資料＋推 GitHub，Claude 排程產報告，持股放 Notion。
這個版本改成**全部在 Claude 雲端排程裡跑**，不需要一台整晚開著的 Mac。

台指期夜盤 15:00 開到隔天 05:00，週末沒有夜盤（週五那盤收在週六 05:00，算下週一的交易日）。
所以報告跟著夜盤走，**在每一盤夜盤收盤後的早上產出**：

| 排程 | 做什麼 | 依據 |
|---|---|---|
| **週二～週六 06:40** | 產完整報告。週二到週五產當天的；**週六產下週一的**（檔名用下週一日期，連假就順延） | 下表四個步驟 |
| **週一 07:15** | 開盤前更新：補上週末的美股期貨與重大新聞，在週一晨報頁首加一個更新框，必要時修正開盤預估 | `tools/preopen-update-prompt.md` |

完整報告的四個步驟：

| 順序 | 步驟 | 依據 |
|---|---|---|
| 1 | 抓 22 檔 ETF JSON、產 ETF 報告 | `tools/etf-prompt.md` |
| 2 | 更新核心名單＋起漲點掃描（讀已產出的 ETF 報告） | `bash tools/daily.sh` |
| 3 | 產盤前晨報（含我的持股、起漲點追蹤） | `tools/premarket-prompt.md` |
| 4 | 重建首頁、commit、push 到 GitHub Pages | `bash tools/autopush.sh` |

連假時：最後一盤夜盤後的早上就產好連假後第一天的報告，連假中的平日什麼都不做，
連假後第一天 06:40 改做開盤前更新（看到報告已經存在就會自動切換）。

## 雲端環境需要的設定

- **Repository**：`alicenoted/my-stock`
- **網路允許的主機**：`www.twse.com.tw`、`www.tpex.org.tw`、`www.taifex.com.tw`、`mopsov.twse.com.tw`、`query1.finance.yahoo.com`、`query2.finance.yahoo.com`、`finance.yahoo.com`、`tw.stock.yahoo.com`、`etfedge.xyz`
- **Setup script**：`pip install yfinance`

## 排程怎麼設定

兩個排程（週二～週六 06:40、週一 07:15）都送進**同一個**固定的雲端對話，送出的訊息也一樣，
由對話自己判斷今天該產完整報告、做開盤前更新，還是什麼都不做。

為什麼用固定對話、不是每次開新對話：每次開新的對話只有 repo 的讀取權限，推不上 GitHub
（12/11 就是這樣漏掉的）。固定對話建立時就帶著 `alicenoted/my-stock`，有推送權限。

改報告內容或規則時，改 `tools/*.md` 就好，排程訊息本身不用動。

## 想改回用自己的 Mac 跑

`tools/launchd/` 與 `tools/setup-autopush.sh` 保留了原作者的 macOS 版設定（plist 裡的 `__REPO_DIR__` 會在安裝時換成你的 repo 路徑），步驟見 `tools/launchd/INSTALL.md`。
