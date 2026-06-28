import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import GlassCard from '../../components/ui/GlassCard';
import { Coins, Crown, Loader2, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';
import CoinRewardAnimation from './CoinRewardAnimation';

const checkAdBlocker = async () => {
  try {
    const urls = [
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
      'https://pl29750234.effectivecpmnetwork.com/c134acd57478c293cb6f381c3d52352d/invoke.js'
    ];
    const checks = await Promise.all(
      urls.map(url =>
        fetch(url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
          .then(() => false)
          .catch(() => true)
      )
    );
    return checks.some(isBlocked => isBlocked);
  } catch (_) {
    return true;
  }
};

const CoinsRewardWidget = () => {
  const { user, updateProfileState, isGuest, settings } = useAuth();
  const [claimLoading, setClaimLoading] = useState(null);
  const [claimSuccess, setClaimSuccess] = useState(null);
  const [claimError, setClaimError] = useState(null);

  const [adLoading, setAdLoading] = useState(false);
  const [adTimer, setAdTimer] = useState(0);
  const [adMessage, setAdMessage] = useState(null);
  const [showCoinAnim, setShowCoinAnim] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (isGuest || !user) return null;

  const adsLink = settings?.adsLink || 'https://www.effectivecpmnetwork.com/x4kr5y2q5?key=4798267cd8dced9553dc4fe01d46a87f';
  const watchCountToEarn = settings?.watchCountToEarn || 3;
  const coinsRewardAmount = settings?.coinsRewardAmount || 5;
  const adWatchCount = user?.adWatchCount || 0;

  const rewards = [
    { id: '1day', coins: 10, days: 1, label: '1 Day Premium' },
    { id: '7days', coins: 50, days: 7, label: '7 Days Premium' },
    { id: '30days', coins: 100, days: 30, label: '30 Days Premium' }
  ];

  const handleClaim = async (claimType) => {
    setClaimLoading(claimType);
    setClaimSuccess(null);
    setClaimError(null);

    try {
      const res = await api.post('/users/claim-premium', { claimType });
      if (res.data.status === 'success') {
        updateProfileState(res.data.data);
        setClaimSuccess(`Successfully claimed premium! Your plan is now active.`);
        setTimeout(() => setClaimSuccess(null), 5000);
      }
    } catch (err) {
      setClaimError(err.response?.data?.message || 'Failed to claim premium reward.');
      setTimeout(() => setClaimError(null), 5000);
    } finally {
      setClaimLoading(null);
    }
  };

  const handleWatchAd = async () => {
    if (adLoading || adTimer > 0) return;

    setAdLoading(true);
    setAdMessage(null);

    // Run ad blocker check before opening ad
    const isAdBlockerActive = await checkAdBlocker();
    if (isAdBlockerActive) {
      setAdMessage({
        type: 'error',
        text: '⚠️ Ad Blocker Detected! Please disable your Ad Blocker (and Brave Shield if using Brave browser) to earn premium coins, then try again.'
      });
      setAdLoading(false);
      return;
    }

    // Open Smartlink ad
    window.open(adsLink, '_blank');

    let timeLeft = 15;
    setAdTimer(timeLeft);

    timerRef.current = setInterval(() => {
      timeLeft -= 1;
      setAdTimer(timeLeft);
      if (timeLeft <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        recordAdWatch();
      }
    }, 1000);
  };

  const recordAdWatch = async () => {
    try {
      const res = await api.post('/users/claim-ad-reward');
      if (res.data.status === 'success') {
        // Sync profile state with new coins and ad count
        updateProfileState({
          ...user,
          coins: res.data.coins,
          adWatchCount: res.data.adWatchCount
        });
        if (res.data.rewarded) {
          setShowCoinAnim(true);
        }
        setAdMessage({
          type: res.data.rewarded ? 'success' : 'info',
          text: res.data.message
        });
      }
    } catch (err) {
      setAdMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to record ad view. Try again.'
      });
    } finally {
      setAdLoading(false);
    }
  };

  return (
    <GlassCard className="border border-white/5 p-6 rounded-3xl" hover={false}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
        <div className="flex flex-col text-left">
          <h3 className="text-md font-bold text-white uppercase tracking-wider">
            Claim Free Premium with Coins
          </h3>
          <p className="text-xs text-brand-muted mt-1 font-semibold">
            Exchange your earned coins to get free premium ad-free access
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#fbbf24] font-black bg-[#fbbf24]/10 px-3.5 py-2 rounded-xl border border-[#fbbf24]/20 w-fit self-start sm:self-center select-none shadow-sm">
          <Coins className="w-4 h-4 fill-[#fbbf24] animate-pulse" />
          <span>{user.coins || 0} Coins</span>
        </div>
      </div>

      {claimSuccess && (
        <div className="mb-6 p-4 rounded-xl bg-brand-success/15 border border-brand-success/30 text-brand-success text-xs flex items-center gap-2.5 font-semibold">
          <CheckCircle className="w-5 h-5 flex-shrink-0 text-brand-success" />
          <span>{claimSuccess}</span>
        </div>
      )}

      {claimError && (
        <div className="mb-6 p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs flex items-center gap-2.5 font-semibold">
          <ShieldAlert className="w-5 h-5 flex-shrink-0 text-brand-error" />
          <span>{claimError}</span>
        </div>
      )}

      <div className="flex flex-col sm:grid sm:grid-cols-3 gap-4.5">
        {rewards.map(reward => {
          const hasEnough = (user.coins || 0) >= reward.coins;
          return (
            <div 
              key={reward.id} 
              className={`flex sm:flex-col items-center justify-between sm:justify-center p-3 sm:p-5 rounded-2xl border bg-[#0d0f12]/30 transition-all duration-300 gap-3 sm:gap-0 ${
                hasEnough 
                  ? 'border-[#fbbf24]/30 hover:border-[#fbbf24]/60 hover:bg-[#16181d]/40' 
                  : 'border-white/5 opacity-80'
              }`}
            >
              <div className="flex items-center sm:flex-col gap-3 sm:gap-0 sm:text-center">
                <div className={`p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl sm:mb-3 ${hasEnough ? 'bg-[#fbbf24]/10 text-[#fbbf24] shadow-md shadow-[#fbbf24]/5' : 'bg-white/5 text-zinc-500'}`}>
                  <Crown className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                </div>
                <div className="flex flex-col items-start sm:items-center text-left sm:text-center">
                  <span className="text-white font-extrabold text-xs sm:text-sm tracking-wide">{reward.label}</span>
                  <div className="flex items-center gap-1 mt-1 sm:mt-2 text-[10px] sm:text-xs text-[#fbbf24] font-black">
                    <Coins className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#fbbf24]" />
                    <span>{reward.coins} Coins</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={() => handleClaim(reward.id)}
                disabled={claimLoading !== null || !hasEnough}
                className={`w-auto sm:w-full py-2 sm:py-2.5 px-4 sm:px-3 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all select-none border ${
                  hasEnough 
                    ? 'bg-[#fbbf24] border-[#fbbf24] hover:bg-[#d97706] hover:border-[#d97706] text-black cursor-pointer shadow-md shadow-amber-500/5 active:scale-[0.98]' 
                    : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                }`}
              >
                {claimLoading === reward.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <span>Claim Reward</span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Watch Ads section */}
      <div className="mt-8 p-5 rounded-2xl border border-blue-500/20 bg-blue-600/5 text-left flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse animate-float-med" />
            <span>Watch Ads & Get Free Coins!</span>
          </h4>
          <p className="text-[11px] text-brand-muted font-semibold leading-relaxed max-w-md">
            Watch sponsors ads to earn free coins! Watch <span className="text-[#fbbf24]">{watchCountToEarn} ads</span> to earn <span className="text-[#fbbf24] font-black">{coinsRewardAmount} Coins</span> instantly.
          </p>
          <div className="text-[10px] text-zinc-500 mt-1.5 font-bold uppercase tracking-wider flex items-center gap-1.5 select-none">
            <span>Progress:</span>
            <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300" 
                style={{ width: `${Math.min(100, (adWatchCount / watchCountToEarn) * 100)}%` }}
              />
            </div>
            <span className="text-[#fbbf24]">{adWatchCount} / {watchCountToEarn} Ads</span>
          </div>
          {adMessage && (
            <span className={`text-[10px] font-black mt-2.5 inline-block p-2 rounded-lg ${
              adMessage.type === 'success' 
                ? 'bg-brand-success/10 border border-brand-success/20 text-brand-success' 
                : adMessage.type === 'error' 
                  ? 'bg-brand-error/10 border border-brand-error/20 text-brand-error' 
                  : 'bg-cyan-400/10 border border-cyan-400/20 text-cyan-400'
            }`}>
              {adMessage.text}
            </span>
          )}
        </div>

        <button
          onClick={handleWatchAd}
          disabled={adLoading}
          className={`shrink-0 w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all select-none border flex items-center justify-center gap-2 ${
            adLoading 
              ? 'bg-blue-600/20 border-blue-500/30 text-blue-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-transparent text-white cursor-pointer active:scale-95 shadow-md shadow-blue-500/10'
          }`}
        >
          {adLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
              <span>Verifying ad ({adTimer}s)...</span>
            </>
          ) : (
            <span>Watch Ad & Earn</span>
          )}
        </button>
      </div>

      {/* How to Earn Coins Info Guide */}
      <div className="mt-6 pt-4 border-t border-white/5 text-left">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#fbbf24] animate-pulse" />
          <span>How to Earn Coins?</span>
        </h4>
        <ul className="text-[10px] sm:text-xs text-brand-muted space-y-1.5 list-disc pl-4 font-semibold leading-relaxed">
          <li>
            Paste any new TeraBox video URL in the search bar and watch it to earn <span className="text-[#fbbf24]">1 Coin</span>. 
          </li>
          <li>
            The video must play and must not have been watched/uploaded by other users previously. 
          </li>
          <li>
            Watch ads using the button above to get coins. Watch <span className="text-[#fbbf24]">{watchCountToEarn} ads</span> to earn <span className="text-[#fbbf24]">{coinsRewardAmount} Coins</span>.
          </li>
        </ul>
      </div>
      <CoinRewardAnimation 
        show={showCoinAnim} 
        onClose={() => setShowCoinAnim(false)} 
        earnedAmount={coinsRewardAmount} 
        totalCoins={user?.coins} 
      />
    </GlassCard>
  );
};

export default CoinsRewardWidget;
