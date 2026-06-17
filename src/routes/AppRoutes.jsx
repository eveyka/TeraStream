import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isViralSubdomain, getMainDomainUrl, getViralSubdomainUrl } from '../config/subdomain';

// Import Pages
import Splash from '../pages/Splash';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Home from '../pages/Home';
import Player from '../pages/Player';
import Downloads from '../pages/Downloads';
import Search from '../pages/Search';
import Favorites from '../pages/Favorites';
import Playlists from '../pages/Playlists';
import History from '../pages/History';
import Profile from '../pages/Profile';
import Settings from '../pages/Settings';
import Support from '../pages/Support';
import ViralVideos from '../pages/ViralVideos';
import AdminDashboard from '../pages/AdminDashboard';
import AdminUsers from '../pages/AdminUsers';
import AdminDevelopers from '../pages/AdminDevelopers';
import DeveloperDashboard from '../pages/DeveloperDashboard';
import BuyPremium from '../pages/BuyPremium';

// Route guard for normal registered users
const UserRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  
  if (loading) return null;
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Route guard for administrators
const AdminRoute = ({ children }) => {
  const { isLoggedIn, isAdmin, loading } = useAuth();

  if (loading) return null;
  if (!isLoggedIn || !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
};

// Component to handle redirection to the main domain
const MainDomainRedirect = () => {
  const location = useLocation();
  useEffect(() => {
    window.location.href = getMainDomainUrl().split('?')[0] + location.pathname + location.search;
  }, [location]);
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <div className="w-8 h-8 border-3 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      <span className="text-xs text-brand-muted font-bold">Redirecting to TeraStream Main Site...</span>
    </div>
  );
};

// Component to handle redirection to the viral subdomain
const ViralSubdomainRedirect = () => {
  useEffect(() => {
    window.location.href = getViralSubdomainUrl();
  }, []);
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <div className="w-8 h-8 border-3 border-pink-500/20 border-t-pink-500 rounded-full animate-spin"></div>
      <span className="text-xs text-brand-muted font-bold">Redirecting to TeraViral Hub...</span>
    </div>
  );
};

const AppRoutes = () => {
  const isViral = isViralSubdomain();

  if (isViral) {
    // Subdomain Mode routes (TeraViral website)
    return (
      <Routes>
        {/* Home of viral subdomain is the ViralVideos page directly */}
        <Route path="/" element={<ViralVideos />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/viral-videos" element={<Navigate to="/" replace />} />
        
        {/* Support, Player, Auth, Profile/Settings on Subdomain */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/player" element={<Player />} />
        <Route path="/video/:id" element={<Player />} />
        <Route path="/support" element={<Support />} />
        <Route path="/favorites" element={<UserRoute><Favorites /></UserRoute>} />
        <Route path="/profile" element={<UserRoute><Profile /></UserRoute>} />
        <Route path="/settings" element={<UserRoute><Settings /></UserRoute>} />

        {/* Redirect premium, downloads, developer, and admin pages to the main domain */}
        <Route path="/buy-premium" element={<MainDomainRedirect />} />
        <Route path="/downloads" element={<MainDomainRedirect />} />
        <Route path="/playlists" element={<MainDomainRedirect />} />
        <Route path="/history" element={<MainDomainRedirect />} />
        <Route path="/developer" element={<MainDomainRedirect />} />
        <Route path="/admin" element={<MainDomainRedirect />} />
        <Route path="/admin/users" element={<MainDomainRedirect />} />
        <Route path="/admin/developers" element={<MainDomainRedirect />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Main Domain Mode routes (TeraStream website)
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Splash />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/player" element={<Player />} />
      <Route path="/video/:id" element={<Player />} />
      
      {/* Protected Dashboards (Guests can view Home/Search, others require Login) */}
      <Route path="/home" element={<Home />} />
      <Route path="/search" element={<Search />} />
      <Route path="/support" element={<Support />} />

      {/* Redirect viral videos tab on main domain to subdomain */}
      <Route path="/viral-videos" element={<ViralSubdomainRedirect />} />

      {/* Fully Protected Registered User Routes */}
      <Route path="/downloads" element={<UserRoute><Downloads /></UserRoute>} />
      <Route path="/favorites" element={<UserRoute><Favorites /></UserRoute>} />
      <Route path="/playlists" element={<UserRoute><Playlists /></UserRoute>} />
      <Route path="/history" element={<UserRoute><History /></UserRoute>} />
      <Route path="/profile" element={<UserRoute><Profile /></UserRoute>} />
      <Route path="/settings" element={<UserRoute><Settings /></UserRoute>} />
      <Route path="/buy-premium" element={<UserRoute><BuyPremium /></UserRoute>} />

      {/* Developer Portal - Logged in users only */}
      <Route path="/developer" element={<UserRoute><DeveloperDashboard /></UserRoute>} />

      {/* Admin Panel Secured Routes */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
      <Route path="/admin/developers" element={<AdminRoute><AdminDevelopers /></AdminRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
