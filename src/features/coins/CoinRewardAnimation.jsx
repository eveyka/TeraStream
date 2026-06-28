import React, { useEffect, useState } from 'react';
import { Coins, Sparkles, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CoinRewardAnimation = ({ show, onClose, earnedAmount = 1, totalCoins }) => {
  const navigate = useNavigate();
  const [floaters, setFloaters] = useState([]);

  useEffect(() => {
    if (show) {
      // Generate random floaters for the floating coin animation effect
      const items = Array.from({ length: 5 }).map((_, i) => ({
        id: i,
        left: 20 + Math.random() * 60, // percentage across screen
        delay: i * 0.25, // staggered animation delay
        scale: 0.8 + Math.random() * 0.4,
      }));
      setFloaters(items);
    } else {
      setFloaters([]);
    }
  }, [show]);

  if (!show) return null;

  return (
    <>
      {/* ── Floating Coins & +1 Badges Upward Animation Layer ── */}
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {floaters.map((f) => (
          <div
            key={f.id}
            className="absolute bottom-20 animate-coin-float flex items-center gap-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-slate-950 font-black text-xs md:text-sm px-3 py-1.5 rounded-full shadow-[0_0_25px_rgba(251,191,36,0.8)] border border-yellow-200 select-none"
            style={{
              left: `${f.left}%`,
              animationDelay: `${f.delay}s`,
              transform: `scale(${f.scale})`,
            }}
          >
            <Coins className="w-4 h-4 fill-slate-950 animate-spin" style={{ animationDuration: '2s' }} />
            <span>+{earnedAmount} COIN</span>
          </div>
        ))}
      </div>

      {/* ── Interactive Premium Glassmorphic Pop-up Alert ── */}
      <div className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-[400px] z-[100] animate-coin-pop select-none">
        {/* Glow backdrop aura */}
        <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-amber-500/30 via-yellow-400/20 to-amber-600/30 blur-xl opacity-80 animate-pulse-slow" />

        <div className="relative bg-[#0d0f17]/95 backdrop-blur-2xl border border-amber-400/40 text-white rounded-2xl p-4 md:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(251,191,36,0.25)] flex flex-col gap-3.5 overflow-hidden">
          
          {/* Decorative Sparkle Accents */}
          <Sparkles className="absolute top-2 right-10 w-4 h-4 text-amber-300/40 animate-pulse" />
          <Sparkles className="absolute bottom-3 left-4 w-3 h-3 text-yellow-400/30 animate-pulse" />

          {/* Top Row: Coin Icon + Text Details */}
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Glowing 3D Spin Coin Icon Badge */}
              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 p-0.5 shadow-lg shrink-0 animate-gold-ring">
                <div className="w-full h-full rounded-[14px] bg-[#16130b] flex items-center justify-center border border-amber-300/30">
                  <Coins className="w-6 h-6 text-amber-400 fill-amber-400/30 animate-coin-spin" />
                </div>
              </div>

              <div className="flex flex-col text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-amber-300">
                    Reward Claimed! 🎉
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-white mt-1 leading-tight flex items-center gap-1">
                  <span>+{earnedAmount} Premium Coin Earned</span>
                </h4>
                <p className="text-[11px] text-zinc-400 font-medium leading-snug mt-0.5">
                  Earned for watching a new TeraBox video.
                </p>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer shrink-0 border border-white/5"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Bar: Live Balance & Quick Action */}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-amber-200/90 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Balance: <strong className="text-white font-black">{totalCoins ?? '—'} Coins</strong></span>
            </div>

            <button
              onClick={() => {
                onClose();
                navigate('/coins');
              }}
              className="flex items-center gap-1 text-[11px] font-black text-amber-300 hover:text-yellow-200 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer group"
            >
              <span>Use Coins</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CoinRewardAnimation;
