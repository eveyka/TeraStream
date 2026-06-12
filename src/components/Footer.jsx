import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full glass-panel border-t border-white/5 py-12 px-6 md:px-12 mt-20 transition-all duration-300">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Branding */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 font-extrabold text-2xl tracking-wider text-white">
            <div className="bg-gradient-to-tr from-brand-primary to-brand-secondary p-1.5 rounded-lg flex items-center justify-center">
              <Play className="fill-white text-white w-5 h-5" />
            </div>
            <span>Tera<span className="text-brand-primary">Stream</span></span>
          </div>
          <p className="text-sm text-brand-muted leading-relaxed">
            The premium cloud video player. Watch, stream, and download TeraBox media links instantly without the app limitations.
          </p>
        </div>

        {/* Features */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white font-bold text-base">Explore</h4>
          <Link to="/" className="text-sm text-brand-muted hover:text-brand-primary transition-colors duration-200">Landing Page</Link>
          <Link to="/search" className="text-sm text-brand-muted hover:text-brand-primary transition-colors duration-200">Public Videos</Link>
          <Link to="/downloads" className="text-sm text-brand-muted hover:text-brand-primary transition-colors duration-200">Download queue</Link>
        </div>

        {/* User Account */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white font-bold text-base">User Space</h4>
          <Link to="/profile" className="text-sm text-brand-muted hover:text-brand-primary transition-colors duration-200">My Profile</Link>
          <Link to="/settings" className="text-sm text-brand-muted hover:text-brand-primary transition-colors duration-200">Settings</Link>
          <Link to="/support" className="text-sm text-brand-muted hover:text-brand-primary transition-colors duration-200">Support tickets</Link>
        </div>

        {/* Disclaimer / Notice */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white font-bold text-base">Disclaimer</h4>
          <p className="text-xs text-brand-muted leading-relaxed">
            TeraStream is an independent scraper and media streaming utility. We are not affiliated with or endorsed by TeraBox, Flextech, or any associated parent companies.
          </p>
        </div>

      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-brand-muted">
          &copy; {currentYear} TeraStream. All rights reserved. Designed for Visual Excellence.
        </p>
        <div className="flex items-center gap-6">
          <span className="text-xs text-brand-muted hover:text-white cursor-pointer transition-colors">Terms of Service</span>
          <span className="text-xs text-brand-muted hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
