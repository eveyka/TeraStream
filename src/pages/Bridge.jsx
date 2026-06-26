import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Flame } from 'lucide-react';

const Bridge = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    const target = searchParams.get('target');
    const token = searchParams.get('token');
    const user = searchParams.get('user');

    const handleBridge = async () => {
      // Case A: Receiving token and user details from the other domain
      if (token && user) {
        try {
          localStorage.setItem('token', token);
          localStorage.setItem('user', user);
          
          // Force page reload to sync state with new token
          window.location.href = '/home';
        } catch (err) {
          console.error('[Bridge] Failed to process received auth data:', err);
          navigate('/home');
        }
        return;
      }

      // Case B: Sending token and user details to target domain
      if (target) {
        const localToken = localStorage.getItem('token');
        const localUser = localStorage.getItem('user');

        if (localToken && localUser) {
          // Redirect to target's bridge endpoint with query parameters
          const cleanTarget = target.replace(/\/$/, '');
          window.location.replace(
            `${cleanTarget}/bridge?token=${encodeURIComponent(localToken)}&user=${encodeURIComponent(localUser)}`
          );
        } else {
          // No active session, redirect back to target home
          const cleanTarget = target.replace(/\/$/, '');
          window.location.replace(`${cleanTarget}/home`);
        }
        return;
      }

      // Default: Redirect to home if accessed directly with no parameters
      navigate('/home');
    };

    // Small delay to let animations play and give a premium feel
    const timer = setTimeout(handleBridge, 1500);
    return () => clearTimeout(timer);
  }, [searchParams, navigate]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 relative overflow-hidden bg-[#080a10]">
      {/* Glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-blue-600/10 filter blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-purple-600/10 filter blur-[80px] pointer-events-none" />

      <div className="relative flex flex-col items-center gap-6 max-w-sm w-full">
        {/* Animated Handshake Visual */}
        <div className="relative flex items-center justify-center w-24 h-24">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-blue-500/30 animate-[spin_20s_linear_infinite]" />
          <div className="absolute inset-2 rounded-full border border-purple-500/20 animate-[spin_10s_linear_infinite_reverse]" />
          
          <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center border border-white/10 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white">
              <path d="M10 2L4 10H9L8 16L14 8H9L10 2Z" fill="currentColor" />
            </svg>
          </div>
        </div>

        {/* Handshake Details */}
        <div className="flex flex-col gap-2 relative z-10">
          <h2 className="text-xl font-black text-white tracking-wider uppercase">Secure Handshake</h2>
          <p className="text-xs text-brand-primary font-black tracking-widest uppercase animate-pulse">
            Generating Authentication Bridge...
          </p>
        </div>

        {/* Premium domains bridge animation */}
        <div className="flex items-center gap-4 w-full px-8 mt-4 relative z-10">
          <div className="flex-1 py-3 px-4 rounded-xl bg-white/[0.03] border border-white/5 text-[10px] font-bold text-slate-400 truncate">
            {window.location.hostname}
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            <div className="w-8 h-[1px] bg-gradient-to-r from-blue-500 to-purple-500" />
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping" />
          </div>
          <div className="flex-1 py-3 px-4 rounded-xl bg-white/[0.03] border border-white/5 text-[10px] font-bold text-slate-400 truncate">
            {searchParams.get('target') ? new URL(searchParams.get('target')).hostname : 'Target Domain'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bridge;
