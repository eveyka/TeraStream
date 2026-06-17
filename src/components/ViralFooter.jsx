import React from 'react';
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { getMainDomainUrl } from '../config/subdomain';

const ViralFooter = () => {
  const currentYear = new Date().getFullYear();
  const mainDomainUrl = getMainDomainUrl();

  return (
    <footer className="w-full bg-[#0d0f12] border-t border-white/5 py-8 px-4 md:py-12 md:px-12 mt-12 md:mt-20 transition-all duration-300">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
        
        {/* Branding */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
          <div className="flex items-center gap-2 font-extrabold text-2xl tracking-wider text-white">
            <div className="bg-gradient-to-tr from-[#ff2e93] to-[#ff8c32] p-1.5 rounded-lg flex items-center justify-center">
              <Flame className="fill-white text-white w-5 h-5" />
            </div>
            <span>Tera<span className="text-[#ff2e93]">Viral</span></span>
          </div>
          <p className="text-xs md:text-sm text-brand-muted leading-relaxed">
            The premium viral video streaming portal. Watch and enjoy popular videos instantly with direct high-speed streams.
          </p>
        </div>

        {/* Features */}
        <div className="col-span-1 flex flex-col gap-3.5">
          <h4 className="text-white font-black text-xs uppercase tracking-wider">Navigation</h4>
          <div className="flex flex-col gap-2">
            <Link to="/" className="text-sm text-brand-muted hover:text-[#ff2e93] transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Viral Home</Link>
            <Link to="/favorites" className="text-sm text-brand-muted hover:text-[#ff2e93] transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Saved Videos</Link>
            <a href={mainDomainUrl} className="text-sm text-[#3b82f6] hover:text-[#60a5fa] transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Main Site</a>
          </div>
        </div>

        {/* User Account */}
        <div className="col-span-1 flex flex-col gap-3.5">
          <h4 className="text-white font-black text-xs uppercase tracking-wider">Quick Help</h4>
          <div className="flex flex-col gap-2">
            <Link to="/profile" className="text-sm text-brand-muted hover:text-[#ff2e93] transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Profile Settings</Link>
            <Link to="/support" className="text-sm text-brand-muted hover:text-[#ff2e93] transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5">&bull; Content Support</Link>
          </div>
        </div>

        {/* Disclaimer / Notice */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
          <h4 className="text-white font-black text-xs uppercase tracking-wider">Disclaimer</h4>
          <p className="text-[11px] md:text-xs text-brand-muted leading-relaxed">
            TeraViral Hub is an independent media scraper and stream player. All content is indexed automatically. We do not host files on our servers.
          </p>
        </div>

      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 md:mt-12 md:pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <p className="text-[11px] md:text-xs text-brand-muted">
          &copy; {currentYear} TeraViral Hub. All rights reserved. Premium Video Experience.
        </p>
        <div className="flex items-center gap-6">
          <span className="text-[11px] md:text-xs text-brand-muted hover:text-white cursor-pointer transition-colors">Terms of Service</span>
          <span className="text-[11px] md:text-xs text-brand-muted hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
        </div>
      </div>
    </footer>
  );
};

export default ViralFooter;
