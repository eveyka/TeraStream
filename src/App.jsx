import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppRoutes from './routes/AppRoutes';

// Main entry point layout component
const MainLayout = () => {
  const location = useLocation();
  
  // Hide Navbar & Footer on Splash Screen
  const isSplash = location.pathname === '/';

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
