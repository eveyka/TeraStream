import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import GlassCard from '../../components/ui/GlassCard';
import { Coins, Crown, Loader2, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';

const CoinsRewardWidget = () => {
  const { user, updateProfileState, isGuest } = useAuth();
  const [claimLoading, setClaimLoading] = useState(null);
  const [claimSuccess, setClaimSuccess] = useState(null);
  const [claimError, setClaimError] = useState(null);

  if (isGuest || !user) return null;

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

      {/* How to Earn Coins Info Guide */}
      <div className="mt-6 pt-4 border-t border-white/5 text-left">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#fbbf24] animate-pulse" />
          <span>How to Earn Coins? (सिक्के कैसे कमाएं?)</span>
        </h4>
        <ul className="text-[10px] sm:text-xs text-brand-muted space-y-1.5 list-disc pl-4 font-semibold leading-relaxed">
          <li>
            Paste any new TeraBox video URL in the search bar and watch it to earn <span className="text-[#fbbf24]">1 Coin</span>. 
            <span className="text-zinc-500 block sm:inline sm:ml-1">(सर्च बार में कोई भी नया TeraBox वीडियो लिंक पेस्ट करके प्ले करें, आपको 1 सिक्का मिलेगा।)</span>
          </li>
          <li>
            The video must play and must not have been watched/uploaded by other users previously. 
            <span className="text-zinc-500 block sm:inline sm:ml-1">(वीडियो प्ले होना चाहिए और वह पहले से किसी अन्य यूजर द्वारा देखा गया नहीं होना चाहिए।)</span>
          </li>
        </ul>
      </div>
    </GlassCard>
  );
};

export default CoinsRewardWidget;
