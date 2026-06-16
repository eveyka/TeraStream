import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CoinsRewardWidget from './CoinsRewardWidget';
import { 
  Play, Menu, X, Sun, Moon, LogOut, User, Settings, 
  Home, Crown, Tv, Bookmark, HelpCircle, ShieldAlert, Heart, Coins
} from 'lucide-react';

const Navbar = () => {
  const { user, isLoggedIn, logout, isAdmin, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showCoinsModal, setShowCoinsModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
  };

  const navLinks = [
    { label: 'Home', path: isLoggedIn ? '/home' : '/landing', icon: Home },
    { label: 'Buy Premium', path: '/buy-premium', icon: Crown, isPremium: true },
    { label: 'TeraBox Videos', path: '/viral-videos', icon: Tv },
    { label: 'Bookmarks', path: '/favorites', icon: Bookmark },
    { label: 'Support', path: '/support', icon: HelpCircle },
  ];

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col">
      {/* Main Header Row */}
      <nav className="w-full bg-brand-bg py-3 px-4 md:px-12 flex items-center justify-between transition-all duration-300 shadow-md border-b border-brand-border relative">
        
        {/* Left Side: Hamburger & Logo */}
        <div className="flex items-center gap-2">
          {/* Hamburger button (Opens mobile menu drawer) */}
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="lg:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-brand-muted hover:text-white transition-colors cursor-pointer mr-1"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>

          {/* Logo Section */}
          <Link to={isLoggedIn ? '/home' : '/landing'} className="flex items-center gap-2.5 font-black text-xl text-brand-text hover:opacity-95 transition-opacity">
            <div className="bg-gradient-to-tr from-[#2563eb] via-[#3b82f6] to-[#60a5fa] w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 border border-white/10">
              <Play className="fill-white text-white w-3.5 h-3.5 translate-x-0.5" />
            </div>
            <div className="flex items-center select-none font-black text-xl tracking-tight leading-none">
              <span className="text-white">Tera</span>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#3b82f6] to-[#60a5fa] drop-shadow-[0_2px_8px_rgba(59,130,246,0.3)]">Stream</span>
            </div>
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
            <div className="relative group flex items-center">
              <div className="flex items-center gap-2 bg-brand-card hover:bg-brand-border border border-brand-border py-1 px-1 sm:pr-3 sm:gap-2.5 rounded-full transition-all duration-200 cursor-pointer">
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
                <svg className="hidden sm:block w-3 h-3 text-brand-muted group-hover:text-brand-text transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              {/* Hover Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-brand-card border border-brand-border rounded-2xl py-2 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-250 z-50">
                <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-brand-text hover:bg-brand-border transition-colors">
                  <User className="w-4 h-4 text-brand-muted" />
                  <span>My Profile</span>
                </Link>
                <Link to="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-brand-text hover:bg-brand-border transition-colors">
                  <Settings className="w-4 h-4 text-brand-muted" />
                  <span>Settings</span>
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-brand-text hover:bg-brand-border transition-colors">
                    <ShieldAlert className="w-4 h-4 text-brand-muted" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                <hr className="border-white/5 my-1" />
                <button 
                  onClick={handleLogout} 
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-error hover:bg-brand-error/5 transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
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

      {/* Mobile Drawer menu (Opens on toggle click) */}
      {isOpen && (
        <div className="absolute top-[60px] left-0 w-full bg-brand-bg/95 backdrop-blur-md border-b border-brand-border py-4 px-6 flex flex-col gap-4 lg:hidden z-40 transition-all duration-300">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 text-sm font-semibold py-2.5 px-4 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-brand-border border border-brand-border text-brand-text font-bold' 
                      : link.isPremium 
                        ? 'text-[#fbbf24] hover:bg-brand-border'
                        : 'text-brand-muted hover:text-brand-text hover:bg-brand-border'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : link.isPremium ? 'text-[#fbbf24]' : 'text-[#94a3b8]'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            
            {isLoggedIn && (
              <>
                <hr className="border-white/5 my-1" />
                <Link 
                  to="/profile" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-sm font-semibold text-[#94a3b8] hover:text-white py-2.5 px-4 rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <User className="w-4 h-4" />
                  <span>My Profile</span>
                </Link>
                <Link 
                  to="/settings" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-sm font-semibold text-[#94a3b8] hover:text-white py-2.5 px-4 rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </Link>
              </>
            )}
          </div>

          <hr className="border-white/5" />

          {isLoggedIn ? (
            <div className="flex items-center justify-between gap-4 py-1.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#2563eb]/20 border border-[#2563eb]/30 flex items-center justify-center font-extrabold text-xs text-[#3b82f6]">
                  {user.username ? user.username.charAt(0).toUpperCase() : 'G'}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-brand-text leading-tight">{user.username}</span>
                  <span className="text-[10px] text-brand-muted leading-none mt-1 uppercase">
                    {isAdmin ? 'ADMIN' : user.role === 'premium' ? 'PREMIUM' : 'FREE'} PLAN
                  </span>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="py-1.5 px-3 rounded-lg bg-brand-error/15 border border-brand-error/20 text-brand-error font-bold text-xs cursor-pointer active:scale-95 transition-transform"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/login" onClick={() => setIsOpen(false)} className="btn-secondary w-full py-2 text-center text-xs font-bold">
                Login
              </Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="btn-primary w-full py-2 text-center text-xs font-bold">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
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
