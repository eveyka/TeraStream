import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import CoinsRewardWidget from '@/features/coins/CoinsRewardWidget';
import api from '../services/api';
import { User, Calendar, ShieldCheck, Play, Download, Save, CheckCircle, Crown, Coins, LogOut } from 'lucide-react';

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
    // Handle timestamp vs ISO string
    const date = user.joinedAt?._seconds 
      ? new Date(user.joinedAt._seconds * 1000) 
      : new Date(user.joinedAt);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getDaysRemaining = () => {
    if (!user || !user.premiumPlan) return null;
    if (!user.premiumPlan.expiresAt) return 'Lifetime';
    
    // Parse expiry date
    const expiryDate = new Date(
      user.premiumPlan.expiresAt._seconds 
        ? user.premiumPlan.expiresAt._seconds * 1000 
        : user.premiumPlan.expiresAt
    );
    
    // Check if the date is invalid
    if (isNaN(expiryDate.getTime())) return 'Lifetime';

    // If it's a huge year (e.g. 9999 or far future), show Lifetime
    if (expiryDate.getFullYear() > 2100) return 'Lifetime';
    
    const currentDate = new Date();
    
    // Calculate difference in milliseconds
    const diffTime = expiryDate.getTime() - currentDate.getTime();
    if (diffTime <= 0) return 'Expired';
    
    // Calculate difference in days
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} ${diffDays === 1 ? 'Day' : 'Days'} Left`;
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col gap-8 relative">
      <div className="absolute top-1/4 right-1/4 w-80 h-80 glow-overlay-purple filter blur-3xl opacity-10"></div>

      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-black text-white">User Profile</h1>
        <p className="text-sm text-brand-muted">View account stats and update settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Avatar & Core info */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <GlassCard className="flex flex-col items-center text-center gap-4 border border-white/5" hover={false}>
            <div className="relative group">
              <img 
                src={user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username}`} 
                alt="Avatar" 
                className="w-24 h-24 rounded-full bg-brand-primary/10 border-2 border-brand-primary object-cover" 
              />
            </div>
            <div className="flex flex-col gap-1 mt-2">
              <h2 className="text-lg font-black text-white">{user?.username}</h2>
              <span className="text-xs text-brand-muted">{user?.email}</span>
            </div>
            
            {user?.role === 'premium' ? (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[9px] font-black bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-lg shadow-amber-500/20 border border-amber-300 animate-pulse tracking-widest select-none">
                <Crown className="w-3.5 h-3.5 fill-black" />
                <span>PREMIUM USER</span>
              </div>
            ) : user?.role === 'admin' ? (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[9px] font-black bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/20 border border-red-400 tracking-wider select-none">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>ADMIN</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[9px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700 tracking-wider select-none">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>FREE MEMBER</span>
              </div>
            )}
          </GlassCard>

          {/* Premium Subscription Card */}
          {user?.role === 'premium' && user?.premiumPlan && (
            <GlassCard className="flex flex-col gap-3 border border-[#fbbf24]/20 bg-[#1a150b]/40 text-sm" hover={false}>
              <div className="flex items-start gap-3">
                <Crown className="w-5 h-5 text-[#fbbf24] mt-0.5 fill-[#fbbf24]" />
                <div className="flex flex-col text-left w-full">
                  <span className="text-[10px] text-[#fbbf24] font-extrabold uppercase tracking-wider">Active Premium Plan</span>
                  <span className="text-white font-bold text-sm mt-0.5">{user.premiumPlan.planName || 'Premium Membership'}</span>
                  
                  <div className="flex flex-col gap-1.5 mt-3 text-xs text-zinc-400">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">{user.premiumPlan.status || 'Active'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Price Paid:</span>
                      <span className="text-white font-semibold">₹{user.premiumPlan.pricePaid || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Expires At:</span>
                      <span className="text-white font-semibold">
                        {user.premiumPlan.expiresAt 
                          ? new Date(user.premiumPlan.expiresAt._seconds ? user.premiumPlan.expiresAt._seconds * 1000 : user.premiumPlan.expiresAt).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#fbbf24]/10 pt-2 mt-1 items-center">
                      <span className="text-[#fbbf24] font-semibold">Time Remaining:</span>
                      <span className="text-[#fbbf24] font-black bg-[#fbbf24]/10 border border-[#fbbf24]/30 px-2 py-0.5 rounded text-[10px] tracking-wide select-none">
                        {getDaysRemaining()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Account Milestones */}
          <GlassCard className="flex flex-col gap-3 border border-white/5 text-sm" hover={false}>
            <div className="flex items-center gap-3 text-brand-muted">
              <Calendar className="w-4.5 h-4.5" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Member Since</span>
                <span className="text-white font-semibold mt-0.5">{getJoinedDate()}</span>
              </div>
            </div>
          </GlassCard>

          {/* Action Center */}
          <GlassCard className="flex flex-col gap-3 border border-white/5 text-sm" hover={false}>
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="w-full flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-2.5 px-4 rounded-xl text-xs font-black transition-colors cursor-pointer select-none"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>ADMIN PANEL</span>
              </button>
            )}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-[#ef4444]/15 hover:bg-[#ef4444]/25 border border-[#ef4444]/25 text-[#ef4444] py-2.5 px-4 rounded-xl text-xs font-black transition-colors cursor-pointer select-none"
            >
              <LogOut className="w-4 h-4" />
              <span>LOGOUT ACCOUNT</span>
            </button>
          </GlassCard>
        </div>

        {/* Right Side: Settings Form & Analytics Stats */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <GlassCard className="flex items-center gap-4 border border-white/5 py-4 px-6" hover={false}>
              <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-xl">
                <Play className="w-6 h-6 fill-brand-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Streams Logged</span>
                <span className="text-2xl font-black text-white mt-0.5">{user?.stats?.streamsCount || 0}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex items-center gap-4 border border-white/5 py-4 px-6" hover={false}>
              <div className="p-3 bg-brand-accent/10 text-brand-accent rounded-xl">
                <Download className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Downloads</span>
                <span className="text-2xl font-black text-white mt-0.5">{user?.stats?.downloadsCount || 0}</span>
              </div>
            </GlassCard>

            <GlassCard className="col-span-2 md:col-span-1 flex items-center gap-4 border border-[#fbbf24]/20 bg-[#fbbf24]/5 py-4 px-6" hover={false}>
              <div className="p-3 bg-[#fbbf24]/10 text-[#fbbf24] rounded-xl">
                <Coins className="w-6 h-6 fill-[#fbbf24]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Coins Balance</span>
                <span className="text-2xl font-black text-white mt-0.5">{user?.coins || 0}</span>
              </div>
            </GlassCard>
          </div>

          {/* Claim Free Premium with Coins */}
          <CoinsRewardWidget />

          {/* Settings update form */}
          <GlassCard className="border border-white/5" hover={false}>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3 mb-6">
              Update Profile Details
            </h3>

            {successMsg && (
              <div className="mb-6 p-4 rounded-xl bg-brand-success/15 border border-brand-success/30 text-brand-success text-sm flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-white uppercase tracking-wider">Display Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
                  <input
                    type="text"
                    required
                    disabled={isGuest}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter display name"
                    className="w-full pl-11 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-white uppercase tracking-wider">Avatar Image URL</label>
                <input
                  type="text"
                  disabled={isGuest}
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Paste URL seed link"
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                />
              </div>

              {isGuest ? (
                <p className="text-xs text-brand-warning bg-brand-warning/10 border border-brand-warning/20 p-3.5 rounded-xl">
                  Guest profile updating is restricted. Please register to customize account settings.
                </p>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary py-3 px-6 text-sm font-semibold flex items-center justify-center gap-2 w-full mt-4"
                >
                  <Save className="w-4.5 h-4.5" />
                  <span>{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              )}
            </form>
          </GlassCard>
        </div>

      </div>
    </div>
  );
};

export default Profile;
