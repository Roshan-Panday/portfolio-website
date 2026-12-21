import React, { useRef, useEffect, useState, useCallback } from 'react';
import { TrendingUp, TrendingDown, Play, Pause, RefreshCw, BarChart2, Clock } from 'lucide-react';

function generateInitialOHLC(count = 50, startPrice = 45000, intervalMs = 5000) {
  const bars = [];
  let price = startPrice;
  const now = Date.now();

  for (let i = count; i >= 0; i--) {
    const time = now - i * intervalMs;
    const change = (Math.random() - 0.49) * (startPrice * 0.003);
    const open = price;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * (startPrice * 0.0015);
    const low = Math.min(open, close) - Math.random() * (startPrice * 0.0015);
    bars.push({ time, open, high, low, close });
    price = close;
  }
  return bars;
}

export default function FinancialCandlestickChart({ className = '' }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [ticker, setTicker] = useState('BTC/USD');
  const [timeframe, setTimeframe] = useState('5s'); // '1s', '5s', '1m'
  const [isLive, setIsLive] = useState(true);
  const [bars, setBars] = useState(() => generateInitialOHLC(50, 45000, 5000));
  const [hoveredBar, setHoveredBar] = useState(null);
  const [crosshairPos, setCrosshairPos] = useState(null);
  const [containerWidth, setContainerWidth] = useState(800);

  // Reset or regenerate data when ticker or timeframe changes
  const handleResetData = useCallback((overrideTicker = ticker, overrideTimeframe = timeframe) => {
    const startPrice = overrideTicker === 'BTC/USD' ? 45000 : overrideTicker === 'ETH/USD' ? 2800 : 120;
    const intervalMs = overrideTimeframe === '1s' ? 1000 : overrideTimeframe === '5s' ? 5000 : 60000;
    setBars(generateInitialOHLC(50, startPrice, intervalMs));
  }, [ticker, timeframe]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0]?.contentRect?.width || 800);
      if (w > 0) setContainerWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Live High-Frequency Price Tick Loop
  useEffect(() => {
    if (!isLive) return;

    const intervalMs = timeframe === '1s' ? 1000 : timeframe === '5s' ? 2000 : 4000;

    const timer = setInterval(() => {
      setBars(prev => {
        if (!prev || prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const volatility = last.close * 0.0015;
        const change = (Math.random() - 0.485) * volatility;
        const newClose = Math.max(1, last.close + change);
        const newHigh = Math.max(last.high, newClose);
        const newLow = Math.min(last.low, newClose);

        const updatedLast = { ...last, close: newClose, high: newHigh, low: newLow };

        // Every few ticks, push a new candle bar
        if (Math.random() > 0.7) {
          const newBar = {
            time: Date.now(),
            open: newClose,
            high: newClose + Math.random() * volatility * 0.5,
            low: newClose - Math.random() * volatility * 0.5,
            close: newClose,
          };
          return [...prev.slice(1), updatedLast, newBar];
        }

        return [...prev.slice(0, prev.length - 1), updatedLast];
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isLive, timeframe]);

  // Calculate Technical Indicators: MA20, MA50, RSI 14
  const computeIndicators = useCallback((barsData) => {
    const ma20 = [];
    const ma50 = [];
    const rsi = [];

    for (let i = 0; i < barsData.length; i++) {
      // MA20
      if (i >= 19) {
        const sum = barsData.slice(i - 19, i + 1).reduce((acc, b) => acc + b.close, 0);
        ma20.push({ i, val: sum / 20 });
      }
      // MA50
      if (i >= 49) {
        const sum = barsData.slice(i - 49, i + 1).reduce((acc, b) => acc + b.close, 0);
        ma50.push({ i, val: sum / 50 });
      }
      // RSI 14
      if (i >= 14) {
        let gains = 0;
        let losses = 0;
        for (let j = i - 13; j <= i; j++) {
          const diff = barsData[j].close - barsData[j - 1].close;
          if (diff >= 0) gains += diff;
          else losses += Math.abs(diff);
        }
        const avgGain = gains / 14;
        const avgLoss = losses / 14 || 0.001;
        const rs = avgGain / avgLoss;
        const rsiVal = 100 - 100 / (1 + rs);
        rsi.push({ i, val: rsiVal });
      }
    }
    return { ma20, ma50, rsi };
  }, []);

  // Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    const rect = container.getBoundingClientRect();
    const w = (canvas.width = rect.width || 800);
    const h = (canvas.height = Math.max(450, rect.height || 450));

    // Dark Background
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, w, h);

    const chartHeight = h * 0.7; // Top 70% for Candlesticks & MAs
    const rsiHeight = h * 0.25;  // Bottom 25% for RSI Sub-chart

    const lows = bars.map(b => b.low);
    const highs = bars.map(b => b.high);
    const minPrice = Math.min(...lows) * 0.998;
    const maxPrice = Math.max(...highs) * 1.002;
    const priceRange = maxPrice - minPrice || 1;

    const rightMargin = 65;
    const availableW = w - rightMargin;
    const barWidth = availableW / bars.length;

    const priceToY = (p) => chartHeight - ((p - minPrice) / priceRange) * (chartHeight - 40) - 20;

    // Grid lines & Price Y-Axis Labels
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    const numYGrid = 5;
    for (let g = 0; g <= numYGrid; g++) {
      const p = minPrice + (priceRange / numYGrid) * g;
      const y = priceToY(p);

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(availableW, y);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '10px Inter, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`$${p.toFixed(ticker === 'NVDA' ? 2 : 0)}`, availableW + 8, y + 3);
    }

    // Render Candlestick Bars
    bars.forEach((b, i) => {
      const x = i * barWidth + barWidth / 2;
      const isBull = b.close >= b.open;
      const color = isBull ? '#10B981' : '#EF4444';

      // Wick
      ctx.beginPath();
      ctx.moveTo(x, priceToY(b.high));
      ctx.lineTo(x, priceToY(b.low));
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Body
      const openY = priceToY(b.open);
      const closeY = priceToY(b.close);
      const topY = Math.min(openY, closeY);
      const bodyH = Math.max(Math.abs(openY - closeY), 2);

      ctx.fillStyle = color;
      ctx.fillRect(x - Math.max(1, barWidth * 0.35), topY, Math.max(2, barWidth * 0.7), bodyH);
    });

    // Render Moving Averages
    const { ma20, ma50, rsi } = computeIndicators(bars);

    // MA20 (Cyan Line)
    if (ma20.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ma20.forEach(({ i, val }, idx) => {
        const x = i * barWidth + barWidth / 2;
        const y = priceToY(val);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // MA50 (Orange Line)
    if (ma50.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 1.5;
      ma50.forEach(({ i, val }, idx) => {
        const x = i * barWidth + barWidth / 2;
        const y = priceToY(val);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // RSI Sub-Chart Background & Lines
    const rsiTop = h - rsiHeight;
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, rsiTop, availableW, rsiHeight);

    // RSI Bounds 70 & 30
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([4, 4]);

    const y70 = rsiTop + rsiHeight * 0.3;
    const y30 = rsiTop + rsiHeight * 0.7;

    ctx.beginPath();
    ctx.moveTo(0, y70);
    ctx.lineTo(availableW, y70);
    ctx.moveTo(0, y30);
    ctx.lineTo(availableW, y30);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#64748B';
    ctx.font = '9px Inter, monospace';
    ctx.fillText('70', availableW + 8, y70 + 3);
    ctx.fillText('30', availableW + 8, y30 + 3);

    // RSI Line
    if (rsi.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 1.5;
      rsi.forEach(({ i, val }, idx) => {
        const x = i * barWidth + barWidth / 2;
        const y = rsiTop + rsiHeight - (val / 100) * rsiHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Crosshair Lines
    if (crosshairPos) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(crosshairPos.x, 0);
      ctx.lineTo(crosshairPos.x, h);
      ctx.moveTo(0, crosshairPos.y);
      ctx.lineTo(availableW, crosshairPos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [bars, crosshairPos, computeIndicators, ticker, containerWidth]);

  // Scaled Pointer Move Handler
  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || bars.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setCrosshairPos({ x, y });

    const availableW = canvas.width - 65;
    const barWidth = availableW / bars.length;
    const idx = Math.floor(x / barWidth);

    if (idx >= 0 && idx < bars.length) {
      setHoveredBar(bars[idx]);
    }
  };

  const currentPrice = bars[bars.length - 1]?.close || 45000;
  const prevPrice = bars[bars.length - 2]?.close || currentPrice;
  const priceChange = currentPrice - prevPrice;
  const isPositive = priceChange >= 0;

  return (
    <div className={`flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl ${className}`}>
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-3">
          {/* Ticker Selector */}
          <div className="flex bg-slate-800 rounded-lg p-1 text-xs">
            {['BTC/USD', 'ETH/USD', 'NVDA'].map(t => (
              <button
                key={t}
                onClick={() => { setTicker(t); handleResetData(t, timeframe); }}
                className={`min-h-[36px] px-2.5 py-1 rounded-md transition cursor-pointer ${ticker === t ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Current Ticker Badge */}
          <div className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-md ${isPositive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span className="font-mono">${currentPrice.toFixed(2)}</span>
            <span className="text-[10px]">({isPositive ? '+' : ''}{priceChange.toFixed(2)})</span>
          </div>
        </div>

        {/* Timeframe & Feed Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800 rounded-lg p-1 text-xs">
            {['1s', '5s', '1m'].map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-md transition ${timeframe === tf ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsLive(!isLive)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
            title={isLive ? 'Pause Feed' : 'Resume Live Feed'}
          >
            {isLive ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={() => handleResetData()}
            className="min-w-[40px] min-h-[40px] p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition flex items-center justify-center cursor-pointer"
            title="Reset Chart Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Canvas Chart Viewport */}
      <div ref={containerRef} className="relative w-full h-[450px]">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => { setCrosshairPos(null); setHoveredBar(null); }}
          className="w-full h-full block"
        />

        {/* Hover Inspect Tooltip Card */}
        {hoveredBar && (
          <div className="absolute top-3 left-3 bg-slate-950/95 border border-slate-800 p-3 rounded-lg text-xs text-slate-300 backdrop-blur shadow-2xl space-y-1 z-10">
            <div className="text-slate-400 font-mono flex items-center gap-1 text-[11px]">
              <Clock className="w-3 h-3 text-cyan-400" />
              {new Date(hoveredBar.time).toLocaleTimeString()}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono">
              <span>Open: <strong className="text-slate-100">${hoveredBar.open.toFixed(2)}</strong></span>
              <span>High: <strong className="text-emerald-400">${hoveredBar.high.toFixed(2)}</strong></span>
              <span>Low: <strong className="text-red-400">${hoveredBar.low.toFixed(2)}</strong></span>
              <span>Close: <strong className="text-slate-100">${hoveredBar.close.toFixed(2)}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Technical Indicators Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-sky-400 rounded-full" />
            <span>MA20</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-orange-400 rounded-full" />
            <span>MA50</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-purple-500 rounded-full" />
            <span>RSI (14)</span>
          </div>
        </div>
        <div className="text-slate-500 text-[11px] font-mono">High-Frequency Stochastic Feed • Geometric Brownian Simulation</div>
      </div>
    </div>
  );
}
