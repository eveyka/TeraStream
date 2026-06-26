import React from 'react';
import { Routes, Route, Navigate, useSearchParams, useParams } from 'react-router-dom';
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
import Bridge from '../pages/Bridge';

// Full-screen branded loader shown while auth state is being verified
// Replaces the black screen that appeared during loading
const AuthLoader = () => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 9999,
    background: 'var(--brand-bg, #080a10)',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '1.5rem'
  }}>
    {/* Glow blobs */}
    <div style={{
      position: 'absolute', top: '25%', left: '25%',
      width: '18rem', height: '18rem', borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)',
      filter: 'blur(40px)', pointerEvents: 'none'
    }} />
    <div style={{
      position: 'absolute', bottom: '25%', right: '25%',
      width: '18rem', height: '18rem', borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)',
      filter: 'blur(40px)', pointerEvents: 'none'
    }} />

    {/* Spinner rings */}
    <div style={{ position: 'relative', width: 72, height: 72 }}>
      {[
        { size: 72, color: '#06b6d4', dur: '1.2s', dir: 'normal' },
        { size: 54, color: '#3b82f6', dur: '0.9s', dir: 'reverse' },
        { size: 38, color: '#8b5cf6', dur: '0.6s', dir: 'normal' },
      ].map(({ size, color, dur, dir }, i) => (
        <div key={i} style={{
          position: 'absolute',
          top: '50%', left: '50%',
          width: size, height: size,
          marginTop: -size / 2, marginLeft: -size / 2,
          border: '3px solid transparent',
          borderTopColor: color,
          borderRadius: '50%',
          animation: `ts-spin ${dur} linear ${dir} infinite`,
        }} />
      ))}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        width: 14, height: 14,
        marginTop: -7, marginLeft: -7,
        borderRadius: '50%',
        background: 'var(--brand-bg, #080a10)',
        boxShadow: '0 0 10px rgba(59,130,246,0.5)'
      }} />
    </div>

    {/* Brand name */}
    <p style={{
      margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: '0.12em',
      textTransform: 'uppercase',
      background: 'linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      backgroundClip: 'text'
    }}>TeraStream</p>

    <style>{`
      @keyframes ts-spin {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

// Route guard for normal registered users
const UserRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  
  if (loading) return <AuthLoader />;
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Route guard for administrators
const AdminRoute = ({ children }) => {
  const { isLoggedIn, isAdmin, loading } = useAuth();

  if (loading) return <AuthLoader />;
  if (!isLoggedIn || !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
};

// Home Dispatcher to decide between viral feed and player
const HomeDispatcher = () => {
  const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                        window.location.hostname.includes('teraviralhub') || 
                        (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                        window.location.search.includes('domain=viral');
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get('id');

  React.useEffect(() => {
    if (isViralDomain && videoId) {
      const mainSiteUrl = import.meta.env.VITE_MAIN_SITE_URL || 'https://www.terastream.xyz';
      window.location.replace(`${mainSiteUrl}/home?id=${videoId}&autoplay=true`);
    }
  }, [videoId, isViralDomain]);

  if (isViralDomain && videoId) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh',
        background: '#080a10', color: '#fff', fontFamily: 'sans-serif', fontSize: '14px'
      }}>
        Redirecting to TeraStream Player...
      </div>
    );
  }

  if (isViralDomain) {
    return <ViralVideos />;
  }
  return <Home />;
};

const ExternalPlayerRedirect = () => {
  const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                        window.location.hostname.includes('teraviralhub') || 
                        (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                        window.location.search.includes('domain=viral');
  const [searchParams] = useSearchParams();
  const { id } = useParams();
  const videoId = id || searchParams.get('id');

  React.useEffect(() => {
    if (isViralDomain) {
      const mainSiteUrl = import.meta.env.VITE_MAIN_SITE_URL || 'https://www.terastream.xyz';
      const targetUrl = videoId 
        ? `${mainSiteUrl}/home?id=${videoId}&autoplay=true` 
        : `${mainSiteUrl}/home`;
      window.location.replace(targetUrl);
    }
  }, [videoId, isViralDomain]);

  if (isViralDomain) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh',
        background: '#080a10', color: '#fff', fontFamily: 'sans-serif', fontSize: '14px'
      }}>
        Redirecting to TeraStream Player...
      </div>
    );
  }

  return <Player />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Splash />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/bridge" element={<Bridge />} />
      <Route path="/player" element={<ExternalPlayerRedirect />} />
      <Route path="/video/:id" element={<ExternalPlayerRedirect />} />
      
      {/* Protected Dashboards (Guests can view Home/Search, others require Login) */}
      <Route path="/home" element={<HomeDispatcher />} />
      <Route path="/search" element={<Search />} />
      <Route path="/support" element={<Support />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/viral-videos" element={<ViralVideos />} />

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
