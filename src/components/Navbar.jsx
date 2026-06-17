import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CoinsRewardWidget from './CoinsRewardWidget';
import { 
  Play, Menu, X, Sun, Moon, LogOut, User, Settings, 
  Home, Crown, Tv, Bookmark, HelpCircle, ShieldAlert, Heart, Coins, Flame
} from 'lucide-react';

const Navbar = () => {
  const { user, isLoggedIn, logout, isAdmin, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showCoinsModal, setShowCoinsModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
  };

  const isViralPage = location.pathname === '/viral-videos' || location.pathname === '/player' || location.pathname.startsWith('/video/');

  const navLinks = isViralPage ? [
    { label: 'Viral Home', path: '/viral-videos', icon: Flame },
    { label: 'Bookmarks', path: '/favorites', icon: Bookmark },
    { label: 'Support', path: '/support', icon: HelpCircle },
    { label: 'Go to TeraStream', path: isLoggedIn ? '/home' : '/landing', icon: Play, isTeraStreamLink: true },
  ] : [
    { label: 'Home', path: isLoggedIn ? '/home' : '/landing', icon: Home },
    { label: 'Buy Premium', path: '/buy-premium', icon: Crown, isPremium: true },
    { label: 'TeraBox Videos', path: '/viral-videos', icon: Tv },
    { label: 'Bookmarks', path: '/favorites', icon: Bookmark },
    { label: 'Support', path: '/support', icon: HelpCircle },
  ];

  const navLinksMobile = isViralPage ? [
    { label: 'Viral', path: '/viral-videos', icon: Flame },
    { label: 'Saved', path: '/favorites', icon: Bookmark },
    isAdmin 
      ? { label: 'Admin', path: '/admin', icon: ShieldAlert, isAdminLink: true }
      : { label: 'Premium', path: '/buy-premium', icon: Crown, isPremium: true },
    { label: 'Player', path: isLoggedIn ? '/home' : '/landing', icon: Play, isTeraStreamLink: true },
    { label: 'Profile', path: isLoggedIn ? '/profile' : '/login', icon: User },
  ] : [
    { label: 'Home', path: isLoggedIn ? '/home' : '/landing', icon: Home },
    { label: 'Viral', path: '/viral-videos', icon: Tv },
    isAdmin 
      ? { label: 'Admin', path: '/admin', icon: ShieldAlert, isAdminLink: true }
      : { label: 'Premium', path: '/buy-premium', icon: Crown, isPremium: true },
    { label: 'Saved', path: '/favorites', icon: Bookmark },
    { label: 'Profile', path: isLoggedIn ? '/profile' : '/login', icon: User },
  ];

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col">
      {/* Main Header Row */}
      <nav className="w-full bg-brand-bg py-3 px-4 md:px-12 flex items-center justify-between transition-all duration-300 shadow-md border-b border-brand-border relative">
        
        {/* Left Side: Logo */}
        <div className="flex items-center gap-2">
          {/* Logo Section */}
          <Link 
            to={isViralPage ? '/viral-videos' : (isLoggedIn ? '/home' : '/landing')} 
            className="flex items-center gap-2.5 font-black text-xl text-brand-text hover:opacity-95 transition-opacity"
          >
            {isViralPage ? (
              <>
                <div className="bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-pink-500/20 border border-white/10">
                  <Flame className="fill-white text-white w-3.5 h-3.5" />
                </div>
                <div className="flex items-center select-none font-black text-xl tracking-tight leading-none">
                  <span className="text-white">Tera</span>
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ff2e93] to-[#ff8c32] drop-shadow-[0_2px_8px_rgba(255,46,147,0.3)]">Viral</span>
                  <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[#a5b4fc] uppercase tracking-wider font-extrabold">Hub</span>
                </div>
              </>
            ) : (
              <>
                <div className="bg-gradient-to-tr from-[#2563eb] via-[#3b82f6] to-[#60a5fa] w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 border border-white/10">
                  <Play className="fill-white text-white w-3.5 h-3.5 translate-x-0.5" />
                </div>
                <div className="flex items-center select-none font-black text-xl tracking-tight leading-none">
                  <span className="text-white">Tera</span>
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#3b82f6] to-[#60a5fa] drop-shadow-[0_2px_8px_rgba(59,130,246,0.3)]">Stream</span>
                </div>
              </>
            )}
          </Link>
        </div>

        {/* Center: Desktop Navigation Capsule */}
        <div className="hidden lg:flex items-center bg-brand-card border border-brand-border rounded-full p-1 shadow-inner">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-200 ${
                  isActive 
                    ? 'bg-brand-border text-brand-text shadow-sm' 
                    : link.isPremium 
                      ? 'text-[#fbbf24] hover:bg-brand-border/40' 
                      : 'text-brand-muted hover:text-brand-text hover:bg-brand-border/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-text' : link.isPremium ? 'text-[#fbbf24]' : 'text-brand-muted'}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Side: Theme Toggle & Profile Capsule */}
        <div className="flex items-center gap-4">
          
          {/* Sliding pill switch for Theme Toggle */}
          <button 
            onClick={toggleTheme} 
            className="relative w-12 h-6.5 rounded-full bg-brand-card border border-brand-border transition-all duration-300 cursor-pointer flex items-center p-1.5"
            title={`Toggle Theme`}
          >
            <div className={`w-4 h-4 rounded-full bg-[#2563eb] shadow-md flex items-center justify-center transition-all duration-300 ${theme === 'dark' ? 'translate-x-5.5' : 'translate-x-0'}`}>
              {theme === 'dark' ? <Moon className="w-2.5 h-2.5 text-white fill-white" /> : <Sun className="w-2.5 h-2.5 text-white" />}
            </div>
          </button>

          {isLoggedIn && user && user.role !== 'guest' && (
            <button 
              onClick={() => setShowCoinsModal(true)}
              className="flex items-center gap-1.5 bg-[#fbbf24]/10 hover:bg-[#fbbf24]/20 border border-[#fbbf24]/20 py-1 px-2.5 sm:py-1.5 sm:px-3.5 rounded-full text-[#fbbf24] font-black text-[11px] sm:text-xs cursor-pointer select-none transition-all duration-200 active:scale-95 shadow-sm shadow-[#fbbf24]/5"
            >
              <Coins className="w-3.5 h-3.5 fill-[#fbbf24]" />
              <span>{user.coins || 0}</span>
            </button>
          )}

          {/* User Profile Plan Badge */}
          {isLoggedIn ? (
            <div className="relative flex items-center">
              <div 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 bg-brand-card hover:bg-brand-border border border-brand-border py-1 px-1 sm:pr-3 sm:gap-2.5 rounded-full transition-all duration-200 cursor-pointer"
              >
                {/* Initial Avatar */}
                <div className="w-7 h-7 rounded-full bg-[#2563eb]/20 border border-[#2563eb]/30 flex items-center justify-center font-extrabold text-xs text-[#3b82f6]">
                  {user.username ? user.username.charAt(0).toUpperCase() : 'G'}
                </div>
                {/* Details */}
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[11px] font-extrabold text-brand-text leading-tight max-w-[80px] truncate">
                    {user.username?.split(' ')[0] || 'Guest'}
                  </span>
                  <span className="text-[8px] text-brand-muted font-bold tracking-wider leading-none uppercase mt-0.5 select-none">
                    {isAdmin ? 'ADMIN PLAN' : user.role === 'premium' ? 'PREMIUM PLAN' : 'FREE PLAN'}
                  </span>
                </div>
                <svg className="hidden sm:block w-3 h-3 text-brand-muted transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              {/* Click Toggle Dropdown Menu */}
              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-48 bg-brand-card border border-brand-border rounded-2xl py-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <Link 
                      to="/profile" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-brand-text hover:bg-brand-border transition-colors"
                    >
                      <User className="w-4 h-4 text-brand-muted" />
                      <span>My Profile</span>
                    </Link>
                    <Link 
                      to="/settings" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-brand-text hover:bg-brand-border transition-colors"
                    >
                      <Settings className="w-4 h-4 text-brand-muted" />
                      <span>Settings</span>
                    </Link>
                    {isAdmin && (
                      <Link 
                        to="/admin" 
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-brand-text hover:bg-brand-border transition-colors"
                      >
                        <ShieldAlert className="w-4 h-4 text-brand-muted" />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    <hr className="border-white/5 my-1" />
                    <button 
                      onClick={() => {
                        handleLogout();
                        setShowProfileMenu(false);
                      }} 
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-error hover:bg-brand-error/5 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <Link to="/login" className="text-xs font-bold text-brand-muted hover:text-brand-text py-2 transition-colors">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-1.5 px-4 rounded-full text-xs font-bold shadow-lg shadow-blue-500/10">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0d0f12]/95 backdrop-blur-md border-t border-white/5 py-2 px-2 flex justify-around items-center shadow-2xl safe-bottom">
        {navLinksMobile.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl transition-all duration-300 relative cursor-pointer ${
                isActive 
                  ? link.isPremium 
                    ? 'text-[#fbbf24] bg-yellow-500/5' 
                    : link.isAdminLink
                      ? 'text-[#ef4444] bg-red-500/5'
                      : link.isTeraStreamLink
                        ? 'text-[#2563eb] bg-blue-500/5'
                        : isViralPage
                          ? 'text-[#ff2e93] bg-[#ff2e93]/5'
                          : 'text-[#2563eb] bg-blue-500/5' 
                  : link.isPremium 
                    ? 'text-[#d97706]/70' 
                    : link.isAdminLink
                      ? 'text-[#ef4444]/70 hover:text-[#ef4444]'
                      : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {isActive && (
                <span className={`absolute top-0 left-1/2 -translate-x-1/2 w-6.5 h-0.75 rounded-full ${
                  link.isPremium 
                    ? 'bg-[#fbbf24] shadow-[0_0_8px_rgba(251,191,36,0.5)]' 
                    : link.isAdminLink
                      ? 'bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                      : link.isTeraStreamLink
                        ? 'bg-[#2563eb] shadow-[0_0_8px_rgba(37,99,235,0.5)]'
                        : isViralPage
                          ? 'bg-gradient-to-r from-[#ff2e93] to-[#ff8c32] shadow-[0_0_8px_rgba(255,46,147,0.5)]'
                          : 'bg-[#2563eb] shadow-[0_0_8px_rgba(37,99,235,0.5)]'
                }`} />
              )}
              <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'opacity-70'}`} />
              <span className={`text-[9px] font-black tracking-wider uppercase transition-all duration-300 ${isActive ? 'font-black' : 'font-bold'}`}>
                {link.label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* Coins Claim Rewards Modal */}
      {showCoinsModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-4xl relative animate-in zoom-in-95 duration-200">
            {/* Close button */}
            <button 
              onClick={() => setShowCoinsModal(false)}
              className="absolute -top-12 right-0 sm:top-4 sm:right-4 z-10 p-2 rounded-full bg-[#16181d] border border-white/10 text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <CoinsRewardWidget />
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
