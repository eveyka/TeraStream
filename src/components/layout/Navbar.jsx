import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import CoinsRewardWidget from '../../features/coins/CoinsRewardWidget';
import { 
  Play, Menu, X, Sun, Moon, LogOut, User, Settings, 
  Home, Crown, Tv, Bookmark, HelpCircle, ShieldAlert, Coins, Flame, Terminal
} from 'lucide-react';

const Navbar = () => {
  const { user, isLoggedIn, logout, isAdmin, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showCoinsModal, setShowCoinsModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      <nav className={`w-full py-2.5 px-4 md:px-10 flex items-center justify-between transition-all duration-300 relative ${
        scrolled 
          ? 'bg-[#080a0f]/90 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)] border-b border-white/[0.04]' 
          : 'bg-[#080a0f]/70 backdrop-blur-md border-b border-white/[0.04]'
      }`}>
        
        {/* Subtle gradient glow at top */}
        <div className="absolute top-0 left-0 right-0 h-[1px] navbar-glow-line opacity-60 pointer-events-none" />

        {/* Left: Logo */}
        <div className="flex items-center gap-2">
          <Link 
            to={isViralPage ? '/viral-videos' : (isLoggedIn ? '/home' : '/landing')} 
            className="flex items-center gap-2.5 font-black text-xl hover:opacity-90 transition-all duration-200 group"
          >
            {isViralPage ? (
              <>
                <div className="bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-pink-500/25 border border-white/10 group-hover:shadow-pink-500/40 transition-shadow duration-300">
                  <Flame className="fill-white text-white w-3.5 h-3.5" />
                </div>
                <div className="flex items-center select-none font-black text-xl tracking-tight leading-none">
                  <span className="text-white">Tera</span>
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ff2e93] to-[#ff8c32]">Viral</span>
                  <span className="ml-1.5 text-[8px] px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[#a5b4fc] uppercase tracking-widest font-extrabold">Hub</span>
                </div>
              </>
            ) : (
              <>
                <div className="bg-gradient-to-tr from-[#1d4ed8] via-[#2563eb] to-[#3b82f6] w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 border border-blue-400/20 group-hover:shadow-blue-500/40 transition-shadow duration-300">
                  <Play className="fill-white text-white w-3.5 h-3.5 translate-x-0.5" />
                </div>
                <div className="flex items-center select-none font-black text-xl tracking-tight leading-none">
                  <span className="text-white">Tera</span>
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] to-[#818cf8]">Stream</span>
                </div>
              </>
            )}
          </Link>
        </div>

        {/* Center: Desktop Navigation Capsule */}
        <div className="hidden lg:flex items-center bg-white/[0.04] border border-white/[0.07] rounded-full p-1 gap-0.5 backdrop-blur-sm">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-200 relative ${
                  isActive 
                    ? link.isTeraStreamLink
                      ? 'bg-blue-600/20 text-blue-400'
                      : isViralPage
                        ? 'bg-[#ff2e93]/15 text-[#ff6b9e]'
                        : link.isPremium
                          ? 'bg-[#fbbf24]/15 text-[#fbbf24]'
                          : 'bg-blue-600/15 text-blue-400'
                    : link.isPremium 
                      ? 'text-[#d97706] hover:text-[#fbbf24] hover:bg-[#fbbf24]/8' 
                      : link.isTeraStreamLink
                        ? 'text-blue-400/70 hover:text-blue-400 hover:bg-blue-500/8'
                        : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {isActive && (
                  <span className={`absolute -top-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full ${
                    link.isPremium ? 'bg-[#fbbf24]' : isViralPage ? 'bg-[#ff2e93]' : 'bg-blue-500'
                  } opacity-80`} />
                )}
                <Icon className={`w-3.5 h-3.5 ${isActive ? '' : ''}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          
          {/* Theme Toggle Pill */}
          <button 
            onClick={toggleTheme} 
            className="relative w-11 h-6 rounded-full bg-white/[0.07] border border-white/[0.08] transition-all duration-300 cursor-pointer flex items-center px-1 hover:border-white/20"
            title="Toggle Theme"
          >
            <div className={`w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 shadow-md flex items-center justify-center transition-all duration-300 ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0'}`}>
              {theme === 'dark' ? <Moon className="w-2.5 h-2.5 text-white fill-white" /> : <Sun className="w-2.5 h-2.5 text-white" />}
            </div>
          </button>

          {/* Coins Widget */}
          {isLoggedIn && user && user.role !== 'guest' && (
            <button 
              onClick={() => setShowCoinsModal(true)}
              className="flex items-center gap-1.5 bg-[#fbbf24]/10 hover:bg-[#fbbf24]/18 border border-[#fbbf24]/20 hover:border-[#fbbf24]/40 py-1.5 px-3 rounded-full text-[#fbbf24] font-black text-[11px] cursor-pointer select-none transition-all duration-200 active:scale-95 hover:shadow-[0_0_16px_rgba(251,191,36,0.2)]"
            >
              <Coins className="w-3.5 h-3.5 fill-[#fbbf24]" />
              <span>{user.coins || 0}</span>
            </button>
          )}

          {/* Profile Dropdown */}
          {isLoggedIn ? (
            <div className="relative flex items-center">
              <div 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] hover:border-white/[0.15] py-1 px-1.5 sm:pr-3 rounded-full transition-all duration-200 cursor-pointer group"
              >
                {/* Avatar */}
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600/30 to-indigo-600/30 border border-blue-400/30 flex items-center justify-center font-extrabold text-xs text-blue-400">
                  {user.username ? user.username.charAt(0).toUpperCase() : 'G'}
                </div>
                {/* Name & Plan */}
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[11px] font-extrabold text-white leading-tight max-w-[80px] truncate">
                    {user.username?.split(' ')[0] || 'Guest'}
                  </span>
                  <span className={`text-[8px] font-black tracking-widest leading-none uppercase mt-0.5 ${
                    isAdmin ? 'text-[#ef4444]' : user.role === 'premium' ? 'text-[#fbbf24]' : 'text-[#94a3b8]'
                  }`}>
                    {isAdmin ? '⚡ ADMIN' : user.role === 'premium' ? '👑 PREMIUM' : 'FREE PLAN'}
                  </span>
                </div>
                <svg className="hidden sm:block w-3 h-3 text-[#94a3b8] group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-52 bg-[#0d1018] border border-white/[0.08] rounded-2xl py-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] z-50 animate-slide-down backdrop-blur-xl">
                    {/* User info header */}
                    <div className="px-4 py-3 border-b border-white/[0.06] mb-1">
                      <div className="text-xs font-extrabold text-white truncate">{user.username || 'Guest'}</div>
                      <div className="text-[10px] text-[#94a3b8] truncate mt-0.5">{user.email || ''}</div>
                    </div>
                    <Link 
                      to="/profile" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#94a3b8] hover:text-white hover:bg-white/[0.04] transition-colors rounded-lg mx-1"
                    >
                      <User className="w-4 h-4" />
                      <span>My Profile</span>
                    </Link>
                    <Link 
                      to="/developer" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#94a3b8] hover:text-white hover:bg-white/[0.04] transition-colors rounded-lg mx-1"
                    >
                      <Terminal className="w-4 h-4" />
                      <span>Developer API</span>
                    </Link>
                    <Link 
                      to="/settings" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#94a3b8] hover:text-white hover:bg-white/[0.04] transition-colors rounded-lg mx-1"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </Link>
                    {isAdmin && (
                      <Link 
                        to="/admin" 
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#ef4444]/80 hover:text-[#ef4444] hover:bg-[#ef4444]/5 transition-colors rounded-lg mx-1"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    <div className="border-t border-white/[0.06] mt-1.5 pt-1.5">
                      <button 
                        onClick={() => { handleLogout(); setShowProfileMenu(false); }} 
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#ef4444]/70 hover:text-[#ef4444] hover:bg-[#ef4444]/5 transition-colors text-left cursor-pointer rounded-lg mx-1 pr-5"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link to="/login" className="text-xs font-bold text-[#94a3b8] hover:text-white py-2 px-3 rounded-lg hover:bg-white/[0.05] transition-all duration-200">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-1.5 px-4 rounded-full text-xs font-bold">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar - Floating Cyber Dock */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-50">
        <div className="bg-[#030712]/85 backdrop-blur-xl border border-white/[0.08] py-1.5 px-2 flex justify-around items-center rounded-2xl shadow-[0_16px_36px_rgba(0,0,0,0.7),0_0_20px_rgba(59,130,246,0.15)]">
          {navLinksMobile.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            
            const activeColor = link.isPremium 
              ? 'text-[#fbbf24]' 
              : link.isAdminLink
                ? 'text-[#ef4444]'
                : link.isTeraStreamLink
                  ? 'text-[#60a5fa]'
                  : isViralPage
                    ? 'text-[#ff6b9e]'
                    : 'text-[#60a5fa]';

            const activeBg = link.isPremium 
              ? 'bg-[#fbbf24]/10'
              : link.isAdminLink
                ? 'bg-[#ef4444]/10'
                : link.isTeraStreamLink
                  ? 'bg-blue-500/10'
                  : isViralPage
                    ? 'bg-[#ff2e93]/10'
                    : 'bg-blue-500/10';

            const glowColor = link.isPremium 
              ? 'bg-[#fbbf24]'
              : link.isAdminLink
                ? 'bg-[#ef4444]'
                : link.isTeraStreamLink
                  ? 'bg-[#3b82f6]'
                  : isViralPage
                    ? 'bg-[#ff2e93]'
                    : 'bg-[#3b82f6]';
            
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex flex-col items-center gap-1 py-2 px-3.5 rounded-2xl transition-all duration-300 relative cursor-pointer ${
                  isActive 
                    ? `${activeColor} ${activeBg}` 
                    : link.isPremium 
                      ? 'text-[#d97706]/60' 
                      : link.isAdminLink
                        ? 'text-[#ef4444]/60'
                        : 'text-[#64748b] hover:text-[#94a3b8]'
                }`}
              >
                {isActive && (
                  <span className={`absolute top-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full ${glowColor} opacity-80 shadow-[0_0_8px_currentColor]`} />
                )}
                <Icon className={`w-5 h-5 transition-all duration-300 ${isActive ? 'scale-110' : 'opacity-60'}`} />
                <span className={`text-[9px] font-black tracking-wider uppercase ${isActive ? 'opacity-100' : 'opacity-60'}`}>
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Coins Claim Rewards Modal */}
      {showCoinsModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-up">
          <div className="w-full max-w-4xl relative">
            <button 
              onClick={() => setShowCoinsModal(false)}
              className="absolute -top-12 right-0 sm:top-4 sm:right-4 z-10 p-2 rounded-full bg-[#10131a] border border-white/[0.08] text-[#94a3b8] hover:text-white transition-colors cursor-pointer shadow-xl"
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
