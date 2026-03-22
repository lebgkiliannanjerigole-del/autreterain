import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_NOTIFS = [
  "Un utilisateur anonyme a acheté 0.02 BTC il y a 2 min",
  "Nouvelle transaction PayPal → ETH confirmée",
  "Un utilisateur s'est inscrit avec succès",
  "Retrait de 1500€ vers PayPal effectué"
];

export const NotificationBubble = () => {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const showRandomNotif = () => {
      const msg = MOCK_NOTIFS[Math.floor(Math.random() * MOCK_NOTIFS.length)];
      setCurrent(msg);
      setTimeout(() => setCurrent(null), 5000);
    };

    const intervalId = setInterval(showRandomNotif, 15000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: -20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-6 left-6 bg-[#141414] border border-gray-800 p-4 rounded-xl shadow-2xl z-50 flex items-center space-x-3 max-w-sm"
        >
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <p className="text-sm text-gray-300 font-medium">{current}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};