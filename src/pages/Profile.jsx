import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { User, Calendar, ShieldCheck, Play, Download, Save, CheckCircle, Crown, Coins, LogOut, ArrowRight, Zap } from 'lucide-react';

const Profile = () => {
  const { user, updateProfileState, isGuest, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [username, setUsername] = useState(user?.username || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) {
      await logout();
      navigate('/');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (isGuest) return;

    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await api.put('/users/profile', { username, avatarUrl });
      if (res.data.status === 'success') {
        updateProfileState(res.data.data);
        setSuccessMsg('Profile updated successfully.');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const getJoinedDate = () => {
    if (!user || !user.joinedAt) return 'N/A';
    const date = user.joinedAt?._seconds 
      ? new Date(user.joinedAt._seconds * 1000) 
      : new Date(user.joinedAt);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getDaysRemaining = () => {
    if (!user || !user.premiumPlan) return null;
    if (!user.premiumPlan.expiresAt) return 'Lifetime';
    
    const expiryDate = new Date(
      user.premiumPlan.expiresAt._seconds 
        ? user.premiumPlan.expiresAt._seconds * 1000 
        : user.premiumPlan.expiresAt
    );
    
    if (isNaN(expiryDate.getTime())) return 'Lifetime';
    if (expiryDate.getFullYear() > 2100) return 'Lifetime';
    
    const currentDate = new Date();
    const diffTime = expiryDate.getTime() - currentDate.getTime();
    if (diffTime <= 0) return 'Expired';
    
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} Days`;
  };

  // Dynamic styling based on role
  const isPremium = user?.role === 'premium';
  
  const roleColors = {
    bgGlow: isAdmin ? 'bg-cyan-500' : isPremium ? 'bg-amber-500' : 'bg-purple-500',
    bannerGradient: isAdmin ? 'bg-gradient-to-r from-[#083344] via-[#06b6d4] to-[#083344]' 
                   : isPremium ? 'bg-gradient-to-r from-[#451a03] via-[#fbbf24] to-[#451a03]' 
                   : 'bg-gradient-to-r from-[#1e1b4b] via-[#a855f7] to-[#1e1b4b]',
    avatarBorder: isAdmin ? 'border-cyan-500' : isPremium ? 'border-amber-400' : 'border-purple-500',
    badgeColor: isAdmin ? 'bg-cyan-500' : isPremium ? 'bg-amber-500' : 'bg-zinc-700',
    RoleIcon: isAdmin ? ShieldCheck : isPremium ? Crown : User,
    badgeLabel: isAdmin ? 'ADMIN' : isPremium ? 'PREMIUM' : 'FREE',
    shadowColor: isAdmin ? 'shadow-cyan-500/50' : isPremium ? 'shadow-amber-500/50' : 'shadow-purple-500/50'
  };

  const RoleIcon = roleColors.RoleIcon;

  return (
    <div className="max-w-4xl mx-auto md:px-6 pb-20 md:py-10 flex flex-col relative min-h-screen">
      {/* Background Ambient Glow */}
      <div className={`absolute top-0 left-0 w-full h-96 opacity-[0.15] filter blur-[100px] pointer-events-none rounded-full ${roleColors.bgGlow}`} />

      {/* COVER BANNER & AVATAR SECTION */}
      <div className="relative mb-16 md:mb-20">
        {/* Cover Banner */}
        <div className={`h-36 md:h-48 w-full rounded-b-[40px] md:rounded-[40px] overflow-hidden relative shadow-[0_10px_40px_rgba(0,0,0,0.5)] ${roleColors.bannerGradient}`}>
          {/* Glass/Grid Overlay on Banner */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 pointer-events-none" />
          
          {/* Action Center - Top Right */}
          <div className="absolute top-4 right-4 md:top-6 md:right-6 flex items-center gap-2.5 z-10">
            {isAdmin && (
              <button onClick={() => navigate('/admin')} className="p-2 md:px-4 md:py-2 rounded-full bg-black/30 backdrop-blur-xl border border-white/20 text-white hover:bg-cyan-500/40 hover:border-cyan-400 transition-all flex items-center gap-2 active:scale-95 shadow-lg">
                <ShieldCheck className="w-4 h-4 md:w-4.5 md:h-4.5" />
                <span className="hidden md:inline text-[10px] font-black tracking-widest uppercase">Admin</span>
              </button>
            )}
            <button onClick={handleLogout} className="p-2 md:px-4 md:py-2 rounded-full bg-black/30 backdrop-blur-xl border border-white/20 text-red-400 hover:bg-red-500/40 hover:text-white hover:border-red-500 transition-all flex items-center gap-2 active:scale-95 shadow-lg">
              <LogOut className="w-4 h-4 md:w-4.5 md:h-4.5" />
              <span className="hidden md:inline text-[10px] font-black tracking-widest uppercase">Logout</span>
            </button>
          </div>
        </div>

        {/* Floating Avatar Container */}
        <div className="absolute -bottom-10 md:-bottom-14 left-6 md:left-12 flex items-end gap-4 z-20">
          <div className={`relative w-24 h-24 md:w-32 md:h-32 rounded-full p-1.5 bg-[#090b0f] border-2 ${roleColors.avatarBorder} shadow-2xl ${roleColors.shadowColor}`}>
            <img 
              src={user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username}`} 
              alt="Avatar" 
              className="w-full h-full rounded-full object-cover bg-[#13151a]" 
            />
            {/* Glowing Role Badge */}
            <div className={`absolute bottom-0 right-0 p-2 md:p-2.5 rounded-full ${roleColors.badgeColor} border-2 border-[#090b0f] shadow-lg flex items-center justify-center`}>
              <RoleIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
            </div>
          </div>
          <div className="mb-2 md:mb-4 flex flex-col drop-shadow-2xl">
            <h1 className="text-xl md:text-3xl font-black text-white leading-tight">{user?.username || 'Guest User'}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                isAdmin ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' : 
                isPremium ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 
                'bg-white/10 text-white/70 border-white/20'
              }`}>
                {roleColors.badgeLabel}
              </span>
              <span className="text-xs md:text-sm text-white/60 font-semibold truncate max-w-[150px] md:max-w-xs">{user?.email || 'No email registered'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="px-5 md:px-0 grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
         
         {/* LEFT COLUMN: Stats & Premium Card */}
         <div className="lg:col-span-1 flex flex-col gap-6">
            
            {/* Unified Stats Hub - Cyberpunk Glass Panel */}
            <div className="p-5 border border-white/10 bg-gradient-to-br from-white/[0.03] to-transparent backdrop-blur-2xl rounded-[32px] shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-row lg:flex-col justify-between lg:justify-start gap-4">
               {/* Streams */}
               <div className="flex flex-col items-center lg:items-start lg:flex-row lg:gap-4 flex-1">
                 <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-2 lg:mb-0 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                   <Play className="w-5 h-5 text-cyan-400 fill-cyan-400/20" />
                 </div>
                 <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                   <span className="text-2xl font-black text-white leading-none">{user?.stats?.streamsCount || 0}</span>
                   <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest mt-1">Streams</span>
                 </div>
               </div>

               {/* Divider for Mobile */}
               <div className="w-px h-12 bg-white/10 lg:w-full lg:h-px self-center" />

               {/* Downloads */}
               <div className="flex flex-col items-center lg:items-start lg:flex-row lg:gap-4 flex-1">
                 <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-2 lg:mb-0 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
                   <Download className="w-5 h-5 text-purple-400" />
                 </div>
                 <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                   <span className="text-2xl font-black text-white leading-none">{user?.stats?.downloadsCount || 0}</span>
                   <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest mt-1">Downloads</span>
                 </div>
               </div>

               {/* Divider for Mobile */}
               <div className="w-px h-12 bg-white/10 lg:w-full lg:h-px self-center" />

               {/* Coins */}
               <div className="flex flex-col items-center lg:items-start lg:flex-row lg:gap-4 flex-1">
                 <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-2 lg:mb-0 shadow-[0_0_15px_rgba(251,191,36,0.15)]">
                   <Coins className="w-5 h-5 text-amber-400 fill-amber-400/20" />
                 </div>
                 <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                   <span className="text-2xl font-black text-white leading-none">{user?.coins || 0}</span>
                   <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest mt-1">Coins</span>
                 </div>
               </div>
            </div>

            {/* Holographic Premium Card (if Premium) */}
            {isPremium && user?.premiumPlan && (
              <div className="relative p-6 rounded-[24px] overflow-hidden group shadow-[0_15px_40px_-10px_rgba(251,191,36,0.4)]">
                {/* Holographic Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#1a150b] via-[#3d2e08] to-[#1a150b]" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-20" />
                
                {/* Animated Hologram Line */}
                <div className="absolute top-0 -left-[100%] w-[50%] h-[200%] bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[45deg] group-hover:left-[200%] transition-all duration-1000" />
                
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <Crown className="w-8 h-8 text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
                    <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-400 text-[9px] font-black uppercase tracking-widest">
                      {user.premiumPlan.status || 'Active'}
                    </span>
                  </div>
                  
                  <div className="flex flex-col mt-2">
                    <span className="text-[10px] text-amber-200/60 font-bold uppercase tracking-widest">Subscription Plan</span>
                    <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500 uppercase tracking-widest drop-shadow-sm">
                      {user.premiumPlan.planName || 'PREMIUM'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-end mt-2">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-amber-200/50 font-bold uppercase tracking-widest mb-0.5">Expires</span>
                      <span className="text-xs font-black text-amber-100">{getDaysRemaining()}</span>
                    </div>
                    <div className="w-10 h-8 rounded bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-amber-400" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Joined Info */}
            <div className="flex items-center justify-center lg:justify-start gap-2.5 px-2 text-white/40">
              <Calendar className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Member Since {getJoinedDate()}</span>
            </div>
         </div>

         {/* RIGHT COLUMN: Settings Form & Coin Widget */}
         <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Coins Balance & Redirect Banner */}
            <div 
              onClick={() => navigate('/coins')}
              className="border border-[#fbbf24]/20 hover:border-[#fbbf24]/50 bg-[#16181d]/85 backdrop-blur-xl hover:bg-[#fbbf24]/[0.03] shadow-[0_0_15px_rgba(251,191,36,0.05)] hover:shadow-[0_0_30px_rgba(251,191,36,0.2)] rounded-3xl p-6 flex items-center justify-between cursor-pointer select-none transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#fbbf24]/5 via-transparent to-transparent pointer-events-none" />
              <div className="flex items-center gap-4 relative z-10 text-left">
                <div className="p-3.5 rounded-2xl bg-[#fbbf24]/10 text-[#fbbf24] shadow-md shadow-[#fbbf24]/5 group-hover:scale-105 transition-transform duration-300">
                  <Coins className="w-6 h-6 fill-current animate-pulse" />
                </div>
                <div className="flex flex-col">
                  <span className="text-white text-xs font-black uppercase tracking-wider text-left">Coins Rewards Program</span>
                  <span className="text-[11px] text-brand-muted font-semibold mt-0.5 text-left">Click to earn free coins, claim premium packages, and see your transaction history</span>
                  <span className="text-xs text-[#fbbf24] font-black mt-1.5 flex items-center gap-1 select-none">
                    <span>Balance: {user.coins || 0} Coins</span>
                  </span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#fbbf24] group-hover:bg-[#fcd34d] flex items-center justify-center text-black shrink-0 transition-all duration-300 shadow-md group-hover:shadow-[0_0_15px_rgba(251,191,36,0.5)] active:scale-95">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            {/* Settings Update Form */}
            <div className="p-6 md:p-8 border border-white/10 bg-[#090b0f]/60 backdrop-blur-2xl rounded-[32px] shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
                <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-brand-primary" />
                </div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">
                  Account Configuration
                </h3>
              </div>

              {successMsg && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleUpdate} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Display Username</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="w-5 h-5 text-white/30 group-focus-within:text-brand-primary transition-colors" />
                    </div>
                    <input
                      type="text"
                      required
                      disabled={isGuest}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter display name"
                      className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/10 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Avatar Image URL</label>
                  <div className="relative group">
                    <input
                      type="text"
                      disabled={isGuest}
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="Paste image URL..."
                      className="w-full px-4 py-4 bg-black/40 border border-white/10 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold transition-all shadow-inner"
                    />
                  </div>
                </div>

                {isGuest ? (
                  <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-amber-400 flex-shrink-0" />
                    <p className="text-xs text-amber-300/80 font-bold leading-relaxed">
                      Guest profile updating is restricted. Please register a free account to customize your profile and settings.
                    </p>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative mt-6 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 overflow-hidden transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(37,99,235,0.3)] disabled:opacity-50"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                    <Save className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                    <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </form>
            </div>
         </div>

      </div>
    </div>
  );
};

export default Profile;
