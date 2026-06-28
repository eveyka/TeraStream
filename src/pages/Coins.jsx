import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import { 
  Coins as CoinsIcon, Crown, Loader2, CheckCircle, ShieldAlert, Sparkles, 
  ArrowLeft, History, Calendar, PlusCircle, MinusCircle
} from 'lucide-react';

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

const Coins = () => {
  const navigate = useNavigate();
  const { user, updateProfileState, isGuest, settings } = useAuth();
  
  const [claimLoading, setClaimLoading] = useState(null);
  const [claimSuccess, setClaimSuccess] = useState(null);
  const [claimError, setClaimError] = useState(null);

  const [adLoading, setAdLoading] = useState(false);
  const [adTimer, setAdTimer] = useState(0);
  const [adMessage, setAdMessage] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (isGuest || !user) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <GlassCard className="max-w-md p-8 border border-white/5 text-center flex flex-col items-center gap-4 animate-fade-up" hover={false}>
          <CoinsIcon className="w-16 h-16 text-[#fbbf24] fill-[#fbbf24]/20 animate-pulse" />
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">Authentication Required</h2>
          <p className="text-xs text-brand-muted leading-relaxed">
            Please login or register an account to access the coins reward program and claim free premium memberships.
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="w-full mt-2 py-3 px-6 rounded-xl bg-[#fbbf24] hover:bg-[#d97706] text-black font-black text-xs uppercase tracking-wider transition-all select-none active:scale-[0.98] cursor-pointer"
          >
            Go to Login
          </button>
        </GlassCard>
      </div>
    );
  }

  const adsLink = settings?.adsLink || 'https://www.effectivecpmnetwork.com/x4kr5y2q5?key=4798267cd8dced9553dc4fe01d46a87f';
  const watchCountToEarn = settings?.watchCountToEarn || 3;
  const coinsRewardAmount = settings?.coinsRewardAmount || 5;
  const adWatchCount = user?.adWatchCount || 0;

  // Format and sort history by date desc
  const historyList = user.coinHistory 
    ? [...user.coinHistory].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    : [];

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
        // Sync profile state with new coins, ad count and new coinHistory item
        const updatedUser = {
          ...user,
          coins: res.data.coins,
          adWatchCount: res.data.adWatchCount
        };
        // Instantly append history locally to reflect update
        if (res.data.rewarded) {
          const newHistoryItem = {
            type: 'earn_ad',
            amount: coinsRewardAmount,
            timestamp: new Date().toISOString()
          };
          updatedUser.coinHistory = user.coinHistory 
            ? [...user.coinHistory, newHistoryItem] 
            : [newHistoryItem];
        }
        updateProfileState(updatedUser);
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
    <div className="w-full max-w-7xl mx-auto px-4 py-8 select-none animate-fadeIn">
      {/* Header Bar */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="p-2.5 rounded-2xl bg-white/5 border border-white/5 text-[#94a3b8] hover:text-white hover:bg-white/10 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="text-left">
          <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider">Coins &amp; Rewards Program</h1>
          <p className="text-xs text-brand-muted mt-0.5">Watch sponsor ads, play videos, and claim free premium packages</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Earning Dashboard & Claims */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Balance & Watch Ads Box */}
          <GlassCard className="border border-white/5 p-6 rounded-3xl" hover={false}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5 mb-6">
              <div className="flex flex-col text-left">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Coins Balance</h3>
                <p className="text-xs text-brand-muted mt-0.5">Your currently accumulated coins ready to be exchanged</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#fbbf24] font-black bg-[#fbbf24]/10 px-4 py-2.5 rounded-2xl border border-[#fbbf24]/20 w-fit select-none shadow-sm animate-pulse">
                <CoinsIcon className="w-5 h-5 fill-[#fbbf24]" />
                <span>{user.coins || 0} Coins</span>
              </div>
            </div>

            {/* Watch Ads Module */}
            <div className="p-5 rounded-2xl border border-blue-500/20 bg-blue-600/5 text-left flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span>Sponsor Ads Coins Pool</span>
                </h4>
                <p className="text-[11px] text-brand-muted font-semibold leading-relaxed max-w-md">
                  Watch sponsor ads to earn free coins! Complete <span className="text-[#fbbf24]">{watchCountToEarn} ads</span> to earn <span className="text-[#fbbf24] font-black">{coinsRewardAmount} Coins</span> instantly.
                </p>
                <div className="text-[10px] text-zinc-500 mt-2 font-bold uppercase tracking-wider flex items-center gap-1.5 select-none">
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
                  <span className={`text-[10px] font-black mt-3.5 inline-block p-2 rounded-lg ${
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
                className={`shrink-0 w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all select-none border flex items-center justify-center gap-2 ${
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
                  <span>Watch Ad &amp; Earn</span>
                )}
              </button>
            </div>
          </GlassCard>

          {/* Premium Claims Package Grid */}
          <GlassCard className="border border-white/5 p-6 rounded-3xl" hover={false}>
            <div className="flex flex-col text-left border-b border-white/5 pb-4 mb-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Redeem Premium Packages</h3>
              <p className="text-xs text-brand-muted mt-0.5">Exchange your coins for free ad-free VIP premium memberships</p>
            </div>

            {claimSuccess && (
              <div className="mb-6 p-4 rounded-xl bg-brand-success/15 border border-brand-success/30 text-brand-success text-xs flex items-center gap-2.5 font-semibold animate-fadeIn">
                <CheckCircle className="w-5 h-5 flex-shrink-0 text-brand-success" />
                <span>{claimSuccess}</span>
              </div>
            )}

            {claimError && (
              <div className="mb-6 p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs flex items-center gap-2.5 font-semibold animate-fadeIn">
                <ShieldAlert className="w-5 h-5 flex-shrink-0 text-brand-error" />
                <span>{claimError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {rewards.map(reward => {
                const hasEnough = (user.coins || 0) >= reward.coins;
                return (
                  <div 
                    key={reward.id} 
                    className={`flex flex-row md:flex-col items-center justify-between md:justify-center p-4 md:p-6 rounded-2xl border bg-[#0d0f12]/30 transition-all duration-300 gap-4 md:gap-0 ${
                      hasEnough 
                        ? 'border-[#fbbf24]/30 hover:border-[#fbbf24]/60 hover:bg-[#16181d]/40' 
                        : 'border-white/5 opacity-80'
                    }`}
                  >
                    <div className="flex items-center md:flex-col gap-3.5 md:gap-0 md:text-center">
                      <div className={`p-3 md:p-4 rounded-xl md:rounded-2xl md:mb-3.5 ${hasEnough ? 'bg-[#fbbf24]/10 text-[#fbbf24] shadow-md shadow-[#fbbf24]/5' : 'bg-white/5 text-zinc-500'}`}>
                        <Crown className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                      </div>
                      <div className="flex flex-col items-start md:items-center text-left md:text-center">
                        <span className="text-white font-extrabold text-xs md:text-sm tracking-wide">{reward.label}</span>
                        <div className="flex items-center gap-1 mt-1 md:mt-2 text-[10px] md:text-xs text-[#fbbf24] font-black">
                          <CoinsIcon className="w-3 h-3 md:w-3.5 md:h-3.5 fill-[#fbbf24]" />
                          <span>{reward.coins} Coins</span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleClaim(reward.id)}
                      disabled={claimLoading !== null || !hasEnough}
                      className={`w-auto md:w-full mt-0 md:mt-4 py-2.5 px-4 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all select-none border ${
                        hasEnough 
                          ? 'bg-[#fbbf24] border-[#fbbf24] hover:bg-[#d97706] hover:border-[#d97706] text-black cursor-pointer shadow-md shadow-amber-500/5 active:scale-[0.98]' 
                          : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {claimLoading === reward.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <span>Claim Package</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Guide Card */}
          <GlassCard className="border border-white/5 p-6 rounded-3xl" hover={false}>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>Guidelines to Earn Coins</span>
            </h4>
            <ul className="text-[11px] md:text-xs text-brand-muted space-y-2.5 list-disc pl-4 font-semibold leading-relaxed text-left">
              <li>
                Paste any new TeraBox video URL in the search bar and watch it to earn <span className="text-[#fbbf24]">1 Coin</span>.
              </li>
              <li>
                The video must play and must not have been watched/uploaded by other users previously.
              </li>
              <li>
                Watch sponsor ads using the button above to get coins. Watch <span className="text-[#fbbf24]">{watchCountToEarn} ads</span> to earn <span className="text-[#fbbf24]">{coinsRewardAmount} Coins</span>.
              </li>
            </ul>
          </GlassCard>
        </div>

        {/* Right Column: Coins History Log */}
        <div className="flex flex-col gap-6">
          <GlassCard className="border border-white/5 p-6 rounded-3xl h-full flex flex-col" hover={false}>
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
              <History className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Coins &amp; Claims History</h3>
            </div>

            {historyList.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-brand-muted italic text-xs min-h-[300px]">
                No coin transactions recorded yet. Start watching videos or ads to earn coins!
              </div>
            ) : (
              <div className="flex-grow overflow-y-auto max-h-[600px] flex flex-col gap-3 pr-1 custom-scrollbar">
                {historyList.map((item, idx) => {
                  const isEarn = item.type.startsWith('earn');
                  const isAd = item.type === 'earn_ad';
                  const dateStr = new Date(item.timestamp).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-2xl border text-left flex items-start justify-between gap-3 animate-fade-up ${
                        isEarn 
                          ? 'border-emerald-500/10 bg-emerald-500/[0.02]' 
                          : 'border-amber-500/10 bg-amber-500/[0.02]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                          isEarn ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {isEarn ? <PlusCircle className="w-4 h-4" /> : <MinusCircle className="w-4 h-4" />}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-white text-xs font-black tracking-wide leading-tight truncate">
                            {isEarn 
                              ? isAd ? 'Sponsor Ad View' : 'Video Watch Reward'
                              : `Redeemed Premium: ${item.planName || 'VIP Pack'}`
                            }
                          </span>
                          
                          {/* If it's a video reward, show video title details */}
                          {item.type === 'earn_video' && item.videoTitle && (
                            <span className="text-[10px] text-zinc-400 font-semibold truncate mt-0.5 italic">
                              "{item.videoTitle}"
                            </span>
                          )}

                          <span className="text-[9px] text-brand-muted font-bold mt-1.5 flex items-center gap-1">
                            <Calendar className="w-2.5 h-2.5 text-zinc-500" />
                            <span>{dateStr}</span>
                          </span>
                        </div>
                      </div>
                      <div className={`shrink-0 text-xs font-black flex items-center gap-0.5 px-2 py-1 rounded-lg ${
                        isEarn ? 'text-emerald-400 bg-emerald-500/5' : 'text-amber-400 bg-amber-500/5'
                      }`}>
                        <span>{isEarn ? '+' : '-'}{item.amount}</span>
                        <CoinsIcon className="w-3 h-3 fill-current mt-[1px]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>

      </div>
    </div>
  );
};

export default Coins;
