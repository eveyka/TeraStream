import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AppRoutes from './routes/AppRoutes';

// Main entry point layout component
const MainLayout = () => {
  const location = useLocation();
  const { user, loading, settings } = useAuth();
  
  // Hide Navbar & Footer on Splash Screen
  const isSplash = location.pathname === '/';

  useEffect(() => {
    const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                          (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                          window.location.search.includes('domain=viral');
    
    const updateFavicon = (href) => {
      ['favicon-png', 'favicon-svg', 'favicon-ico', 'apple-icon'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.setAttribute('href', href);
        }
      });
    };

    if (isViralDomain) {
      updateFavicon('/favicon-viral.svg');
    } else {
      updateFavicon('/favicon.svg');
    }
  }, [location.pathname]);

  useEffect(() => {
    // Wait until loading finishes
    if (loading) return;

    const isPremiumOrAdmin = user && (user.role === 'premium' || user.role === 'admin');
    
    const adScriptId = 'adsterra-popunder-script';
    const socialScriptId = 'adsterra-socialbar-script';

    const existingAdScript = document.getElementById(adScriptId);
    const existingSocialScript = document.getElementById(socialScriptId);

    // Dynamic ads percentage check
    // Premium/Admin gets 0% ads. For others, check random probability.
    const showAds = !isPremiumOrAdmin && settings?.adsPercentage !== 0 && (Math.random() * 100 < (settings?.adsPercentage ?? 100));

    if (!showAds) {
      if (existingAdScript) {
        existingAdScript.remove();
        console.log('[Ads] Ads disabled. Popunder script removed.');
      }
      if (existingSocialScript) {
        existingSocialScript.remove();
        console.log('[Ads] Ads disabled. Social Bar script removed.');
      }
      return;
    }

    if (!existingAdScript) {
      console.log('[Ads] Free user active. Injecting popunder script.');
      const script = document.createElement('script');
      script.id = adScriptId;
      script.src = 'https://pl29750223.effectivecpmnetwork.com/b4/a1/91/b4a191f60fa5f6c46aacd1aac35b1d60.js';
      script.async = true;
      document.head.appendChild(script);
    }

    if (!existingSocialScript) {
      console.log('[Ads] Free user active. Injecting Social Bar script.');
      const script = document.createElement('script');
      script.id = socialScriptId;
      script.src = 'https://pl29750248.effectivecpmnetwork.com/0d/fe/6f/0dfe6f075852be716dccda8482b2657a.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, [user, loading, settings]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text font-sans">
      {!isSplash && <Navbar />}
      
      <main className="flex-1 w-full mx-auto pb-24 lg:pb-0">
        <AppRoutes />
      </main>

      {!isSplash && <Footer />}
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <MainLayout />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
