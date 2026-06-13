import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Play, Menu, X, Sun, Moon, LogOut, User, Settings, 
  LayoutDashboard, Bookmark, History, Download, HelpCircle, ShieldAlert, Heart, Code, Key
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
      { label: 'Favorites', path: '/favorites', icon: Heart },
      { label: 'Playlists', path: '/playlists', icon: Bookmark },
      { label: 'History', path: '/history', icon: History },
      { label: 'Downloads', path: '/downloads', icon: Download },
      { label: 'Developer', path: '/developer', icon: Code }
    );
  }

  // Admin links
  if (isAdmin) {
    navLinks.push(
      { label: 'Admin Panel', path: '/admin', icon: ShieldAlert },
      { label: 'API Management', path: '/admin/developers', icon: Key }
    );
  }

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 py-3.5 px-4 md:px-12 flex items-center justify-between transition-all duration-300">
      
      {/* Left Menu Icon & Logo */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-brand-muted hover:text-white transition-colors"
          title="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to={isLoggedIn ? '/home' : '/'} className="flex items-center gap-2 font-extrabold text-xl tracking-wider text-white">
          <div className="bg-gradient-to-tr from-brand-primary to-brand-secondary p-1.5 rounded-lg flex items-center justify-center">
            <Play className="fill-white text-white w-4 h-4" />
          </div>
          <span>Tera<span className="text-brand-primary">Stream</span></span>
        </Link>
      </div>

      {/* Desktop Centered Pill Links */}
      <div className="hidden lg:flex items-center gap-1.5 bg-black/40 border border-white/5 px-2 py-1.5 rounded-full">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link 
              key={link.path} 
              to={link.path} 
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                isActive 
                  ? 'bg-white/10 text-white shadow-md' 
                  : 'text-brand-muted hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Desktop Controls (Right) */}
      <div className="hidden lg:flex items-center gap-6">
        <button 
          onClick={toggleTheme} 
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-brand-muted hover:text-white transition-colors duration-200"
          title={`Toggle ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {isLoggedIn ? (
          <div className="flex items-center gap-4">
            <Link to="/profile" className="flex items-center gap-2 bg-white/5 hover:bg-white/10 py-1.5 px-3.5 rounded-xl border border-white/5 transition-all duration-200">
              <img 
                src={user.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`} 
                alt="Avatar" 
                className="w-7 h-7 rounded-full bg-brand-primary/20 border border-brand-primary/40 object-cover" 
              />
              <span className="text-sm font-bold text-white max-w-[100px] truncate">{user.username}</span>
            </Link>

            <button 
              onClick={handleLogout} 
              className="p-2.5 rounded-xl bg-brand-error/10 hover:bg-brand-error/20 text-brand-error transition-all duration-200"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-brand-muted hover:text-white py-2.5 px-4 transition-colors">
              Login
            </Link>
            <Link to="/register" className="btn-primary py-2 px-5 text-sm">
              Sign Up
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Actions */}
      <div className="flex items-center gap-3 lg:hidden">
        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-brand-muted hover:text-white transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="absolute top-[73px] left-0 w-full glass-panel border-b border-white/5 py-6 px-8 flex flex-col gap-6 lg:hidden z-40 transition-all duration-300">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-base font-semibold text-brand-muted hover:text-white py-2.5 transition-colors"
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            
            {isLoggedIn && (
              <>
                <Link 
                  to="/profile" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-base font-semibold text-brand-muted hover:text-white py-2.5 transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span>My Profile</span>
                </Link>
                <Link 
                  to="/settings" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-base font-semibold text-brand-muted hover:text-white py-2.5 transition-colors"
                >
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </Link>
                <Link 
                  to="/support" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-base font-semibold text-brand-muted hover:text-white py-2.5 transition-colors"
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
                className="btn-secondary py-2 px-4 text-sm bg-brand-error/15 hover:bg-brand-error/25 border-brand-error/20 text-brand-error"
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
  );
};

export default Navbar;
