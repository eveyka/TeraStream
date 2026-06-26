import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Play } from 'lucide-react';

const Splash = () => {
  const { isLoggedIn, loading } = useAuth();
  const navigate = useNavigate();

  const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                        window.location.hostname.includes('teraviralhub') || 
                        (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                        window.location.search.includes('domain=viral');

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        if (isLoggedIn || isViralDomain) {
          navigate('/home');
        } else {
          navigate('/landing');
        }
      }, 2000); // 2 seconds delay

      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, loading, navigate, isViralDomain]);

  return (
    <div className="fixed inset-0 z-50 bg-brand-bg flex flex-col items-center justify-center gap-6">
      {/* Glow Backdrops */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full glow-overlay-pink filter blur-3xl opacity-60"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full glow-overlay-purple filter blur-3xl opacity-60"></div>

      <div className="relative flex flex-col items-center gap-4 animate-bounce">
        <div className="bg-gradient-to-tr from-brand-primary to-brand-secondary p-5 rounded-3xl shadow-xl shadow-brand-primary/20 flex items-center justify-center">
          <Play className="fill-white text-white w-14 h-14 translate-x-0.5" />
        </div>
      </div>

      <div className="relative text-center">
        <h1 className="text-3xl md:text-4xl font-black tracking-widest text-white leading-tight">
          Tera<span className="text-brand-primary">Stream</span>
        </h1>
        <p className="text-xs md:text-sm text-brand-muted tracking-wider mt-2 font-medium">
          PREMIUM VIDEO UTILITY
        </p>
      </div>

      {/* Modern Loader bar */}
      <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden mt-6 relative border border-white/5">
        <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: '40%' }}></div>
      </div>

      <style>{`
        @keyframes loading {
          0% { left: -40%; }
          50% { left: 100%; }
          100% { left: 100%; }
        }
      `}</style>
    </div>
  );
};

export default Splash;
