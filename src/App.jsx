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
    // Wait until loading finishes
    if (loading) return;

    const adScriptId = 'adsterra-popunder-script';
    const socialScriptId = 'adsterra-socialbar-script';

    const existingAdScript = document.getElementById(adScriptId);
    const existingSocialScript = document.getElementById(socialScriptId);

    // Completely remove old ad scripts
    if (existingAdScript) {
      existingAdScript.remove();
    }
    if (existingSocialScript) {
      existingSocialScript.remove();
    }
  }, [loading]);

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
