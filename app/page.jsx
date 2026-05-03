'use client';

import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Plus, Trash2, Sparkles, Search, AlertCircle, X, Loader2 } from 'lucide-react';

// ============ 假資料 ============
const MOCK_STOCKS = {
  // 台股 ETF
  '00923': {
    symbol: '00923',
    name: '群益台灣ESG低碳50 ETF',
    nameZh: '群益台 ESG 低碳 50',
    price: 35.40,
    change: 0.06,
    changePercent: 0.17,
    marketCap: 28500000000,
    pe: null,
    eps: null,
    dividendYield: 3.85,
    sector: 'ETF',
    market: 'TW',
  },
  '00922': {
    symbol: '00922',
    name: '國泰台灣領袖50 ETF',
    nameZh: '國泰台灣領袖 50',
    price: 33.82,
    change: -0.16,
    changePercent: -0.47,
    marketCap: 32100000000,
    pe: null,
    eps: null,
    dividendYield: 4.12,
    sector: 'ETF',
    market: 'TW',
  },
  '0050': {
    symbol: '0050',
    name: '元大台灣50 ETF',
    nameZh: '元大台灣 50',
    price: 90.50,
    change: -0.25,
    changePercent: -0.28,
    marketCap: 1850000000000,
    pe: null,
    eps: null,
    dividendYield: 2.95,
    sector: 'ETF',
    market: 'TW',
  },
  // 台股個股
  '2330': {
    symbol: '2330',
    name: '台灣積體電路製造',
    nameZh: '台積電',
    price: 2135.00,
    change: -45.00,
    changePercent: -2.06,
    marketCap: 55400000000000,
    pe: 28.5,
    eps: 74.92,
    dividendYield: 0.75,
    sector: '半導體',
    market: 'TW',
  },
  '6770': {
    symbol: '6770',
    name: '力晶積成電子製造',
    nameZh: '力積電',
    price: 51.90,
    change: -1.60,
    changePercent: -2.99,
    marketCap: 232000000000,
    pe: 18.6,
    eps: 2.79,
    dividendYield: 1.92,
    sector: '半導體',
    market: 'TW',
  },
  '6285': {
    symbol: '6285',
    name: '啟碁科技',
    nameZh: '啟碁',
    price: 216.00,
    change: 3.00,
    changePercent: 1.41,
    marketCap: 78500000000,
    pe: 14.8,
    eps: 14.59,
    dividendYield: 4.62,
    sector: '網通',
    market: 'TW',
  },
  // 美股
  AAPL: {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    nameZh: '蘋果',
    price: 232.45,
    change: 3.21,
    changePercent: 1.40,
    marketCap: 3520000000000,
    pe: 35.8,
    eps: 6.49,
    dividendYield: 0.42,
    sector: '科技',
    market: 'US',
  },
  NVDA: {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    nameZh: '輝達',
    price: 142.18,
    change: -2.34,
    changePercent: -1.62,
    marketCap: 3490000000000,
    pe: 64.2,
    eps: 2.21,
    dividendYield: 0.03,
    sector: '半導體',
    market: 'US',
  },
  TSLA: {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    nameZh: '特斯拉',
    price: 351.82,
    change: 8.95,
    changePercent: 2.61,
    marketCap: 1130000000000,
    pe: 92.6,
    eps: 3.80,
    dividendYield: 0,
    sector: '汽車',
    market: 'US',
  },
  MSFT: {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    nameZh: '微軟',
    price: 428.73,
    change: 1.84,
    changePercent: 0.43,
    marketCap: 3190000000000,
    pe: 36.4,
    eps: 11.78,
    dividendYield: 0.78,
    sector: '科技',
    market: 'US',
  },
};

// 產生模擬走勢
const generatePriceHistory = (currentPrice, volatility = 0.02) => {
  const days = 60;
  const history = [];
  let price = currentPrice * (1 - (Math.random() * 0.15 - 0.05));

  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    if (i === 0) {
      price = currentPrice;
    } else {
      const trend = (currentPrice - price) / (i + 1);
      const noise = (Math.random() - 0.5) * volatility * price * 2;
      price = price + trend + noise;
    }

    history.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      price: parseFloat(price.toFixed(2)),
    });
  }
  return history;
};

