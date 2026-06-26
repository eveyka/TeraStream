import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import CoinsRewardWidget from '../../features/coins/CoinsRewardWidget';
import { 
  Play, Menu, X, Sun, Moon, LogOut, User, Settings, 
  Home, Crown, Tv, Bookmark, HelpCircle, ShieldAlert, Coins, Flame, Terminal, Search, SlidersHorizontal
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

  const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                        window.location.hostname.includes('teraviralhub') || 
                        (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                        window.location.search.includes('domain=viral');
  const isViralPage = isViralDomain || location.pathname === '/viral-videos' || location.pathname === '/player' || location.pathname.startsWith('/video/');

  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';

  const handleSearchChange = (e) => {
    const value = e.target.value;
    const homePath = isViralDomain ? '/home' : '/viral-videos';
    if (location.pathname !== homePath) {
      navigate(`${homePath}?q=${encodeURIComponent(value)}`);
    } else {
      setSearchParams({ q: value });
    }
  };

  const navLinks = isViralPage ? [
    { label: 'Viral Home', path: isViralDomain ? '/home' : '/viral-videos', icon: Flame },
    { label: 'Bookmarks', path: '/favorites', icon: Bookmark },
    { label: 'Support', path: '/support', icon: HelpCircle },
    { label: 'Go to TeraStream', path: 'https://www.terastream.xyz/', icon: Play, isTeraStreamLink: true, isExternal: true },
  ] : [
    { label: 'Home', path: isLoggedIn ? '/home' : '/landing', icon: Home },
    { label: 'Buy Premium', path: '/buy-premium', icon: Crown, isPremium: true },
    { label: 'TeraBox Videos', path: 'https://hub.terastream.xyz/', icon: Tv, isExternal: true },
    { label: 'Bookmarks', path: '/favorites', icon: Bookmark },
    { label: 'Support', path: '/support', icon: HelpCircle },
  ];

  const navLinksMobile = isViralPage ? [
    { label: 'Viral', path: isViralDomain ? '/home' : '/viral-videos', icon: Flame },
    { label: 'Saved', path: '/favorites', icon: Bookmark },
    isAdmin 
      ? { label: 'Admin', path: '/admin', icon: ShieldAlert, isAdminLink: true }
      : { label: 'Premium', path: '/buy-premium', icon: Crown, isPremium: true },
    { label: 'Player', path: 'https://www.terastream.xyz/', icon: Play, isTeraStreamLink: true, isExternal: true },
    { label: 'Profile', path: isLoggedIn ? '/profile' : '/login', icon: User },
  ] : [
    { label: 'Home', path: isLoggedIn ? '/home' : '/landing', icon: Home },
    { label: 'Viral', path: 'https://hub.terastream.xyz/', icon: Tv, isExternal: true },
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
            className="flex items-center gap-2.5 hover:opacity-95 transition-all duration-300 group select-none"
          >
            {isViralPage ? (
              <>
                {/* TeraViral Logo Icon */}
                <div className="relative w-9 h-9">
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] opacity-20 blur-md group-hover:opacity-40 transition-opacity duration-300" />
                  <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] flex items-center justify-center border border-white/15 shadow-[0_0_12px_rgba(255,46,147,0.4)]">
                    <Flame className="fill-white text-white w-4 h-4" />
                  </div>
                </div>
                {/* TeraViral Wordmark */}
                <div className="flex flex-col leading-none">
                  <div className="flex items-baseline gap-0">
                    <span className="font-black text-[19px] tracking-tight text-white">Tera</span>
                    <span className="font-black text-[19px] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#ff2e93] via-[#ff6040] to-[#ffab00]">Viral</span>
                  </div>
                  <span className="text-[7.5px] font-black uppercase tracking-[0.18em] text-[#ff6b35]/60 leading-none">Viral Hub</span>
                </div>
              </>
            ) : (
              <>
                {/* TeraStream Logo Icon — Custom lightning bolt */}
                <div className="relative w-9 h-9">
                  {/* Glow layer */}
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#2563eb] to-[#7c3aed] opacity-25 blur-[6px] group-hover:opacity-50 transition-opacity duration-300" />
                  {/* Icon container */}
                  <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#1e3a8a] via-[#2563eb] to-[#4f46e5] flex items-center justify-center border border-blue-400/25 shadow-[0_2px_12px_rgba(37,99,235,0.4)] group-hover:shadow-[0_2px_18px_rgba(99,102,241,0.5)] transition-shadow duration-300">
                    {/* Custom TS SVG icon */}
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M10 2L4 10H9L8 16L14 8H9L10 2Z" fill="url(#ts-grad)" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                      <defs>
                        <linearGradient id="ts-grad" x1="4" y1="2" x2="14" y2="16" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#93c5fd" />
                          <stop offset="100%" stopColor="#ffffff" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
                {/* TeraStream Wordmark */}
                <div className="flex flex-col leading-none">
                  <div className="flex items-baseline">
                    <span className="font-black text-[19px] tracking-tight text-white">Tera</span>
                    <span className="font-black text-[19px] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] via-[#818cf8] to-[#a78bfa]">Stream</span>
                  </div>
                  <span className="text-[7.5px] font-black uppercase tracking-[0.18em] text-[#3b82f6]/60 leading-none">Cloud Player</span>
                </div>
              </>
            )}
          </Link>
        </div>

        {/* Center: Search Capsule (shown on desktop/tablet) */}
        {isViralPage && (
          <div className="relative flex-1 max-w-md mx-6 hidden md:block">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search videos..."
              className="w-full pl-11 pr-11 py-2.5 bg-[#16181d] border border-white/5 hover:border-white/10 focus:border-white/20 rounded-full focus:outline-none text-sm text-white placeholder-slate-500 transition-all duration-200"
            />
            <SlidersHorizontal className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          </div>
        )}

        {!isViralPage && (
          <div className="hidden lg:flex items-center bg-white/[0.04] border border-white/[0.07] rounded-full p-1 gap-0.5 backdrop-blur-sm">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              const Element = link.isExternal ? 'a' : Link;
              const extraProps = link.isExternal 
                ? { href: link.path, target: "_blank", rel: "noopener noreferrer" } 
                : { to: link.path };

              const handleNavClick = (e) => {
                if ((link.label === 'TeraBox Videos' || link.label === 'Viral Home' || link.label === 'Viral') && !isLoggedIn) {
                  e.preventDefault();
                  alert('Viral videos dekhne ke liye pehle login karein.');
                  navigate('/login');
                }
              };

              return (
                <Element
                  key={link.path}
                  {...extraProps}
                  onClick={handleNavClick}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-200 relative ${
                    isActive 
                      ? link.isTeraStreamLink
                        ? 'bg-blue-600/20 text-blue-400'
                        : isViralPage
                          ? 'bg-[#ff2e93]/15 text-[#ff6b9e]'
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
                </Element>
              );
            })}
          </div>
        )}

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
            
            const Element = link.isExternal ? 'a' : Link;
            const extraProps = link.isExternal 
              ? { href: link.path, target: "_blank", rel: "noopener noreferrer" } 
              : { to: link.path };

            const handleNavClick = (e) => {
              if ((link.label === 'TeraBox Videos' || link.label === 'Viral' || link.label === 'Viral Home') && !isLoggedIn) {
                e.preventDefault();
                alert('Viral videos dekhne ke liye pehle login karein.');
                navigate('/login');
              }
            };

            return (
              <Element
                key={link.path}
                {...extraProps}
                onClick={handleNavClick}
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
              </Element>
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
