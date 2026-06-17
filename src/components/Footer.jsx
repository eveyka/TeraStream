import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, Flame, ExternalLink } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const isViralPage = location.pathname === '/viral-videos' || location.pathname === '/player' || location.pathname.startsWith('/video/');

  return (
    <footer className="w-full mt-12 md:mt-20 relative overflow-hidden">
      {/* Top gradient fade */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      
      {/* Subtle background */}
      <div className="bg-[#080a0f] border-t border-white/[0.04]">
        
        {/* Main footer grid */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-8 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          
          {/* Branding */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-5">
            <div className="flex items-center gap-2.5">
              {isViralPage ? (
                <>
                  <div className="bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] w-9 h-9 rounded-xl flex items-center justify-center shadow-lg shadow-pink-500/20">
                    <Flame className="fill-white text-white w-4.5 h-4.5" />
                  </div>
                  <div className="flex items-center font-black text-xl tracking-tight">
                    <span className="text-white">Tera</span>
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ff2e93] to-[#ff8c32]">Viral</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-gradient-to-tr from-[#1d4ed8] to-[#3b82f6] w-9 h-9 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Play className="fill-white text-white w-4.5 h-4.5 translate-x-0.5" />
                  </div>
                  <div className="flex items-center font-black text-xl tracking-tight">
                    <span className="text-white">Tera</span>
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] to-[#818cf8]">Stream</span>
                  </div>
                </>
              )}
            </div>
            <p className="text-xs text-[#64748b] leading-relaxed font-medium max-w-[220px]">
              {isViralPage 
                ? "The premium viral video cloud player. Watch and download viral videos instantly."
                : "The premium TeraBox cloud video player. Stream and download media links instantly."}
            </p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-[#64748b] font-bold">All systems operational</span>
            </div>
          </div>

          {/* Explore */}
          <div className="col-span-1 flex flex-col gap-4">
            <h4 className="text-white font-black text-xs uppercase tracking-widest">Explore</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Landing Page', to: '/' },
                { label: 'Public Videos', to: '/search' },
                { label: 'Download Queue', to: '/downloads' },
                { label: 'Viral Videos', to: '/viral-videos' },
              ].map(link => (
                <Link 
                  key={link.to}
                  to={link.to} 
                  className="text-xs text-[#64748b] hover:text-blue-400 transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5 font-medium group"
                >
                  <span className="w-1 h-1 rounded-full bg-[#334155] group-hover:bg-blue-400 transition-colors" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* User Space */}
          <div className="col-span-1 flex flex-col gap-4">
            <h4 className="text-white font-black text-xs uppercase tracking-widest">User Space</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'My Profile', to: '/profile' },
                { label: 'Settings', to: '/settings' },
                { label: 'Bookmarks', to: '/favorites' },
                { label: 'Support', to: '/support' },
              ].map(link => (
                <Link 
                  key={link.to}
                  to={link.to} 
                  className="text-xs text-[#64748b] hover:text-blue-400 transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5 font-medium group"
                >
                  <span className="w-1 h-1 rounded-full bg-[#334155] group-hover:bg-blue-400 transition-colors" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
            <h4 className="text-white font-black text-xs uppercase tracking-widest">Disclaimer</h4>
            <p className="text-[11px] text-[#4b5563] leading-relaxed font-medium">
              {isViralPage
                ? "TeraViral is an independent media streaming utility. We are not affiliated with or endorsed by TeraBox, Flextech, or any associated parent companies."
                : "TeraStream is an independent media streaming utility. We are not affiliated with or endorsed by TeraBox, Flextech, or any associated parent companies."}
            </p>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-[#4b5563] font-medium">
            © {currentYear} {isViralPage ? 'TeraViral' : 'TeraStream'}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <span className="text-[11px] text-[#4b5563] hover:text-[#94a3b8] cursor-pointer transition-colors font-medium">Terms of Service</span>
            <span className="text-[11px] text-[#4b5563] hover:text-[#94a3b8] cursor-pointer transition-colors font-medium">Privacy Policy</span>
            <a 
              href="https://terastream.xyz" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[11px] text-blue-500/60 hover:text-blue-400 transition-colors font-medium"
            >
              <ExternalLink className="w-3 h-3" />
              <span>terastream.xyz</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