// ============ 工具函式 ============
const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US').format(num);
};

const formatPercent = (num) => {
  return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
};

const formatMarketCap = (num, market) => {
  if (market === 'TW') {
    if (num >= 1e12) return `${(num / 1e12).toFixed(2)} 兆`;
    if (num >= 1e8) return `${(num / 1e8).toFixed(0)} 億`;
    if (num >= 1e4) return `${(num / 1e4).toFixed(2)} 萬`;
    return formatNumber(num);
  }
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return formatNumber(num);
};

const formatCurrency = (num, market) => {
  const symbol = market === 'TW' ? 'NT$' : '$';
  return `${symbol}${formatNumber(parseFloat(num).toFixed(2))}`;
};

const getPriceColor = (change) => {
  if (change > 0) return 'text-rose-400';
  if (change < 0) return 'text-emerald-400';
  return 'text-slate-400';
};

const getPriceBg = (change) => {
  if (change > 0) return 'bg-rose-500/10 border-rose-500/30';
  if (change < 0) return 'bg-emerald-500/10 border-emerald-500/30';
  return 'bg-slate-500/10 border-slate-500/30';
};

// ============ 主元件 ============
export default function StockDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedStock, setSelectedStock] = useState('2330');
  const [searchInput, setSearchInput] = useState('');

  // 順序：0050 → 2330 → 6770 → 6285 → 00923 → 00922
  const [watchlist, setWatchlist] = useState([
    { symbol: '0050', category: 'long' },
    { symbol: '2330', category: 'long' },
    { symbol: '6770', category: 'watching' },
    { symbol: '6285', category: 'watching' },
    { symbol: '00923', category: 'long' },
    { symbol: '00922', category: 'long' },
  ]);

  const [transactions, setTransactions] = useState([
    { id: 1, symbol: '2330', type: 'buy', shares: 1000, price: 980.00, date: '2024-08-15' },
    { id: 2, symbol: '2330', type: 'buy', shares: 500, price: 1150.00, date: '2025-01-20' },
    { id: 3, symbol: '0050', type: 'buy', shares: 2000, price: 78.50, date: '2024-09-10' },
    { id: 4, symbol: '6285', type: 'buy', shares: 1000, price: 195.00, date: '2024-11-12' },
    { id: 5, symbol: '00923', type: 'buy', shares: 5000, price: 32.80, date: '2025-02-01' },
  ]);

  const [aiAnalysis, setAiAnalysis] = useState({});
  const [aiLoading, setAiLoading] = useState({});

  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [newTx, setNewTx] = useState({
    symbol: '',
    type: 'buy',
    shares: '',
    price: '',
    date: new Date().toISOString().split('T')[0],
  });

  const currentStock = MOCK_STOCKS[selectedStock];
  const priceHistory = useMemo(
    () => currentStock ? generatePriceHistory(currentStock.price) : [],
    [selectedStock]
  );

  const holdings = useMemo(() => {
    const map = {};
    transactions.forEach(tx => {
      if (!map[tx.symbol]) {
        map[tx.symbol] = { totalShares: 0, totalCost: 0 };
      }
      const h = map[tx.symbol];
      if (tx.type === 'buy') {
        h.totalCost += tx.shares * tx.price;
        h.totalShares += tx.shares;
      } else {
        if (h.totalShares > 0) {
          const avgCost = h.totalCost / h.totalShares;
          h.totalCost -= avgCost * tx.shares;
          h.totalShares -= tx.shares;
        }
      }
    });

    const result = [];
    Object.keys(map).forEach(symbol => {
      const h = map[symbol];
      if (h.totalShares <= 0) return;
      const stock = MOCK_STOCKS[symbol];
      if (!stock) return;
      const avgCost = h.totalCost / h.totalShares;
      const marketValue = h.totalShares * stock.price;
      const profit = marketValue - h.totalCost;
      const profitPercent = (profit / h.totalCost) * 100;
      result.push({
        symbol,
        name: stock.nameZh,
        market: stock.market,
        shares: h.totalShares,
        avgCost,
        currentPrice: stock.price,
        marketValue,
        profit,
        profitPercent,
      });
    });
    return result;
  }, [transactions]);

  const totalAssets = holdings.reduce((sum, h) => sum + h.marketValue, 0);
  const totalCost = holdings.reduce((sum, h) => sum + (h.avgCost * h.shares), 0);
  const totalProfit = totalAssets - totalCost;
  const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  const allTW = holdings.length > 0 && holdings.every(h => h.market === 'TW');
  const allUS = holdings.length > 0 && holdings.every(h => h.market === 'US');
  const totalMarket = allTW ? 'TW' : (allUS ? 'US' : 'TW');
  const isMixed = !allTW && !allUS && holdings.length > 0;

  const pieData = holdings.map(h => ({
    name: h.symbol,
    value: h.marketValue,
  }));
  const PIE_COLORS = ['#f43f5e', '#f59e0b', '#eab308', '#10b981', '#06b6d4', '#6366f1', '#a855f7', '#ec4899'];

  const analyzeStock = async (symbol) => {
    const stock = MOCK_STOCKS[symbol];
    if (!stock) return;

    setAiLoading(prev => ({ ...prev, [symbol]: true }));
    setAiAnalysis(prev => ({ ...prev, [symbol]: null }));

    try {
      const prompt = `請以專業投資分析師的角度，分析 ${symbol}（${stock.name} / ${stock.nameZh}）目前的關注重點。

請涵蓋以下面向：

1. 基本面（營收、獲利、財務狀況）
2. 產業趨勢與競爭地位
3. 潛在風險與短期挑戰

請用繁體中文（台灣用語）回答，總長度約 200-250 字，分段清楚。
最後請加上一行免責聲明：「※ 以上內容僅供參考，不構成投資建議。投資前請自行評估風險。」`;

      const response = '（AI 分析功能將在後續階段串接 Claude API。此為暫時的占位文字。' +
                       '\n\n股票：' + symbol + '\n當前價格：' + stock.price + '）';
      await new Promise(r => setTimeout(r, 800)); // 模擬 loading
      setAiAnalysis(prev => ({ ...prev, [symbol]: response }));
    } catch (error) {
      setAiAnalysis(prev => ({
        ...prev,
        [symbol]: '分析失敗，請稍後再試。錯誤訊息：' + error.message
      }));
    } finally {
      setAiLoading(prev => ({ ...prev, [symbol]: false }));
    }
  };

  const addToWatchlist = (symbol, category = 'watching') => {
    if (!MOCK_STOCKS[symbol]) {
      alert(`找不到股票代號 ${symbol}`);
      return;
    }
    if (watchlist.some(w => w.symbol === symbol)) {
      alert('此股票已在自選股清單中');
      return;
    }
    setWatchlist([...watchlist, { symbol, category }]);
  };

  const removeFromWatchlist = (symbol) => {
    setWatchlist(watchlist.filter(w => w.symbol !== symbol));
  };

  const updateCategory = (symbol, category) => {
    setWatchlist(watchlist.map(w => w.symbol === symbol ? { ...w, category } : w));
  };

  const addTransaction = () => {
    if (!newTx.symbol || !newTx.shares || !newTx.price) {
      alert('請填寫完整資料');
      return;
    }
    const symbolKey = newTx.symbol.toUpperCase();
    if (!MOCK_STOCKS[symbolKey]) {
      alert(`找不到股票代號 ${symbolKey}`);
      return;
    }
    setTransactions([...transactions, {
      ...newTx,
      id: Date.now(),
      symbol: symbolKey,
      shares: parseFloat(newTx.shares),
      price: parseFloat(newTx.price),
    }]);
    setNewTx({
      symbol: '',
      type: 'buy',
      shares: '',
      price: '',
      date: new Date().toISOString().split('T')[0],
    });
    setShowAddTransaction(false);
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const handleSearch = () => {
    let symbol = searchInput.toUpperCase().trim();
    symbol = symbol.replace(/\.(TW|US|HK)$/i, '');
    if (MOCK_STOCKS[symbol]) {
      setSelectedStock(symbol);
      setSearchInput('');
    } else {
      const twList = Object.keys(MOCK_STOCKS).filter(s => MOCK_STOCKS[s].market === 'TW').join(', ');
      const usList = Object.keys(MOCK_STOCKS).filter(s => MOCK_STOCKS[s].market === 'US').join(', ');
      alert(`找不到股票代號 ${symbol}\n\n目前 demo 支援：\n台股：${twList}\n美股：${usList}`);
    }
  };

  const categoryLabels = {
    long: { label: '長期持有', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    watching: { label: '觀察中', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
    short: { label: '短線', color: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30' },
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
              個人股票投資分析
            </h1>
            <div className="text-xs text-slate-500">Demo 資料</div>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>本工具僅供個人研究使用，不構成投資建議。所有股價為模擬資料。</span>
          </div>
        </div>

        <div className="flex gap-1 mb-6 bg-slate-900/50 p-1 rounded-lg border border-slate-800 w-fit">
          {[
            { id: 'dashboard', label: '儀表板' },
            { id: 'watchlist', label: '自選股' },
            { id: 'portfolio', label: '我的持股' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-amber-300 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="輸入股票代號，例如 2330、0050、AAPL"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-sm font-semibold transition-colors"
                >
                  查詢
                </button>
              </div>
              <div className="mt-2 flex gap-1.5 flex-wrap">
                {Object.keys(MOCK_STOCKS).map(s => (
                  <button
                    key={s}
                    onClick={() => setSelectedStock(s)}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                      selectedStock === s
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {currentStock && (
              <>
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h2 className="text-2xl font-bold">{currentStock.symbol}</h2>
                        <span className="px-2 py-0.5 text-xs bg-slate-800 rounded text-slate-400 border border-slate-700">
                          {currentStock.sector}
                        </span>
                        <span className="px-2 py-0.5 text-xs bg-slate-800 rounded text-slate-400 border border-slate-700">
                          {currentStock.market === 'TW' ? '台股' : '美股'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm">{currentStock.name} · {currentStock.nameZh}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold mb-1">{formatCurrency(currentStock.price, currentStock.market)}</div>
                      <div className={`flex items-center justify-end gap-1.5 text-sm font-medium ${getPriceColor(currentStock.change)}`}>
                        {currentStock.change > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{currentStock.change > 0 ? '+' : ''}{currentStock.change.toFixed(2)}</span>
                        <span>({formatPercent(currentStock.changePercent)})</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-64 -mx-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={priceHistory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="date" stroke="#64748b" fontSize={11} interval={9} />
                        <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 5', 'dataMax + 5']} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                          labelStyle={{ color: '#cbd5e1' }}
                          formatter={(value) => [`${currentStock.market === 'TW' ? 'NT$' : '$'}${value}`, '股價']}
                        />
                        <Line
                          type="monotone"
                          dataKey="price"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 5, fill: '#f59e0b' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-xs text-slate-600 text-center mt-2">※ 走勢圖為模擬資料</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { label: '股價', value: formatCurrency(currentStock.price, currentStock.market) },
                    { label: '漲跌幅', value: formatPercent(currentStock.changePercent), color: getPriceColor(currentStock.change) },
                    { label: '市值', value: `${currentStock.market === 'TW' ? 'NT$' : '$'}${formatMarketCap(currentStock.marketCap, currentStock.market)}` },
                    { label: '本益比', value: currentStock.pe !== null ? currentStock.pe.toFixed(1) : '—' },
                    { label: 'EPS', value: currentStock.eps !== null ? `${currentStock.market === 'TW' ? 'NT$' : '$'}${currentStock.eps.toFixed(2)}` : '—' },
                    { label: '殖利率', value: `${currentStock.dividendYield.toFixed(2)}%` },
                  ].map(item => (
                    <div key={item.label} className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
                      <div className="text-xs text-slate-500 mb-1">{item.label}</div>
                      <div className={`text-base font-semibold ${item.color || 'text-slate-100'}`}>
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-gradient-to-br from-slate-900/80 to-slate-900/40 border border-amber-500/20 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <h3 className="font-semibold">AI 投資分析</h3>
                    </div>
                    <button
                      onClick={() => analyzeStock(selectedStock)}
                      disabled={aiLoading[selectedStock]}
                      className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:cursor-not-allowed text-slate-950 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
                    >
                      {aiLoading[selectedStock] ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          分析中
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          {aiAnalysis[selectedStock] ? '重新分析' : '開始分析'}
                        </>
                      )}
                    </button>
                  </div>

                  {aiLoading[selectedStock] && (
                    <div className="py-8 text-center text-slate-400 text-sm">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-400" />
                      AI 正在分析 {selectedStock}，請稍候...
                    </div>
                  )}

                  {!aiLoading[selectedStock] && aiAnalysis[selectedStock] && (
                    <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {aiAnalysis[selectedStock]}
                    </div>
                  )}

                  {!aiLoading[selectedStock] && !aiAnalysis[selectedStock] && (
                    <p className="text-sm text-slate-500 py-4 text-center">
                      點擊上方按鈕，由 AI 分析師為您解讀 {selectedStock} 的投資重點
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'watchlist' && (
          <div className="space-y-4">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  placeholder="股票代號"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addToWatchlist(searchInput);
                      setSearchInput('');
                    }
                  }}
                  className="flex-1 min-w-[140px] px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-amber-500/50"
                />
                <button
                  onClick={() => { addToWatchlist(searchInput); setSearchInput(''); }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  加入自選
                </button>
              </div>
            </div>

            {Object.keys(categoryLabels).map(catKey => {
              const catInfo = categoryLabels[catKey];
              const stocksInCat = watchlist.filter(w => w.category === catKey);
              return (
                <div key={catKey} className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-xs rounded border ${catInfo.color}`}>
                        {catInfo.label}
                      </span>
                      <span className="text-xs text-slate-500">{stocksInCat.length} 檔</span>
                    </div>
                  </div>

                  {stocksInCat.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-slate-600">
                      此分類尚無股票
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800">
                      {stocksInCat.map(item => {
                        const stock = MOCK_STOCKS[item.symbol];
                        if (!stock) return null;
                        return (
                          <div key={item.symbol} className="px-4 py-3 hover:bg-slate-800/30 transition-colors">
                            <div className="flex items-center justify-between gap-3 flex-wrap">
                              <div
                                className="flex-1 min-w-[180px] cursor-pointer"
                                onClick={() => { setSelectedStock(item.symbol); setActiveTab('dashboard'); }}
                              >
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className="font-semibold">{stock.symbol}</span>
                                  <span className="text-xs text-slate-500">{stock.nameZh}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                  <span className="font-medium">{formatCurrency(stock.price, stock.market)}</span>
                                  <span className={getPriceColor(stock.change)}>
                                    {formatPercent(stock.changePercent)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={item.category}
                                  onChange={(e) => updateCategory(item.symbol, e.target.value)}
                                  className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500/50"
                                >
                                  <option value="long">長期持有</option>
                                  <option value="watching">觀察中</option>
                                  <option value="short">短線</option>
                                </select>
                                <button
                                  onClick={() => removeFromWatchlist(item.symbol)}
                                  className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                <div className="text-xs text-slate-500 mb-1">
                  總資產 {isMixed && <span className="text-amber-400">(混合)</span>}
                </div>
                <div className="text-xl font-bold">{formatCurrency(totalAssets, totalMarket)}</div>
              </div>
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                <div className="text-xs text-slate-500 mb-1">總成本</div>
                <div className="text-xl font-bold">{formatCurrency(totalCost, totalMarket)}</div>
              </div>
              <div className={`border rounded-lg p-4 ${getPriceBg(totalProfit)}`}>
                <div className="text-xs text-slate-500 mb-1">總損益</div>
                <div className={`text-xl font-bold ${getPriceColor(totalProfit)}`}>
                  {totalProfit >= 0 ? '+' : ''}{formatCurrency(totalProfit, totalMarket)}
                </div>
              </div>
              <div className={`border rounded-lg p-4 ${getPriceBg(totalProfit)}`}>
                <div className="text-xs text-slate-500 mb-1">報酬率</div>
                <div className={`text-xl font-bold ${getPriceColor(totalProfit)}`}>
                  {formatPercent(totalProfitPercent)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
                <h3 className="font-semibold mb-3 text-sm">資產配置</h3>
                {pieData.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={85}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {pieData.map((entry, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} stroke="#0f172a" strokeWidth={2} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                          formatter={(value) => formatCurrency(value, totalMarket)}
                        />
                        <Legend
                          verticalAlign="bottom"
                          iconSize={10}
                          wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-sm text-slate-600">
                    尚無持股資料
                  </div>
                )}
              </div>

              <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-sm">持股明細</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-900 text-xs text-slate-500">
                      <tr>
                        <th className="px-3 py-2 text-left">股票</th>
                        <th className="px-3 py-2 text-right">股數</th>
                        <th className="px-3 py-2 text-right">均價</th>
                        <th className="px-3 py-2 text-right">現價</th>
                        <th className="px-3 py-2 text-right">損益</th>
                        <th className="px-3 py-2 text-right">報酬率</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {holdings.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="px-3 py-8 text-center text-slate-600">
                            尚無持股
                          </td>
                        </tr>
                      ) : holdings.map(h => (
                        <tr key={h.symbol} className="hover:bg-slate-800/30">
                          <td className="px-3 py-2.5">
                            <div className="font-medium">{h.symbol}</div>
                            <div className="text-xs text-slate-500">{h.name}</div>
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums">{formatNumber(h.shares)}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums">{formatCurrency(h.avgCost, h.market)}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums">{formatCurrency(h.currentPrice, h.market)}</td>
                          <td className={`px-3 py-2.5 text-right tabular-nums font-medium ${getPriceColor(h.profit)}`}>
                            {h.profit >= 0 ? '+' : ''}{formatCurrency(h.profit, h.market)}
                          </td>
                          <td className={`px-3 py-2.5 text-right tabular-nums font-medium ${getPriceColor(h.profit)}`}>
                            {formatPercent(h.profitPercent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-semibold text-sm">交易紀錄</h3>
                <button
                  onClick={() => setShowAddTransaction(true)}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded text-xs font-semibold transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  新增交易
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-900 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-left">日期</th>
                      <th className="px-3 py-2 text-left">股票</th>
                      <th className="px-3 py-2 text-center">類型</th>
                      <th className="px-3 py-2 text-right">股數</th>
                      <th className="px-3 py-2 text-right">價格</th>
                      <th className="px-3 py-2 text-right">總金額</th>
                      <th className="px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {transactions.slice().reverse().map(tx => {
                      const txStock = MOCK_STOCKS[tx.symbol];
                      const txMarket = txStock ? txStock.market : 'US';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-800/30">
                          <td className="px-3 py-2 text-slate-400 text-xs">{tx.date}</td>
                          <td className="px-3 py-2 font-medium">{tx.symbol}</td>
                          <td className="px-3 py-2 text-center">
                            <span className={`px-2 py-0.5 text-xs rounded ${
                              tx.type === 'buy'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {tx.type === 'buy' ? '買入' : '賣出'}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">{formatNumber(tx.shares)}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(tx.price, txMarket)}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(tx.shares * tx.price, txMarket)}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              onClick={() => deleteTransaction(tx.id)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {showAddTransaction && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">新增交易紀錄</h3>
                <button onClick={() => setShowAddTransaction(false)} className="text-slate-500 hover:text-slate-200">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">股票代號</label>
                  <input
                    type="text"
                    value={newTx.symbol}
                    onChange={(e) => setNewTx({ ...newTx, symbol: e.target.value.toUpperCase() })}
                    placeholder="例如 2330、0050、AAPL"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">交易類型</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setNewTx({ ...newTx, type: 'buy' })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                        newTx.type === 'buy'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      買入
                    </button>
                    <button
                      onClick={() => setNewTx({ ...newTx, type: 'sell' })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                        newTx.type === 'sell'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      賣出
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">股數</label>
                    <input
                      type="number"
                      value={newTx.shares}
                      onChange={(e) => setNewTx({ ...newTx, shares: e.target.value })}
                      placeholder="1000"
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-amber-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">價格</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newTx.price}
                      onChange={(e) => setNewTx({ ...newTx, price: e.target.value })}
                      placeholder="980.00"
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-amber-500/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">日期</label>
                  <input
                    type="date"
                    value={newTx.date}
                    onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <button
                  onClick={addTransaction}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-sm font-semibold transition-colors mt-2"
                >
                  確認新增
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-600">
          <p>本工具僅供個人研究使用，不構成投資建議。投資前請自行評估風險，所有資料皆為模擬。</p>
        </div>
      </div>
    </div>
  );
}
