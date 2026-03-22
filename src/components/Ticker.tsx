import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

interface CoinData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
}

const defaultCoins: CoinData[] = [
  { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', current_price: 43500, price_change_percentage_24h: 2.5 },
  { id: 'ethereum', symbol: 'eth', name: 'Ethereum', current_price: 2300, price_change_percentage_24h: -1.2 },
  { id: 'solana', symbol: 'sol', name: 'Solana', current_price: 110, price_change_percentage_24h: 5.6 },
  { id: 'binancecoin', symbol: 'bnb', name: 'BNB', current_price: 600, price_change_percentage_24h: 0.5 },
  { id: 'ripple', symbol: 'xrp', name: 'XRP', current_price: 1.8, price_change_percentage_24h: -0.8 },
];

export const Ticker = () => {
  const [coins, setCoins] = useState<CoinData[]>(defaultCoins);

  useEffect(() => {
    const fetchCoins = async () => {
      try {
        const res = await axios.get<CoinData[]>('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false', {
          timeout: 10000,
        });
        setCoins(res.data);
      } catch (err) {
        console.error('Coingecko API failed, using fallback prices', err);
        // Keep using defaultCoins on error
      }
    };
    fetchCoins();
    const interval = setInterval(fetchCoins, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  // Create an infinite, seamless scrolling effect by looping the content multiple times
  const loopedCoins = Array(10).fill(coins).flat();
  const itemWidth = 250; // Approximate width per coin item
  const totalWidth = loopedCoins.length * itemWidth;
  
  return (
    <div className="w-full bg-gradient-to-r from-black via-gray-900/50 to-black border-b border-gray-800/50 overflow-hidden z-50 fixed top-0 h-8 flex items-center shadow-sm">
      <motion.div
        className="flex whitespace-nowrap gap-6 px-4"
        animate={{ x: [0, -totalWidth / 2] }}
        transition={{ repeat: Infinity, ease: 'linear', duration: totalWidth / 120, repeatType: 'loop' }}
      >
        {loopedCoins.map((coin, i) => (
          <div key={`${coin.id}-${i}`} className="inline-flex items-center gap-2 flex-nowrap">
            <span className="text-gray-500 uppercase font-medium text-xs">{coin.symbol}</span>
            <span className="text-gray-100 font-semibold text-xs">${coin.current_price.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
            <span className={`text-xs font-semibold flex items-center gap-0.5 ${coin.price_change_percentage_24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {coin.price_change_percentage_24h >= 0 ? '▲' : '▼'}{Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
            </span>
            {i < loopedCoins.length - 1 && <div className="w-px h-3 bg-gray-700/40 mx-1" />}
          </div>
        ))}
      </motion.div>
    </div>
  );
};