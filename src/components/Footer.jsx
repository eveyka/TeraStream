import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, Flame } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const isViralPage = location.pathname === '/viral-videos' || location.pathname === '/player' || location.pathname.startsWith('/video/');

  return (
    <footer className="w-full glass-panel border-t border-brand-border py-8 px-4 md:py-12 md:px-12 mt-12 md:mt-20 transition-all duration-300">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
        
        {/* Branding */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
          <div className="flex items-center gap-2 font-extrabold text-2xl tracking-wider text-brand-text">
            {isViralPage ? (
              <>
                <div className="bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] p-1.5 rounded-lg flex items-center justify-center">
                  <Flame className="fill-white text-white w-5 h-5" />
                </div>
                <span>Tera<span className="text-[#ff2e93]">Viral</span></span>
              </>
            ) : (
              <>
                <div className="bg-gradient-to-tr from-brand-primary to-brand-secondary p-1.5 rounded-lg flex items-center justify-center">
                  <Play className="fill-white text-white w-5 h-5" />
                </div>
                <span>Tera<span className="text-brand-primary">Stream</span></span>
              </>
            )}
          </div>
          <p className="text-xs md:text-sm text-brand-muted leading-relaxed">
            {isViralPage 
              ? "The premium viral video cloud player. Watch, stream, and download viral videos instantly without limitations."
              : "The premium cloud video player. Watch, stream, and download TeraBox media links instantly without the app limitations."}
          </p>
        </div>

        {/* Features */}
        <div className="col-span-1 flex flex-col gap-3.5">
          <h4 className="text-brand-text font-black text-xs uppercase tracking-wider">Explore</h4>
          <div className="flex flex-col gap-2">
            <Link to="/" className="text-sm text-brand-muted hover:text-brand-primary transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Landing Page</Link>
            <Link to="/search" className="text-sm text-brand-muted hover:text-brand-primary transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Public Videos</Link>
            <Link to="/downloads" className="text-sm text-brand-muted hover:text-brand-primary transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Download queue</Link>
          </div>
        </div>

        {/* User Account */}
        <div className="col-span-1 flex flex-col gap-3.5">
          <h4 className="text-brand-text font-black text-xs uppercase tracking-wider">User Space</h4>
          <div className="flex flex-col gap-2">
            <Link to="/profile" className="text-sm text-brand-muted hover:text-brand-primary transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; My Profile</Link>
            <Link to="/settings" className="text-sm text-brand-muted hover:text-brand-primary transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Settings</Link>
            <Link to="/support" className="text-sm text-brand-muted hover:text-brand-primary transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Support tickets</Link>
          </div>
        </div>

        {/* Disclaimer / Notice */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
          <h4 className="text-brand-text font-black text-xs uppercase tracking-wider">Disclaimer</h4>
          <p className="text-[11px] md:text-xs text-brand-muted leading-relaxed">
            {isViralPage
              ? "TeraViral is an independent scraper and media streaming utility. We are not affiliated with or endorsed by TeraBox, Flextech, or any associated parent companies."
              : "TeraStream is an independent scraper and media streaming utility. We are not affiliated with or endorsed by TeraBox, Flextech, or any associated parent companies."}
          </p>
        </div>

      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 md:mt-12 md:pt-8 border-t border-brand-border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <p className="text-[11px] md:text-xs text-brand-muted">
          &copy; {currentYear} {isViralPage ? 'TeraViral' : 'TeraStream'}. All rights reserved. Designed for Visual Excellence.
        </p>
        <div className="flex items-center gap-6">
          <span className="text-[11px] md:text-xs text-brand-muted hover:text-brand-text cursor-pointer transition-colors">Terms of Service</span>
          <span className="text-[11px] md:text-xs text-brand-muted hover:text-brand-text cursor-pointer transition-colors">Privacy Policy</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
