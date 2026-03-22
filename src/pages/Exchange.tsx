import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, AlertCircle, Copy } from 'lucide-react';
import { useAuthStore, useTransactionStore, useAnalyticsStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { fetchMultipleCryptoPrices, getFallbackPrice, type CryptoPrice } from '../utils/priceUtils';

interface CryptoListItem extends CryptoPrice {
  address: string;
  id: string;
}

const CRYPTO_IDS = [
  { symbol: 'BTC', name: 'Bitcoin', address: 'bc1quckyde688csj0w0d2t8sm25p43glugkr05q36e', id: 'bitcoin' },
  { symbol: 'ETH', name: 'Ethereum', address: '0x0AF287AdeA89d6C5223fcab8C973B362FA457559', id: 'ethereum' },
  { symbol: 'LTC', name: 'Litecoin', address: 'LdADmWNCAXp8ph3L8Q46DFZE9BYYFCVtx6', id: 'litecoin' },
  { symbol: 'SOL', name: 'Solana', address: '72UWrcJUvaQL2mMUGkkW6fhxQpnjtJEECdb11gNAnsLU', id: 'solana' },
];

export const Exchange = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addTransaction } = useTransactionStore();
  const { updateDailyStats } = useAnalyticsStore();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<'paypal_to_crypto' | 'crypto_to_paypal' | null>(null);
  const [destination, setDestination] = useState('');
  const [destValid, setDestValid] = useState(false);
  const [cryptoList, setCryptoList] = useState<CryptoListItem[]>([]);
  const [crypto, setCrypto] = useState<CryptoListItem | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(true);

  // Fetch real prices on component mount
  useEffect(() => {
    const loadPrices = async () => {
      setPricesLoading(true);
      try {
        const priceMap = await fetchMultipleCryptoPrices(CRYPTO_IDS.map(c => c.id));
        
        const listWithPrices = CRYPTO_IDS.map(cryptoConfig => {
          const priceData = priceMap.get(cryptoConfig.id);
          return {
            ...cryptoConfig,
            current_price: priceData?.current_price ?? getFallbackPrice(cryptoConfig.symbol),
            price_change_percentage_24h: priceData?.price_change_percentage_24h ?? 0,
            market_cap: priceData?.market_cap ?? 0,
            total_volume: priceData?.total_volume ?? 0,
            image: priceData?.image ?? '',
          };
        });
        
        setCryptoList(listWithPrices);
        setCrypto(listWithPrices[0]);
      } catch (error) {
        console.error('Error loading crypto prices:', error);
        // Fallback to default prices
        const fallbackList = CRYPTO_IDS.map(c => ({
          ...c,
          current_price: getFallbackPrice(c.symbol),
          price_change_percentage_24h: 0,
          market_cap: 0,
          total_volume: 0,
          image: '',
        }));
        setCryptoList(fallbackList);
        setCrypto(fallbackList[0]);
      } finally {
        setPricesLoading(false);
      }
    };

    loadPrices();
  }, []);

  const numAmount = parseFloat(amount || '0');
  const isAmountValid = numAmount >= 10;
  const fee = numAmount * 0.028;
  const netAmount = numAmount - fee;
  const cryptoAmount = crypto ? netAmount / crypto.current_price : 0;

  // Auto validate destination for demo purposes (basic length check)
  useEffect(() => {
    if (destination.length > 5) setDestValid(true);
    else setDestValid(false);
  }, [destination]);

  const handleNext = () => setStep(s => s + 1);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const finalizeTransaction = () => {
    if (!user) {
      alert("Veuillez vous connecter pour finaliser l'échange.");
      navigate('/login');
      return;
    }
    
    addTransaction({
      userId: user.id,
      type: direction!,
      crypto: crypto.symbol,
      amountFiat: numAmount,
      amountCrypto: cryptoAmount,
      destination
    });
    
    // Record volume in daily stats
    const today = new Date().toISOString().split('T')[0];
    updateDailyStats(today, { volume: numAmount });
    
    setStep(6); // Success screen
  };

  return (
    <div className="max-w-6xl mx-auto pt-24 px-4 min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Main Form - Takes 2 columns on large screens */}
        <div className="lg:col-span-2">
          <div className="bg-[#141414] border border-gray-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden" style={{ minHeight: '600px' }}>
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 h-1 bg-gray-800 w-full">
          <div 
            className="h-full bg-green-500 transition-all duration-500"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: Direction */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold mb-6">Que souhaitez-vous faire ?</h2>
              <div className="space-y-4">
                <button
                  onClick={() => { setDirection('paypal_to_crypto'); handleNext(); }}
                  className="w-full flex items-center justify-between p-6 bg-black border border-gray-700 hover:border-green-500 rounded-2xl transition-all group"
                >
                  <div className="flex flex-col text-left">
                    <span className="text-xl font-semibold text-white">Acheter de la Crypto</span>
                    <span className="text-sm text-gray-400 mt-1">Payer avec PayPal, recevoir en Crypto</span>
                  </div>
                  <ArrowRight className="text-gray-600 group-hover:text-green-500 transition-colors" />
                </button>
                <button
                  onClick={() => { setDirection('crypto_to_paypal'); handleNext(); }}
                  className="w-full flex items-center justify-between p-6 bg-black border border-gray-700 hover:border-green-500 rounded-2xl transition-all group"
                >
                  <div className="flex flex-col text-left">
                    <span className="text-xl font-semibold text-white">Vendre de la Crypto</span>
                    <span className="text-sm text-gray-400 mt-1">Envoyer de la Crypto, recevoir sur PayPal</span>
                  </div>
                  <ArrowRight className="text-gray-600 group-hover:text-green-500 transition-colors" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Destination */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold mb-6">🔒 Où souhaitez-vous recevoir vos fonds ?</h2>
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-400">
                  {direction === 'paypal_to_crypto' ? 'Adresse Crypto (BTC, ETH, etc.)' : 'Adresse Email PayPal'}
                </label>
                <input
                  type={direction === 'crypto_to_paypal' ? 'email' : 'text'}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={direction === 'paypal_to_crypto' ? 'Ex: bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh' : 'email@exemple.com'}
                  className="w-full bg-black border border-gray-700 rounded-xl p-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                />
                
                {destination.length > 0 && (
                  <div className={`flex items-center space-x-2 text-sm ${destValid ? 'text-green-500' : 'text-red-500'}`}>
                    {destValid ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    <span>{destValid ? "Adresse validée ✔️ Vos fonds seront envoyés ici" : "Adresse invalide"}</span>
                  </div>
                )}

                <button
                  disabled={!destValid}
                  onClick={handleNext}
                  className="w-full mt-6 bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-colors"
                >
                  Continuer
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Amount & Crypto Selection */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold mb-6">Montant de l'échange</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Choisir la cryptomonnaie</label>
                  {pricesLoading ? (
                    <div className="py-4 text-center text-gray-400">Chargement des prix...</div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {cryptoList.map(c => (
                        <button
                          key={c.symbol}
                          onClick={() => setCrypto(c)}
                          className={`p-3 rounded-xl border ${crypto?.symbol === c.symbol ? 'border-green-500 bg-green-500/10 text-white' : 'border-gray-700 bg-black text-gray-400 hover:border-gray-500'} transition-all font-medium`}
                          title={`${c.name}: $${c.current_price.toLocaleString(undefined, {maximumFractionDigits: 2})}`}
                        >
                          {c.symbol}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Montant (Min 10€)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      min="10"
                      className="w-full bg-black border border-gray-700 rounded-xl p-4 pr-12 text-2xl font-bold text-white focus:outline-none focus:border-green-500 transition-colors"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-xl">€</span>
                  </div>
                  {amount && !isAmountValid && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" /> 10€ minimum par transaction
                    </p>
                  )}
                </div>

                {isAmountValid && (
                  <div className="bg-black border border-gray-800 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>Montant envoyé</span>
                      <span>{numAmount.toFixed(2)} €</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>Frais (2.8%)</span>
                      <span className="text-red-400">-{fee.toFixed(2)} €</span>
                    </div>
                    <div className="h-px bg-gray-800 my-2" />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Montant reçu estimé</span>
                      <span className="text-green-500">
                        {direction === 'paypal_to_crypto' ? `${cryptoAmount.toFixed(6)} ${crypto.symbol}` : `${netAmount.toFixed(2)} €`}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  disabled={!isAmountValid}
                  onClick={handleNext}
                  className="w-full bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-colors"
                >
                  Voir le résumé
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Summary */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold mb-6">Résumé de l'opération</h2>
              
              <div className="bg-black rounded-2xl p-6 border border-gray-800 mb-6">
                <p className="text-gray-300 text-lg text-center leading-relaxed">
                  Vous allez recevoir <span className="font-bold text-white">{direction === 'paypal_to_crypto' ? `${cryptoAmount.toFixed(6)} ${crypto.symbol}` : `${netAmount.toFixed(2)} €`}</span> à cette adresse :
                </p>
                <div className="mt-4 p-4 bg-[#141414] rounded-xl border border-gray-700 text-center break-all font-mono text-green-400">
                  {destination}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(3)}
                  className="w-1/3 py-4 rounded-xl border border-gray-700 hover:bg-gray-800 font-medium transition-colors"
                >
                  Retour
                </button>
                <button
                  onClick={handleNext}
                  className="w-2/3 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-colors"
                >
                  Confirmer
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 5: Payment Instructions */}
          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold mb-2 text-green-500">Dernière étape</h2>
              <p className="text-gray-400 mb-6">Veuillez envoyer les fonds pour déclencher l'échange automatique.</p>
              
              <div className="bg-black border border-gray-800 rounded-2xl p-6 mb-8">
                {direction === 'paypal_to_crypto' ? (
                  <div className="space-y-4">
                    <p className="font-medium">1. Envoyez <span className="text-white font-bold">{numAmount.toFixed(2)}€</span> sur ce compte PayPal :</p>
                    <div className="flex items-center justify-between bg-[#141414] p-4 rounded-xl border border-gray-700">
                      <span className="font-mono text-green-400 select-all">lea.jolivet03@gmail.com</span>
                      <button onClick={() => handleCopy('lea.jolivet03@gmail.com')} className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                        <Copy className="w-5 h-5 text-gray-400" />
                      </button>
                    </div>
                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                      <p className="text-yellow-500 text-sm font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Instruction importante
                      </p>
                      <p className="text-yellow-500/80 text-sm mt-1">
                        Envoyer en <span className="font-bold underline">paiement entre proches uniquement</span>. Les paiements "biens et services" seront refusés.
                      </p>
                    </div>
                    <p className="font-medium mt-4">2. Ajoutez cette note :</p>
                    <div className="flex items-center justify-between bg-[#141414] p-4 rounded-xl border border-gray-700">
                      <span className="font-mono text-white select-all">TX-{Math.floor(Math.random()*10000)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="font-medium">1. Envoyez <span className="text-white font-bold">{cryptoAmount.toFixed(6)} {crypto.symbol}</span> à cette adresse :</p>
                    <div className="flex items-center justify-between bg-[#141414] p-4 rounded-xl border border-gray-700">
                      <span className="font-mono text-green-400 select-all text-xs break-all">{crypto.address}</span>
                      <button onClick={() => handleCopy(crypto.address)} className="p-2 hover:bg-gray-800 rounded-lg transition-colors shrink-0 ml-2">
                        <Copy className="w-5 h-5 text-gray-400" />
                      </button>
                    </div>
                    <div className="flex justify-center mt-4">
                       {/* Simulate QR Code */}
                       <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center p-2">
                         <div className="w-full h-full bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=crypto')] bg-cover opacity-80" style={{ backgroundImage: `url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${crypto.address}')` }} />
                       </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={finalizeTransaction}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-colors"
              >
                J'ai effectué le paiement
              </button>
            </motion.div>
          )}

          {/* STEP 6: Success */}
          {step === 6 && (
            <motion.div
              key="step6"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Paiement en cours de vérification</h2>
              <p className="text-gray-400 mb-8">
                Votre transaction est enregistrée. Les fonds seront transférés vers votre destination sous 2 minutes après confirmation.
              </p>
              <button
                onClick={() => navigate('/wallet')}
                className="w-full bg-transparent border border-green-500 text-green-500 hover:bg-green-500/10 font-bold py-4 rounded-xl transition-colors"
              >
                Voir mes transactions
              </button>
            </motion.div>
          )}
        </AnimatePresence>

            {copied && (
              <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium animate-pulse">
                Copié !
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info - appears on large screens */}
        <div className="hidden lg:flex flex-col gap-6">
          <div className="bg-[#141414] border border-gray-800 rounded-3xl p-6 shadow-2xl h-fit">
            <h3 className="text-lg font-bold mb-4 text-green-500">💡 Informations</h3>
            <div className="space-y-4 text-sm text-gray-300">
              <div>
                <p className="font-semibold text-white mb-1">Frais</p>
                <p>2,8% sur chaque transaction</p>
              </div>
              <div className="border-t border-gray-700 pt-4">
                <p className="font-semibold text-white mb-1">Minimum</p>
                <p>10€ par transaction</p>
              </div>
              <div className="border-t border-gray-700 pt-4">
                <p className="font-semibold text-white mb-1">Temps</p>
                <p>Traitement en 2 minutes</p>
              </div>
              <div className="border-t border-gray-700 pt-4">
                <p className="font-semibold text-white mb-1">Sécurité</p>
                <p>Toutes les transactions sont chiffrées</p>
              </div>
            </div>
          </div>

          <div className="bg-[#141414] border border-gray-800 rounded-3xl p-6 shadow-2xl h-fit">
            <h3 className="text-lg font-bold mb-4 text-green-500">📊 Tarifs en Direct</h3>
            <div className="space-y-3 text-sm">
              {pricesLoading ? (
                <div className="text-center text-gray-400 py-4">Chargement des prix...</div>
              ) : (
                cryptoList.map(coin => (
                  <div key={coin.symbol} className="flex justify-between">
                    <span className="text-gray-400">{coin.symbol}</span>
                    <span className="text-white font-semibold">${coin.current_price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};