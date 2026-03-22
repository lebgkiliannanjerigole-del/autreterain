import { motion } from 'framer-motion';
import { ArrowUpRight, Lock, ShieldCheck, Zap } from 'lucide-react';

export const Staking = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="inline-block p-4 bg-green-500/10 rounded-full mb-6">
          <Zap className="w-12 h-12 text-green-500" />
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
          Faites travailler vos cryptos
        </h1>
        <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
          Bloquez vos actifs de manière sécurisée et générez jusqu'à <span className="text-green-500 font-bold">12% d'intérêts annuels</span>. Paiement hebdomadaire directement dans votre Wallet.
        </p>

        <div className="grid md:grid-cols-3 gap-8 text-left mb-16">
          <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl relative overflow-hidden group hover:border-green-500/50 transition-colors">
            <h3 className="text-2xl font-bold mb-2">USDT / USDC</h3>
            <p className="text-gray-400 mb-6">Stablecoins</p>
            <div className="text-5xl font-extrabold text-white mb-2 tracking-tight flex items-end gap-2">
              12% <span className="text-xl text-green-500 font-bold">APY</span>
            </div>
            <button className="w-full mt-6 bg-black border border-gray-700 hover:border-green-500 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 group-hover:bg-green-500 group-hover:text-black">
              Staker maintenant <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl relative overflow-hidden group hover:border-green-500/50 transition-colors">
            <h3 className="text-2xl font-bold mb-2">Ethereum</h3>
            <p className="text-gray-400 mb-6">ETH 2.0</p>
            <div className="text-5xl font-extrabold text-white mb-2 tracking-tight flex items-end gap-2">
              4.5% <span className="text-xl text-green-500 font-bold">APY</span>
            </div>
            <button className="w-full mt-6 bg-black border border-gray-700 hover:border-green-500 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 group-hover:bg-green-500 group-hover:text-black">
              Staker maintenant <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#141414] border border-gray-800 p-8 rounded-3xl relative overflow-hidden group hover:border-green-500/50 transition-colors">
            <h3 className="text-2xl font-bold mb-2">Solana</h3>
            <p className="text-gray-400 mb-6">SOL</p>
            <div className="text-5xl font-extrabold text-white mb-2 tracking-tight flex items-end gap-2">
              6.8% <span className="text-xl text-green-500 font-bold">APY</span>
            </div>
            <button className="w-full mt-6 bg-black border border-gray-700 hover:border-green-500 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 group-hover:bg-green-500 group-hover:text-black">
              Staker maintenant <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex justify-center gap-8 text-gray-500">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5" /> Sans période de blocage minimum
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Fonds assurés et audités
          </div>
        </div>
      </motion.div>
    </div>
  );
};