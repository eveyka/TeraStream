import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppRoutes from './routes/AppRoutes';

// Main entry point layout component
const MainLayout = () => {
  const location = useLocation();
  const { user, loading } = useAuth();
  
  // Hide Navbar & Footer on Splash Screen
  const isSplash = location.pathname === '/';

  useEffect(() => {
    // Wait until loading finishes
    if (loading) return;

    const isPremiumOrAdmin = user && (user.role === 'premium' || user.role === 'admin');
    const adScriptId = 'adsterra-popunder-script';
    const existingScript = document.getElementById(adScriptId);

    if (isPremiumOrAdmin) {
      if (existingScript) {
        existingScript.remove();
        console.log('[Ads] Premium user active. Popunder script removed.');
      }
      return;
    }

    if (!existingScript) {
      console.log('[Ads] Free user active. Injecting popunder script.');
      const script = document.createElement('script');
      script.id = adScriptId;
      script.src = 'https://pl29750223.effectivecpmnetwork.com/b4/a1/91/b4a191f60fa5f6c46aacd1aac35b1d60.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, [user, loading]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text font-sans">
      {!isSplash && <Navbar />}
      
      <main className="flex-1 w-full mx-auto">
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
          <MainLayout />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
