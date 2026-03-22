import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, DollarSign, Activity, Eye } from 'lucide-react';

export const Home = () => {
  const [liveVisitors, setLiveVisitors] = useState(67);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveVisitors(prev => {
        const change = Math.floor(Math.random() * 5) - 2;
        let next = prev + change;
        if (next < 45) next = 45;
        if (next > 100) next = 100;
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl"
      >
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
          Achetez et vendez des cryptos{' '}
          <span className="text-green-500 relative">
            instantanément
            <span className="absolute bottom-1 left-0 w-full h-3 bg-green-500/20 -z-10" />
          </span>{' '}
          avec PayPal
        </h1>
        
        <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          Échangez vos cryptomonnaies vers PayPal et vice versa en moins de 2 minutes. Frais faibles, expérience rapide et fluide.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-4 bg-green-500 hover:bg-green-600 text-white text-lg font-semibold rounded-xl transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] transform hover:-translate-y-1"
          >
            Commencer maintenant
          </Link>
          <Link
            to="/market"
            className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-gray-700 hover:border-gray-500 text-white text-lg font-semibold rounded-xl transition-all"
          >
            Voir les prix
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto pt-12 border-t border-gray-800">
          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mb-4 text-green-500">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-3xl font-bold mb-1">4500+</h3>
            <p className="text-gray-500 text-sm font-medium">Utilisateurs inscrits</p>
          </div>
          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mb-4 text-green-500">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-3xl font-bold mb-1">25 000$</h3>
            <p className="text-gray-500 text-sm font-medium">Volume échangé</p>
          </div>
          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mb-4 text-green-500">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-3xl font-bold mb-1">3200+</h3>
            <p className="text-gray-500 text-sm font-medium">Transactions</p>
          </div>
          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mb-4 text-green-500 relative">
              <Eye className="w-6 h-6" />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping" />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full" />
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{liveVisitors}</h3>
            <p className="text-gray-500 text-sm font-medium">Visiteurs en direct</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};