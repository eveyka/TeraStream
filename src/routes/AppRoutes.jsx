import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
import TermsOfService from '../pages/TermsOfService';
import PrivacyPolicy from '../pages/PrivacyPolicy';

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

const AppRoutes = () => {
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
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/viral-videos" element={<UserRoute><ViralVideos /></UserRoute>} />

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
