import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Play, Menu, X, Sun, Moon, LogOut, User, Settings, 
  LayoutDashboard, Bookmark, History, Download, HelpCircle, ShieldAlert, Heart, Code, Key, Tv
} from 'lucide-react';

const Navbar = () => {
  const { user, isLoggedIn, logout, isAdmin, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
  };

  const navLinks = [
    { label: 'Home', path: isLoggedIn ? '/home' : '/', icon: LayoutDashboard },
    { label: 'Search', path: '/search', icon: Play },
  ];

  if (isLoggedIn && !isGuest) {
    navLinks.push(
      { label: 'TeraBox Videos', path: '/viral-videos', icon: Tv },
      { label: 'Favorites', path: '/favorites', icon: Heart },
      { label: 'Playlists', path: '/playlists', icon: Bookmark },
      { label: 'History', path: '/history', icon: History },
      { label: 'Downloads', path: '/downloads', icon: Download }
    );
  } else if (isLoggedIn && isGuest) {
    navLinks.push({ label: 'TeraBox Videos', path: '/viral-videos', icon: Tv });
  }

  // Admin links
  if (isAdmin) {
    navLinks.push(
      { label: 'Admin Panel', path: '/admin', icon: ShieldAlert },
      { label: 'API Management', path: '/admin/developers', icon: Key }
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col">
      {/* Main Header Row */}
      <nav className="w-full glass-panel py-3.5 px-6 md:px-12 flex items-center justify-between transition-all duration-300 shadow-xl shadow-black/20 relative">
        {/* Bottom glowing thin border */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        
        {/* Logo Section */}
        <Link to={isLoggedIn ? '/home' : '/'} className="flex items-center gap-2.5 font-black text-2xl tracking-tight text-white hover:opacity-95 transition-all duration-200 group">
          <div className="bg-gradient-to-tr from-brand-primary to-brand-secondary p-2 rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-250">
            <Play className="fill-white text-white w-4.5 h-4.5 translate-x-0.5" />
          </div>
          <span className="bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
            Tera<span className="text-brand-primary font-black">Stream</span>
          </span>
        </Link>

        {/* Desktop Controls (Right aligned) */}
        <div className="hidden lg:flex items-center gap-4.5">
          <button 
            onClick={toggleTheme} 
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-muted hover:text-white hover:scale-105 active:scale-95 transition-all duration-200"
            title={`Toggle ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-brand-warning" /> : <Moon className="w-4.5 h-4.5 text-brand-secondary" />}
          </button>

          {isLoggedIn ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-2.5 bg-white/5 hover:bg-white/10 hover:border-white/10 py-1.5 px-3.5 rounded-xl border border-white/5 transition-all duration-200">
                <img 
                  src={user.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`} 
                  alt="Avatar" 
                  className="w-7 h-7 rounded-full bg-brand-primary/20 border border-brand-primary/40 object-cover" 
                />
                <span className="text-xs font-bold text-white max-w-[100px] truncate">{user.username}</span>
              </Link>

              <button 
                onClick={handleLogout} 
                className="p-2.5 rounded-xl bg-brand-error/10 hover:bg-brand-error/20 border border-brand-error/10 text-brand-error hover:scale-105 active:scale-95 transition-all duration-200"
                title="Logout"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-xs font-bold text-brand-muted hover:text-white py-2.5 px-4 transition-colors">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2 px-5 text-xs">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Actions (Visible on MD and down) */}
        <div className="flex items-center gap-3 lg:hidden">
          <button 
            onClick={toggleTheme} 
            className="p-2  rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-muted hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-brand-warning" /> : <Moon className="w-4 h-4 text-brand-secondary" />}
          </button>

          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-muted hover:text-white transition-colors"
          >
            {isOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>


      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="absolute top-[69px] left-0 w-full glass-panel border-b border-white/5 py-6 px-8 flex flex-col gap-6 lg:hidden z-40 transition-all duration-300">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 text-sm font-semibold py-3 px-4 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-brand-primary/10 border border-brand-primary/20 text-white' 
                      : 'text-brand-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-brand-primary' : 'text-brand-muted'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            
            {isLoggedIn && (
              <>
                <Link 
                  to="/profile" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-sm font-semibold text-brand-muted hover:text-white py-3 px-4 rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <User className="w-5 h-5" />
                  <span>My Profile</span>
                </Link>
                <Link 
                  to="/settings" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-sm font-semibold text-brand-muted hover:text-white py-3 px-4 rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </Link>
                <Link 
                  to="/support" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-sm font-semibold text-brand-muted hover:text-white py-3 px-4 rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <HelpCircle className="w-5 h-5" />
                  <span>Support & Help</span>
                </Link>
              </>
            )}
          </div>

          <hr className="border-white/5" />

          {isLoggedIn ? (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <img 
                  src={user.avatarUrl} 
                  alt="Avatar" 
                  className="w-9 h-9 rounded-full bg-brand-primary/20 border border-brand-primary/40 object-cover" 
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white leading-tight">{user.username}</span>
                  <span className="text-xs text-brand-muted leading-tight">{user.email}</span>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="btn-secondary py-2 px-4 text-sm bg-brand-error/15 hover:bg-brand-error/25 border border-brand-error/20 text-brand-error"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link to="/login" onClick={() => setIsOpen(false)} className="btn-secondary w-full py-2.5 text-center">
                Login
              </Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="btn-primary w-full py-2.5 text-center">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>

    {/* Sub-navbar with all navigation links */}
    <div className="w-full bg-[#090b11]/85 backdrop-blur-md py-2.5 px-6 md:px-12 border-b border-white/5 flex items-center overflow-x-auto scrollbar-none shadow-md">
      <div className="flex items-center gap-2.5 max-w-7xl mx-auto w-full justify-start lg:justify-center overflow-x-auto scrollbar-none py-0.5">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link 
              key={link.path} 
              to={link.path} 
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-250 shrink-0 ${
                isActive 
                  ? 'bg-gradient-to-r from-brand-primary/20 to-brand-secondary/20 border border-brand-primary/30 text-white shadow-md shadow-brand-primary/5' 
                  : 'border border-transparent text-brand-muted hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-primary' : 'text-brand-muted'}`} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  </header>
  );
};

export default Navbar;

