import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Flame, ExternalLink, Info } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                        window.location.hostname.includes('teraviralhub') || 
                        (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                        window.location.search.includes('domain=viral');
  const isViralPage = isViralDomain || location.pathname === '/viral-videos' || location.pathname === '/player' || location.pathname.startsWith('/video/');

  return (
    <footer className="w-full mt-12 md:mt-20 relative overflow-hidden">
      {/* Top gradient fade */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      
      {/* Subtle background */}
      <div className="bg-[#080a0f] border-t border-white/[0.04]">
        
        {/* Main footer grid */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-8 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          
          <div className="col-span-2 md:col-span-1 flex flex-col gap-5">
            <div className="flex items-center gap-2.5">
              {isViralPage ? (
                <>
                  <div className="relative w-9 h-9">
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] opacity-20 blur-md" />
                    <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] flex items-center justify-center border border-white/15 shadow-[0_0_12px_rgba(255,46,147,0.35)]">
                      <Flame className="fill-white text-white w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex flex-col leading-none">
                    <div className="flex items-baseline">
                      <span className="font-black text-[18px] tracking-tight text-white">Tera</span>
                      <span className="font-black text-[18px] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#ff2e93] via-[#ff6040] to-[#ffab00]">Viral</span>
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-[0.18em] text-[#ff6b35]/50 leading-none">Viral Hub</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="relative w-9 h-9">
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#2563eb] to-[#7c3aed] opacity-20 blur-md" />
                    <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#1e3a8a] via-[#2563eb] to-[#4f46e5] flex items-center justify-center border border-blue-400/25 shadow-[0_2px_10px_rgba(37,99,235,0.35)]">
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path d="M10 2L4 10H9L8 16L14 8H9L10 2Z" fill="url(#ts-foot-grad)" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                        <defs>
                          <linearGradient id="ts-foot-grad" x1="4" y1="2" x2="14" y2="16" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#93c5fd" />
                            <stop offset="100%" stopColor="#ffffff" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                  <div className="flex flex-col leading-none">
                    <div className="flex items-baseline">
                      <span className="font-black text-[18px] tracking-tight text-white">Tera</span>
                      <span className="font-black text-[18px] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] via-[#818cf8] to-[#a78bfa]">Stream</span>
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-[0.18em] text-[#3b82f6]/50 leading-none">Cloud Player</span>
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
                isViralDomain
                  ? { label: 'Viral Videos', to: '/home' }
                  : { label: 'Viral Videos', to: 'https://hub.terastream.xyz/', isExternal: true },
              ].map(link => (
                link.isExternal ? (
                  <a 
                    key={link.to}
                    href={link.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#64748b] hover:text-blue-400 transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5 font-medium group"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#334155] group-hover:bg-blue-400 transition-colors" />
                    {link.label}
                  </a>
                ) : (
                  <Link 
                    key={link.to}
                    to={link.to} 
                    className="text-xs text-[#64748b] hover:text-blue-400 transition-all duration-200 hover:translate-x-1 inline-flex items-center gap-1.5 font-medium group"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#334155] group-hover:bg-blue-400 transition-colors" />
                    {link.label}
                  </Link>
                )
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

        {/* Full-width Disclaimer Banner */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 pb-6">
          <div className="flex items-start sm:items-center gap-3 p-4 rounded-xl border border-white/[0.04] bg-white/[0.01] text-left">
            <div className="flex-shrink-0 mt-0.5 sm:mt-0">
              <Info className="w-4 h-4 text-amber-500/80 drop-shadow-[0_0_8px_rgba(245,158,11,0.25)]" />
            </div>
            <p className="text-[11px] text-[#64748b] leading-relaxed font-medium">
              <span className="text-amber-500/90 font-bold">Disclaimer:</span>{' '}
              {isViralPage ? (
                "TeraViralHub is a tool to browse publicly shared TeraBox links. We do not host or store any video files on our servers, all content is indexed directly from third-party publicly shared sources. Please use the service responsibly."
              ) : (
                "We do not host any content on our servers. This service serves solely as a tool to play and download publicly shared TeraBox links."
              )}
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-[#4b5563] font-medium">
            © {currentYear} {isViralPage ? 'TeraViral' : 'TeraStream'}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="text-[11px] text-[#4b5563] hover:text-[#94a3b8] cursor-pointer transition-colors font-medium">Terms of Service</Link>
            <Link to="/privacy" className="text-[11px] text-[#4b5563] hover:text-[#94a3b8] cursor-pointer transition-colors font-medium">Privacy Policy</Link>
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
