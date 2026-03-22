import { useAuthStore, useTransactionStore } from '../store';
import { motion } from 'framer-motion';
import { Wallet as WalletIcon, ArrowDownLeft, ArrowUpRight, History, CreditCard, Copy } from 'lucide-react';

export const Wallet = () => {
  const { user } = useAuthStore();
  const { transactions } = useTransactionStore();

  if (!user) return null;

  // Filter for real or mock history based on the user ID
  // For demo, we just show all if it's mock, but realistically:
  const userTx = transactions.filter(t => t.userId === user.id || t.userId === 'usr-mock');

  return (
    <div className="max-w-5xl mx-auto px-4">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Col: Balance & Cards */}
        <div className="w-full md:w-1/3 space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-green-500/20 to-black border border-green-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <WalletIcon className="w-24 h-24" />
            </div>
            <h2 className="text-gray-400 font-medium mb-2">Solde Total Estimé</h2>
            <div className="text-5xl font-extrabold text-white mb-6 tracking-tight">
              {user.balance.toFixed(2)} <span className="text-2xl text-green-500">€</span>
            </div>
            
            <div className="space-y-4 pt-6 border-t border-green-500/20">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Cryptomonnaies</span>
                <span className="font-bold">0.00 €</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Fiat (Euro)</span>
                <span className="font-bold">{user.balance.toFixed(2)} €</span>
              </div>
            </div>
          </motion.div>

          <div className="bg-[#141414] border border-gray-800 rounded-3xl p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gray-400" /> Vos adresses de dépôt
            </h3>
            <div className="space-y-4 text-sm">
              <div className="p-3 bg-black border border-gray-800 rounded-xl flex justify-between items-center">
                <div>
                  <div className="text-gray-400 text-xs mb-1">Dépôt BTC</div>
                  <div className="font-mono text-xs text-white break-all">bc1qyasarpackdemo0000000000000000</div>
                </div>
                <Copy className="w-4 h-4 text-gray-500 hover:text-white cursor-pointer" onClick={() => navigator.clipboard.writeText('bc1qyasarpackdemo0000000000000000')} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Transaction History */}
        <div className="w-full md:w-2/3">
          <div className="bg-[#141414] border border-gray-800 rounded-3xl shadow-2xl overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-gray-800 flex items-center gap-3">
              <History className="w-6 h-6 text-gray-400" />
              <h2 className="text-xl font-bold">Historique des transactions</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2">
              {userTx.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 py-20">
                  <History className="w-16 h-16 mb-4 opacity-20" />
                  <p>Aucune transaction pour le moment.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-800">
                  {userTx.map((tx) => (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={tx.id}
                      className="p-4 hover:bg-black/50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${tx.type === 'crypto_to_paypal' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                          {tx.type === 'crypto_to_paypal' ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownLeft className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="font-bold text-white">
                            {tx.type === 'crypto_to_paypal' ? 'Vente Crypto' : 'Achat Crypto'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(tx.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute:'2-digit' })} • {tx.id}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right flex flex-col items-end">
                        <span className={`font-bold ${tx.type === 'crypto_to_paypal' ? 'text-red-400' : 'text-green-500'}`}>
                          {tx.type === 'crypto_to_paypal' ? '-' : '+'}{tx.amountCrypto} {tx.crypto}
                        </span>
                        <span className="text-sm text-gray-400">
                          {tx.amountFiat.toFixed(2)} €
                        </span>
                        <span className={`text-xs px-2 py-0.5 mt-1 rounded-full ${
                          tx.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                          tx.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                          'bg-red-500/20 text-red-500'
                        }`}>
                          {tx.status === 'completed' ? 'Terminé' : tx.status === 'pending' ? 'En attente' : 'Échoué'}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};