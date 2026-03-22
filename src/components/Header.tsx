import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store';
import { ArrowLeftRight, LogOut, LayoutDashboard, Wallet, Menu, X } from 'lucide-react';

export const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuthStore();

  return (
    <header className="sticky top-8 z-40 bg-black/80 backdrop-blur-md border-b border-gray-800 py-4 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 group">
          <motion.div
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
            className="p-2 bg-green-500/10 rounded-xl"
          >
            <ArrowLeftRight className="w-6 h-6 text-green-500" />
          </motion.div>
          <span className="text-xl font-bold tracking-tight">
            yasar<span className="text-green-500">pack</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex space-x-8 text-sm font-medium text-gray-400">
          <Link to="/exchange" className="hover:text-white transition-colors">Exchange</Link>
          <Link to="/market" className="hover:text-white transition-colors">Market</Link>
          <Link to="/trade" className="hover:text-white transition-colors">Trade</Link>
          <Link to="/wallet" className="hover:text-white transition-colors">Wallet</Link>
          <Link to="/staking" className="hover:text-white transition-colors">Staking</Link>
        </nav>

        {/* Auth Buttons */}
        <div className="flex items-center space-x-4 text-sm font-medium">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link to="/admin" className="text-gray-300 hover:text-white flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" /> Admin
                </Link>
              ) : null}
              <Link to="/wallet" className="text-gray-300 hover:text-white flex items-center gap-2">
                <Wallet className="w-4 h-4" /> {user.balance}€
              </Link>
              <button
                onClick={logout}
                className="text-gray-400 hover:text-red-400 transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-300 hover:text-white transition-colors">
                Connexion
              </Link>
              <Link to="/register" className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors shadow-lg shadow-green-500/20">
                Commencer
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden p-2 text-gray-400" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gray-800 bg-black/95 mt-4"
          >
            <nav className="flex flex-col space-y-4 p-4 text-center text-lg">
              <Link to="/exchange" onClick={() => setIsOpen(false)}>Exchange</Link>
              <Link to="/market" onClick={() => setIsOpen(false)}>Market</Link>
              <Link to="/trade" onClick={() => setIsOpen(false)}>Trade</Link>
              <Link to="/wallet" onClick={() => setIsOpen(false)}>Wallet</Link>
              <Link to="/staking" onClick={() => setIsOpen(false)}>Staking</Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};