import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { trackUserAction } from './utils/webhook';
import { useEffect } from 'react';
import { Ticker } from './components/Ticker';
import { NotificationBubble } from './components/NotificationBubble';
import { Home } from './pages/Home';
import { Exchange } from './pages/Exchange';
import { Market } from './pages/Market';
import { Trade } from './pages/Trade';
import { Wallet } from './pages/Wallet';
import { Staking } from './pages/Staking';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Admin } from './pages/Admin';
import { useAuthStore, useAnalyticsStore } from './store';
import { visitorAPI } from './services/backendApi';

// A simple auth guard wrapper
const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
};

function App() {
  useEffect(() => {
    // Create unique visitor ID if doesn't exist
    const visitorId = localStorage.getItem('visitor_id');
    if (!visitorId) {
      const newId = 'visitor_' + Date.now() + '_' + Math.random().toString(36).substring(7);
      localStorage.setItem('visitor_id', newId);
    }
    
    // Track visits only once per calendar day (using sessionStorage)
    const visitedTodayKey = 'visited_' + new Date().toISOString().split('T')[0];
    if (!sessionStorage.getItem(visitedTodayKey)) {
      // Get visitor ID
      const id = localStorage.getItem('visitor_id');
      
      // Fetch IP and location data
      fetch('https://ipapi.co/json/')
        .then(res => res.json())
        .then((data) => {
          const visitData = {
            ip: data.ip || 'Unknown',
            country: data.country_name || 'Unknown',
            city: data.city || 'Unknown',
            page: window.location.pathname,
            userAgent: navigator.userAgent.substring(0, 100),
            referrer: document.referrer || 'Direct',
            language: navigator.language
          };
          
          // Record visit in local store
          useAnalyticsStore.getState().recordVisit(visitData);
          
          // Also send to backend
          visitorAPI.recordVisit(visitData).catch(err => {
            console.log('Backend visit tracking failed (non-critical):', err);
          });

          // Send to Discord webhook
          trackUserAction('Visite', {
            'Visiteur ID': id,
            'IP': data.ip,
            'Pays': data.country_name,
            'Ville': data.city,
            'Page': window.location.pathname,
            'Source': document.referrer || 'Direct',
            'Langue': navigator.language,
            'Visites totales': useAnalyticsStore.getState().totalVisits
          });
        })
        .catch(() => {
          // Fallback without geolocation data
          const visitData = {
            ip: 'Unknown',
            country: 'Unknown',
            city: 'Unknown',
            page: window.location.pathname,
            userAgent: navigator.userAgent.substring(0, 100),
            referrer: document.referrer || 'Direct',
            language: navigator.language
          };
          
          // Record visit in local store
          useAnalyticsStore.getState().recordVisit(visitData);
          
          // Also send to backend
          visitorAPI.recordVisit(visitData).catch(err => {
            console.log('Backend visit tracking failed (non-critical):', err);
          });

          trackUserAction('Visite', {
            'Visiteur ID': id,
            'Page': window.location.pathname,
            'Source': document.referrer || 'Direct',
            'Langue': navigator.language,
            'Visites totales': useAnalyticsStore.getState().totalVisits
          });
        });
      
      sessionStorage.setItem(visitedTodayKey, 'true');
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0B0B0B] text-white">
        <Ticker />
        <Header />
        <main className="pt-20 pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative min-h-[calc(100vh-80px)]">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/exchange" element={<Exchange />} />
            <Route path="/market" element={<Market />} />
            <Route path="/trade" element={<Trade />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/wallet" element={
              <ProtectedRoute><Wallet /></ProtectedRoute>
            } />
            <Route path="/staking" element={
              <ProtectedRoute><Staking /></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute adminOnly><Admin /></ProtectedRoute>
            } />
          </Routes>
        </main>
        <NotificationBubble />
      </div>
    </BrowserRouter>
  );
}

export default App;
