import React, { useState } from 'react';
import { isViralSubdomain } from '../config/subdomain';
import { Globe, RefreshCw } from 'lucide-react';

const SubdomainSimulator = () => {
  // Only render in development mode
  if (!import.meta.env.DEV) {
    return null;
  }

  const isViral = isViralSubdomain();
  const [activeMode, setActiveMode] = useState(isViral ? 'viral' : 'main');

  const toggleMode = () => {
    const nextMode = activeMode === 'main' ? 'viral' : 'main';
    localStorage.setItem('simulated_subdomain', nextMode);
    setActiveMode(nextMode);
    
    // Clear URL param if present so localStorage override wins cleanly
    const url = new URL(window.location.href);
    url.searchParams.delete('subdomain');
    window.history.replaceState({}, '', url.pathname + url.search);
    
    window.location.reload();
  };

  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[9999] flex flex-col items-end">
      <div className="bg-[#16181d] border border-white/10 rounded-2xl p-3 shadow-2xl backdrop-blur-md max-w-[240px] text-left flex flex-col gap-2 animate-bounce-slow">
        <div className="flex items-center gap-2 text-[10px] font-black text-brand-muted uppercase tracking-wider">
          <Globe className="w-3.5 h-3.5 text-[#3b82f6]" />
          <span>Domain Simulator</span>
        </div>
        
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] font-semibold text-[#94a3b8]">Current simulated domain:</span>
          <span className={`text-xs font-black ${activeMode === 'viral' ? 'text-[#ff2e93]' : 'text-[#3b82f6]'}`}>
            {activeMode === 'viral' ? 'viral.terastream.xyz' : 'terastream.xyz (Main)'}
          </span>
        </div>

        <button
          onClick={toggleMode}
          className={`w-full py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
            activeMode === 'viral'
              ? 'bg-[#3b82f6] text-white hover:bg-[#2563eb]'
              : 'bg-[#ff2e93] text-white hover:bg-[#ff1a7d]'
          }`}
        >
          <RefreshCw className="w-3 h-3" />
          <span>Switch to {activeMode === 'viral' ? 'Main Site' : 'TeraViral'}</span>
        </button>
      </div>
    </div>
  );
};

export default SubdomainSimulator;
