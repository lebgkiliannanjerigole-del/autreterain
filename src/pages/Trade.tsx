import { useEffect, useRef } from 'react';

export const Trade = () => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Inject TradingView script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = `
      {
        "autosize": true,
        "symbol": "BINANCE:BTCUSDT",
        "interval": "D",
        "timezone": "Etc/UTC",
        "theme": "dark",
        "style": "1",
        "locale": "fr",
        "enable_publishing": false,
        "backgroundColor": "#0B0B0B",
        "gridColor": "#1f2937",
        "hide_top_toolbar": false,
        "hide_legend": false,
        "save_image": false,
        "container_id": "tradingview_chart",
        "support_host": "https://www.tradingview.com"
      }
    `;
    
    // Check if script already exists to prevent duplicate loading on hot reload
    if (container.current && container.current.childElementCount === 0) {
      container.current.appendChild(script);
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 h-[80vh] flex flex-col">
      <h1 className="text-3xl font-bold mb-6">Trading Avancé</h1>
      <div className="flex-1 w-full bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl relative">
        <div id="tradingview_chart" ref={container} className="w-full h-full" />
      </div>
    </div>
  );
};