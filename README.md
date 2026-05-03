# 個人股票投資分析 Dashboard

個人用的台股 / 美股投資追蹤工具,提供自選股管理、持股配置視覺化與 AI 投資分析(後續階段串接)。

## 技術棧

- [Next.js 15](https://nextjs.org/) (App Router, JavaScript)
- [Tailwind CSS](https://tailwindcss.com/) v4
- [Recharts](https://recharts.org/) — 折線圖、圓餅圖
- [lucide-react](https://lucide.dev/) — icon

> 註:`create-next-app` 在本機實際安裝的是 Next.js 16.x;目前使用 App Router,API 與 15 相容。

## 本機開發

需要 Node.js 18.18+ 或 20+。

```bash
npm install
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)。

## 主要功能

- **儀表板**:股票查詢、走勢圖、基本指標(本益比 / EPS / 殖利率)、AI 投資分析
- **自選股**:依「長期持有 / 觀察中 / 短線」分類管理
- **我的持股**:交易紀錄、平均成本、損益試算、資產配置圓餅圖

目前所有股價、走勢、AI 分析皆為**模擬資料**,尚未串接真實行情或 Claude API。

## 部署到 Vercel

1. 把 repo 推到 GitHub
2. 到 [vercel.com](https://vercel.com) 用 GitHub 帳號登入
3. **Add New → Project** → 選這個 repo → **Deploy**(框架會自動偵測為 Next.js,不用改設定)

## 免責聲明

本工具僅供個人研究使用,不構成投資建議。投資前請自行評估風險。
