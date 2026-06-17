import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppRoutes from './routes/AppRoutes';
import ViralNavbar from './components/ViralNavbar';
import ViralFooter from './components/ViralFooter';
import SubdomainSimulator from './components/SubdomainSimulator';
import { isViralSubdomain } from './config/subdomain';

// Main entry point layout component
const MainLayout = () => {
  const location = useLocation();
  const { user, loading } = useAuth();
  const isViral = isViralSubdomain();
  
  // Hide Navbar & Footer on Splash Screen (only when on main domain - on viral subdomain there is no splash screen)
  const isSplash = !isViral && location.pathname === '/';

  useEffect(() => {
    // Wait until loading finishes
    if (loading) return;

    const isPremiumOrAdmin = user && (user.role === 'premium' || user.role === 'admin');
    
    const adScriptId = 'adsterra-popunder-script';
    const socialScriptId = 'adsterra-socialbar-script';

    const existingAdScript = document.getElementById(adScriptId);
    const existingSocialScript = document.getElementById(socialScriptId);

    if (isPremiumOrAdmin) {
      if (existingAdScript) {
        existingAdScript.remove();
        console.log('[Ads] Premium user active. Popunder script removed.');
      }
      if (existingSocialScript) {
        existingSocialScript.remove();
        console.log('[Ads] Premium user active. Social Bar script removed.');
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
  }, [user, loading]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text font-sans">
      {!isSplash && (isViral ? <ViralNavbar /> : <Navbar />)}
      
      <main className="flex-1 w-full mx-auto pb-16 lg:pb-0">
        <AppRoutes />
      </main>

      {!isSplash && (isViral ? <ViralFooter /> : <Footer />)}
      <SubdomainSimulator />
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
