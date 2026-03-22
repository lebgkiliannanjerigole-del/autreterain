import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store';
import { ArrowRight, Lock, User, Mail, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuthStore();
  const navigate = useNavigate();

  // Handle Referral from URL #userID
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      console.log('Referrer ID:', hash.substring(1));
      // In a real app we'd save this to local storage or attach to registration payload
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (register(username, email, password)) {
      navigate('/wallet');
    } else {
      setError('Ce nom d\'utilisateur est déjà pris.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#141414] border border-gray-800 rounded-3xl p-8 shadow-2xl"
      >
        <h2 className="text-3xl font-bold mb-2 text-center">Rejoindre yasarpack</h2>
        <p className="text-gray-400 text-center mb-8">Créer un compte en 30 secondes</p>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Nom d'utilisateur</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                placeholder="yasarpack"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Adresse Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                placeholder="contact@exemple.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 text-sm text-gray-400 mt-4">
            <ShieldCheck className="w-5 h-5 text-green-500 shrink-0" />
            <p>En créant un compte, vous acceptez les Conditions d'utilisation et la Politique de confidentialité.</p>
          </div>

          <button
            type="submit"
            className="w-full flex justify-center items-center space-x-2 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-colors mt-8"
          >
            <span>Créer mon compte</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <p className="text-gray-500 text-center mt-6">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-green-500 hover:underline">
            Se connecter
          </Link>
        </p>
      </motion.div>
    </div>
  );
};