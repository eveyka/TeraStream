import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getMainDomainUrl } from '../config/subdomain';
import { 
  Flame, Menu, X, Sun, Moon, LogOut, User, Settings, 
  Home, Crown, Tv, Bookmark, HelpCircle, ShieldAlert, Heart, ExternalLink
} from 'lucide-react';

const ViralNavbar = () => {
  const { user, isLoggedIn, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
  };

  const mainDomainUrl = getMainDomainUrl();

  const navLinks = [
    { label: 'Viral Home', path: '/', icon: Flame },
    { label: 'Saved Videos', path: '/favorites', icon: Bookmark },
  ];

  const navLinksMobile = [
    { label: 'Viral Home', path: '/', icon: Flame },
    { label: 'Saved', path: '/favorites', icon: Bookmark },
    { label: 'Profile', path: isLoggedIn ? '/profile' : '/login', icon: User },
  ];

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col">
      {/* Main Header Row */}
      <nav className="w-full bg-[#0d0f12] py-3 px-4 md:px-12 flex items-center justify-between transition-all duration-300 shadow-md border-b border-white/5 relative">
        
        {/* Left Side: Logo */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2.5 font-black text-xl text-white hover:opacity-95 transition-opacity">
            <div className="bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-pink-500/20 border border-white/10">
              <Flame className="fill-white text-white w-4 h-4" />
            </div>
            <div className="flex items-center select-none font-black text-xl tracking-tight leading-none">
              <span className="text-white">Tera</span>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ff2e93] to-[#ff8c32] drop-shadow-[0_2px_8px_rgba(255,46,147,0.3)]">Viral</span>
              <span className="ml-1.5 text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[#a5b4fc] uppercase tracking-wider font-extrabold">Hub</span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation Capsule */}
        <div className="hidden lg:flex items-center bg-[#16181d] border border-white/5 rounded-full p-1 shadow-inner">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-200 ${
                  isActive 
                    ? 'bg-white/10 text-white shadow-sm' 
                    : 'text-brand-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#94a3b8]'}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
          {/* Link back to Main Site */}
          <a
            href={mainDomainUrl}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold text-[#3b82f6] hover:bg-blue-500/5 transition-all duration-200"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#3b82f6]" />
            <span>Go to TeraStream</span>
          </a>
        </div>

        {/* Right Side: Theme Toggle & Profile Capsule */}
        <div className="flex items-center gap-4">
          
          {/* Sliding pill switch for Theme Toggle */}
          <button 
            onClick={toggleTheme} 
            className="relative w-12 h-6.5 rounded-full bg-[#16181d] border border-white/5 transition-all duration-300 cursor-pointer flex items-center p-1.5"
            title={`Toggle Theme`}
          >
            <div className={`w-4 h-4 rounded-full bg-[#ff2e93] shadow-md flex items-center justify-center transition-all duration-300 ${theme === 'dark' ? 'translate-x-5.5' : 'translate-x-0'}`}>
              {theme === 'dark' ? <Moon className="w-2.5 h-2.5 text-white fill-white" /> : <Sun className="w-2.5 h-2.5 text-white" />}
            </div>
          </button>

          {/* User Profile Plan Badge */}
          {isLoggedIn ? (
            <div className="relative flex items-center">
              <div 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 bg-[#16181d] hover:bg-white/5 border border-white/5 py-1 px-1 sm:pr-3 sm:gap-2.5 rounded-full transition-all duration-200 cursor-pointer"
              >
                {/* Initial Avatar */}
                <div className="w-7 h-7 rounded-full bg-[#ff2e93]/20 border border-[#ff2e93]/30 flex items-center justify-center font-extrabold text-xs text-[#ff2e93]">
                  {user.username ? user.username.charAt(0).toUpperCase() : 'G'}
                </div>
                {/* Details */}
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[11px] font-extrabold text-white leading-tight max-w-[80px] truncate">
                    {user.username?.split(' ')[0] || 'Guest'}
                  </span>
                  <span className="text-[8px] text-[#ff8c32] font-bold tracking-wider leading-none uppercase mt-0.5 select-none">
                    {user.role === 'admin' ? 'ADMIN' : user.role === 'premium' ? 'PREMIUM' : 'FREE USER'}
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
                  <div className="absolute right-0 top-full mt-2 w-48 bg-[#16181d] border border-white/5 rounded-2xl py-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <Link 
                      to="/profile" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <User className="w-4 h-4 text-brand-muted" />
                      <span>My Profile</span>
                    </Link>
                    <Link 
                      to="/settings" 
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Settings className="w-4 h-4 text-brand-muted" />
                      <span>Settings</span>
                    </Link>
                    <a
                      href={mainDomainUrl}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#3b82f6] hover:bg-blue-500/5 transition-colors"
                    >
                      <Crown className="w-4 h-4 text-[#fbbf24]" />
                      <span>Back to TeraStream</span>
                    </a>
                    {isAdmin && (
                      <Link 
                        to="/admin" 
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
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
              <Link to="/login" className="text-xs font-bold text-brand-muted hover:text-white py-2 transition-colors">
                Login
              </Link>
              <Link to="/register" className="bg-gradient-to-r from-[#ff2e93] to-[#ff8c32] hover:opacity-90 text-white py-1.5 px-4 rounded-full text-xs font-black shadow-lg shadow-pink-500/10">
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
                  ? 'text-[#ff2e93] bg-pink-500/5' 
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6.5 h-0.75 rounded-full bg-[#ff2e93] shadow-[0_0_8px_rgba(255,46,147,0.5)]" />
              )}
              <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'opacity-70'}`} />
              <span className={`text-[9px] font-black tracking-wider uppercase transition-all duration-300 ${isActive ? 'font-black' : 'font-bold'}`}>
                {link.label}
              </span>
            </Link>
          );
        })}
        {/* Mobile Link to Main site */}
        <a
          href={mainDomainUrl}
          className="flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[#3b82f6] hover:text-[#60a5fa] cursor-pointer"
        >
          <Crown className="w-5 h-5 opacity-70" />
          <span className="text-[9px] font-bold tracking-wider uppercase">Main Site</span>
        </a>
      </div>
    </header>
  );
};

export default ViralNavbar;
