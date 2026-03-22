import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
};

export const Market = () => {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoins = async () => {
      try {
        const res = await axios.get(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false'
        );
        setCoins(res.data);
      } catch (err) {
        console.error('Coingecko API failed', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoins();
  }, []);

  if (loading) return <div className="text-center py-20 text-gray-400">Chargement du marché...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4">
      <h1 className="text-4xl font-bold mb-8">Marché des cryptomonnaies</h1>
      <div className="bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black text-gray-400 text-sm uppercase">
                <th className="p-6 font-medium">Actif</th>
                <th className="p-6 font-medium">Prix</th>
                <th className="p-6 font-medium">Changement 24h</th>
                <th className="p-6 font-medium hidden md:table-cell">Capitalisation</th>
                <th className="p-6 font-medium hidden lg:table-cell">Volume 24h</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((coin, index) => (
                <motion.tr
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  key={coin.id}
                  className="border-t border-gray-800 hover:bg-black transition-colors"
                >
                  <td className="p-6 flex items-center gap-4">
                    <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" />
                    <div>
                      <div className="font-bold text-white">{coin.name}</div>
                      <div className="text-sm text-gray-500 uppercase">{coin.symbol}</div>
                    </div>
                  </td>
                  <td className="p-6 font-medium">
                    ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </td>
                  <td className={`p-6 font-medium ${coin.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
                  </td>
                  <td className="p-6 text-gray-400 hidden md:table-cell">${coin.market_cap.toLocaleString()}</td>
                  <td className="p-6 text-gray-400 hidden lg:table-cell">${coin.total_volume.toLocaleString()}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};