import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  ShieldAlert, Users, Play, Download, DollarSign, 
  Activity, Server, Megaphone, Send, CheckCircle2, UserCheck, Cookie, RefreshCw, Eye, EyeOff, Key, Crown
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Broadcast Form States
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('info'); // 'info' | 'alert' | 'news'
  const [targetRole, setTargetRole] = useState('all'); // 'all' | 'user' | 'admin'
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  const POST_SUGGESTIONS = [
    {
      label: "🔧 Maintenance",
      title: "Scheduled Server Maintenance 🛠️",
      type: "alert",
      message: "Attention Streamers! We are scheduling an edge server upgrade to improve video resolving and buffer speeds on June 20th, from 2:00 AM to 4:00 AM IST. You may experience temporary streaming interruptions during this window. Thank you for your patience!",
      imageUrl: "https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "👑 HD Premium",
      title: "Enjoy 1080P Full HD Video Streaming! 💎",
      type: "news",
      message: "We have deployed ultra-high-speed CDN nodes to support Full HD 1080P playback without any buffering for our Premium users. Upgrade your membership today to unlock cinema-quality streams, multi-threaded high-speed downloading, and a completely ad-free portal!",
      imageUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "🪙 Coins Reward",
      title: "Earn Coins & Redeem Free Premium Days! 🪙",
      type: "info",
      message: "Did you know you can earn free premium access? Watch your favorite streams and get 1 Coin per video. Accumulate 10 coins for a 1-day trial, 50 coins for a 7-day pack, or 100 coins for a 30-day Premium membership! Navigate to your user profile menu to view and claim your coins rewards.",
      imageUrl: "https://images.unsplash.com/photo-1621416894569-0f39ed31d247?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "🌐 New Domain",
      title: "TeraStream Domain Migration Successful! 🌐",
      type: "news",
      message: "We have successfully migrated our platform to a faster, more secure domain structure. Access all your history, bookmarks, and premium packages on our new home: terastream.xyz. Please update your bookmark folders!",
      imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=400&auto=format&fit=crop"
    }
  ];

  const handleSelectSuggestion = (sug) => {
    setTitle(sug.title);
    setMessage(sug.message);
    setType(sug.type);
    setImageUrl(sug.imageUrl || '');
    setImagePreview(sug.imageUrl || '');
    setImageFile(null);
  };

  // Cookie Manager States
  const [cookies, setCookies] = useState([]);
  const [loadingCookies, setLoadingCookies] = useState(false);
  const [newCookieName, setNewCookieName] = useState('');
  const [newCookieValue, setNewCookieValue] = useState('');
  const [editingCookieId, setEditingCookieId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [cookieSaving, setCookieSaving] = useState(false);
  const [cookieMsg, setCookieMsg] = useState(null);
  const [verifyingCookieId, setVerifyingCookieId] = useState(null);

  // Plans Manager States
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planSavingId, setPlanSavingId] = useState(null);
  const [plansMsg, setPlansMsg] = useState(null);

  // Reported Videos Moderator States
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportsMsg, setReportsMsg] = useState(null);

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const res = await api.get('/admin/reports');
      if (res.data.status === 'success') {
        setReports(res.data.data || []);
      }
    } catch (_) {}
    setLoadingReports(false);
  };

  const handleResolveReport = async (reportId, action) => {
    if (action === 'delete' && !window.confirm('Are you sure you want to permanently delete this reported video?')) return;
    setReportsMsg(null);
    try {
      const res = await api.post('/admin/reports/resolve', { reportId, action });
      if (res.data.status === 'success') {
        setReportsMsg({
          type: 'success',
          text: action === 'delete' ? 'Video permanently deleted and report resolved.' : 'Video restored to public view and report resolved.'
        });
        fetchReports();
        // Reload stats
        const statsRes = await api.get('/admin/stats');
        if (statsRes.data.status === 'success') {
          setStats(statsRes.data.data);
        }
      }
    } catch (err) {
      setReportsMsg({ type: 'error', text: err.response?.data?.message || 'Failed to resolve report.' });
    }
  };

  const fetchPlans = async () => {
    setLoadingPlans(true);
    try {
      const res = await api.get('/users/plans');
      if (res.data.status === 'success') {
        setPlans(res.data.data || []);
      }
    } catch (_) {}
    setLoadingPlans(false);
  };

  const handlePlanInputChange = (id, field, value) => {
    setPlans(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, [field]: value };
      }
      return p;
    }));
  };

  const handleUpdatePlanPrice = async (planId, price, origPrice) => {
    setPlanSavingId(planId);
    setPlansMsg(null);
    try {
      const res = await api.put(`/admin/plans/${planId}`, {
        price: parseFloat(price),
        origPrice: parseFloat(origPrice)
      });
      if (res.data.status === 'success') {
        setPlansMsg({ type: 'success', text: 'Plan pricing updated successfully!' });
        fetchPlans();
      }
    } catch (err) {
      setPlansMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update plan price.' });
    } finally {
      setPlanSavingId(null);
    }
  };

  const fetchCookies = async () => {
    setLoadingCookies(true);
    try {
      const res = await api.get('/admin/cookies');
      if (res.data.status === 'success') {
        setCookies(res.data.data || []);
      }
    } catch (_) {}
    setLoadingCookies(false);
  };

  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/stats');
        if (res.data.status === 'success') {
          setStats(res.data.data);
        }
      } catch (err) {
        setError('Failed to fetch admin stats. Ensure you have administrator privileges.');
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
    fetchCookies();
    fetchPlans();
    fetchReports();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setBroadcastLoading(true);
    setBroadcastSuccess(false);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('message', message);
    formData.append('type', type);
    formData.append('targetRole', targetRole);
    formData.append('imageUrl', imageUrl);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const res = await api.post('/admin/notifications', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.status === 'success') {
        setBroadcastSuccess(true);
        setTitle('');
        setMessage('');
        setImageUrl('');
        setImageFile(null);
        setImagePreview('');
        try { localStorage.removeItem('notifications_cache'); } catch (_) {}
        setTimeout(() => setBroadcastSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to post announcement:', err.message);
      alert(err.response?.data?.message || err.message || 'Failed to post announcement.');
    } finally {
      setBroadcastLoading(false);
    }
  };

  const handleAddCookie = async (e) => {
    e.preventDefault();
    if (!newCookieName.trim() || !newCookieValue.trim()) return;
    setCookieSaving(true);
    setCookieMsg(null);
    try {
      const res = await api.post('/admin/cookies', {
        name: newCookieName.trim(),
        value: newCookieValue.trim()
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Cookie added successfully!' });
        setNewCookieName('');
        setNewCookieValue('');
        fetchCookies();
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to add cookie.' });
    } finally {
      setCookieSaving(false);
    }
  };

  const handleDeleteCookie = async (id) => {
    if (!window.confirm('Are you sure you want to delete this cookie?')) return;
    setCookieMsg(null);
    try {
      const res = await api.delete(`/admin/cookies/${id}`);
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Cookie deleted successfully!' });
        fetchCookies();
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: 'Failed to delete cookie.' });
    }
  };

  const handleUpdateCookieValue = async (id, newValue) => {
    if (!newValue.trim()) return;
    setCookieSaving(true);
    setCookieMsg(null);
    try {
      const res = await api.put(`/admin/cookies/${id}`, {
        value: newValue.trim()
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Cookie updated and reactivated successfully!' });
        setEditingCookieId(null);
        setEditingValue('');
        fetchCookies();
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update cookie.' });
    } finally {
      setCookieSaving(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'expired' : 'active';
    setCookieMsg(null);
    try {
      const res = await api.put(`/admin/cookies/${id}`, {
        status: newStatus
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: `Cookie status marked as ${newStatus}!` });
        fetchCookies();
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: 'Failed to toggle status.' });
    }
  };

  const handleVerifyCookie = async (id) => {
    setVerifyingCookieId(id);
    setCookieMsg(null);
    try {
      const res = await api.post(`/admin/cookies/${id}/verify`);
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: res.data.message || 'Cookie verified successfully!' });
        fetchCookies();
      }
    } catch (err) {
      setCookieMsg({ 
        type: 'error', 
        text: err.response?.data?.message || err.message || 'Cookie verification failed.' 
      });
    } finally {
      setVerifyingCookieId(null);
    }
  };

  const formatUptime = (seconds) => {
    if (!seconds) return 'N/A';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col gap-8 relative">
      <div className="absolute top-1/4 right-1/4 w-80 h-80 glow-overlay-purple filter blur-3xl opacity-10"></div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-black text-white">Admin Dashboard</h1>
          <p className="text-sm text-brand-muted">System-wide metrics and control panels</p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={() => navigate('/admin/developers')}
            className="w-full sm:w-auto bg-white/5 border border-white/10 hover:bg-white/10 text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200"
          >
            <Key className="w-4 h-4 text-brand-primary animate-pulse" />
            <span>API Management</span>
          </button>
          
          <button 
            onClick={() => navigate('/admin/users')}
            className="w-full sm:w-auto btn-primary py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            <span>User Registry</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-20 text-brand-muted font-semibold">Gathering system metrics...</div>
      )}

      {error && !loading && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-12 flex flex-col items-center gap-4" hover={false}>
          <ShieldAlert className="w-12 h-12 text-brand-error" />
          <h2 className="text-lg font-bold text-white">Admin Privileges Required</h2>
          <p className="text-sm text-brand-muted max-w-sm text-center">{error}</p>
        </GlassCard>
      )}

      {!loading && !error && stats && (
        <div className="flex flex-col gap-8">
          
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <GlassCard className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 border border-white/5 p-4 sm:p-5 text-center sm:text-left" hover={false}>
              <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-xl shrink-0">
                <Users className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[10px] text-brand-muted font-bold uppercase tracking-wider truncate">Total Users</span>
                <span className="text-xl sm:text-2xl font-black text-white mt-0.5">{stats.totalUsers}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 border border-white/5 p-4 sm:p-5 text-center sm:text-left" hover={false}>
              <div className="p-3 bg-brand-secondary/10 text-brand-secondary rounded-xl shrink-0">
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-brand-secondary" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[10px] text-brand-muted font-bold uppercase tracking-wider truncate">Total Streams</span>
                <span className="text-xl sm:text-2xl font-black text-white mt-0.5">{stats.totalStreams}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 border border-white/5 p-4 sm:p-5 text-center sm:text-left" hover={false}>
              <div className="p-3 bg-brand-accent/10 text-brand-accent rounded-xl shrink-0">
                <Download className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[10px] text-brand-muted font-bold uppercase tracking-wider truncate">Downloads</span>
                <span className="text-xl sm:text-2xl font-black text-white mt-0.5">{stats.totalDownloads}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 border border-white/5 p-4 sm:p-5 text-center sm:text-left" hover={false}>
              <div className="p-3 bg-brand-success/10 text-brand-success rounded-xl shrink-0">
                <DollarSign className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[10px] text-brand-muted font-bold uppercase tracking-wider truncate">SaaS Revenue</span>
                <span className="text-xl sm:text-2xl font-black text-white mt-0.5">{stats.revenue}</span>
              </div>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* System Status Panel */}
            <div className="lg:col-span-5">
              <GlassCard className="border border-white/5 h-full flex flex-col gap-6" hover={false}>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Server className="w-4.5 h-4.5 text-brand-accent" />
                  <span>Server Diagnostics</span>
                </h3>

                <div className="flex flex-col gap-4 text-sm">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-brand-muted font-semibold">Active Database Mode</span>
                    <span className="text-white font-bold">{stats.serverStatus.dbMode}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-brand-muted font-semibold">Uptime</span>
                    <span className="text-white font-bold">{formatUptime(stats.serverStatus.uptime)}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-brand-muted font-semibold">Server Memory</span>
                    <span className="text-white font-bold">{stats.serverStatus.ramUsage}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-brand-muted font-semibold">Platform OS</span>
                    <span className="text-white font-bold">{stats.serverStatus.platform}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-muted font-semibold">API Health Status</span>
                    <span className="text-brand-success font-bold flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-brand-success animate-pulse" />
                      <span>Online</span>
                    </span>
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* Broadcast Notice Form */}
            <div className="lg:col-span-7">
              <GlassCard className="border border-white/5" hover={false}>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
                  <Megaphone className="w-4.5 h-4.5 text-brand-primary" />
                  <span>Broadcast System Announcement</span>
                </h3>

                {/* Suggestions block */}
                <div className="flex flex-col gap-2 border-b border-white/5 pb-4 mb-4">
                  <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Quick Suggestions (Click to fill)</label>
                  <div className="flex flex-wrap gap-2">
                    {POST_SUGGESTIONS.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectSuggestion(sug)}
                        className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-brand-primary/30 hover:bg-brand-primary/10 text-[10px] text-[#e2e8f0] font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{sug.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {broadcastSuccess && (
                  <div className="mb-6 p-4 rounded-xl bg-brand-success/15 border border-brand-success/30 text-brand-success text-sm flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <span>Broadcast announcement launched successfully!</span>
                  </div>
                )}

                <form onSubmit={handleBroadcast} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-white uppercase tracking-wider">Announcement Title</label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Server Maintenance Notice"
                        className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-white uppercase tracking-wider">Severity Level</label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white cursor-pointer"
                      >
                        <option value="info" className="bg-brand-bg text-white">Info (Normal)</option>
                        <option value="news" className="bg-brand-bg text-white">News Release</option>
                        <option value="alert" className="bg-brand-bg text-white">Alert (Critical)</option>
                      </select>
                    </div>
                  </div>

                  {/* Image Selector Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-white/5 pb-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-white uppercase tracking-wider">Announcement Image</label>
                      <div className="flex flex-col gap-2">
                        {/* URL input */}
                        <input
                          type="text"
                          value={imageUrl}
                          onChange={(e) => {
                            setImageUrl(e.target.value);
                            setImagePreview(e.target.value);
                            setImageFile(null); // Clear file if URL is set
                          }}
                          placeholder="Paste image URL (optional)"
                          className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-xs text-white"
                        />
                        <span className="text-[10px] text-brand-muted font-bold text-center select-none">— OR —</span>
                        {/* File upload input */}
                        <label className="flex items-center justify-center gap-2 px-4 py-2 bg-[#2563eb]/10 hover:bg-[#2563eb]/20 border border-[#2563eb]/20 text-[#2563eb] text-xs font-bold rounded-xl cursor-pointer transition-colors text-center">
                          <Send className="w-3.5 h-3.5 transform -rotate-45" />
                          <span className="truncate">{imageFile ? imageFile.name : 'Upload Image File'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                const file = e.target.files[0];
                                setImageFile(file);
                                setImageUrl(''); // Clear URL if file is set
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setImagePreview(reader.result);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Image Preview Block */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-white uppercase tracking-wider">Image Preview</label>
                      <div className="flex-1 aspect-video rounded-xl bg-black/30 border border-white/5 flex items-center justify-center overflow-hidden relative min-h-[96px]">
                        {imagePreview ? (
                          <>
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                setImagePreview('');
                                setImageUrl('');
                                setImageFile(null);
                              }}
                              className="absolute top-2 right-2 w-5 h-5 rounded-full bg-black/60 hover:bg-black text-white text-[10px] flex items-center justify-center cursor-pointer font-bold border border-white/10"
                              title="Remove image"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-brand-muted font-bold">No image set</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">Broadcast Content Message</label>
                    <textarea
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Input announcement details..."
                      rows={3}
                      className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">Audience Target</label>
                    <select
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white cursor-pointer"
                    >
                      <option value="all" className="bg-brand-bg text-white">All Users (Including Guests)</option>
                      <option value="user" className="bg-brand-bg text-white">Registered Users Only</option>
                      <option value="admin" className="bg-brand-bg text-white">Administrators Only</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={broadcastLoading}
                    className="btn-primary py-3 px-6 text-sm font-bold flex items-center justify-center gap-2 mt-4"
                  >
                    <Send className="w-4 h-4" />
                    <span>{broadcastLoading ? 'Broadcasting...' : 'Launch Broadcast'}</span>
                  </button>
                </form>
              </GlassCard>
            </div>

          </div>

          {/* ─── TeraBox Cookie Manager ─── */}
          <GlassCard className="border border-white/5" hover={false}>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Cookie className="w-5 h-5 text-brand-warning" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">TeraBox Cookie Manager</h3>
                  <p className="text-xs text-brand-muted mt-0.5">Manage live cookie rotation pools and auto-expired accounts</p>
                </div>
              </div>
              
              {/* Pool Status Badge */}
              <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border bg-brand-primary/10 border-brand-primary/20 text-brand-primary">
                <Activity className="w-4 h-4 text-brand-primary animate-pulse" />
                <span>Pool: {cookies.filter(c => c.status === 'active').length} Active</span>
              </div>
            </div>

            {cookieMsg && (
              <div className={`mb-5 p-3.5 rounded-xl text-xs font-semibold border ${
                cookieMsg.type === 'success'
                  ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                  : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
              }`}>
                {cookieMsg.text}
              </div>
            )}

            {/* Add New Cookie Form */}
            <form onSubmit={handleAddCookie} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end border-b border-white/5 pb-6 mb-6">
              <div className="md:col-span-4 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Account/Cookie Name</label>
                <input
                  type="text"
                  required
                  value={newCookieName}
                  onChange={(e) => setNewCookieName(e.target.value)}
                  placeholder="e.g. TeraBox Pro 1"
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-warning/50 transition-colors"
                />
              </div>

              <div className="md:col-span-6 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Cookie Value (ndus)</label>
                <input
                  type="password"
                  required
                  value={newCookieValue}
                  onChange={(e) => setNewCookieValue(e.target.value)}
                  placeholder="Paste ndus cookie value..."
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-warning/50 transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={cookieSaving}
                  className="w-full bg-brand-warning hover:bg-brand-warning/85 border border-brand-warning/30 text-black py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all duration-200"
                >
                  {cookieSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Cookie className="w-4 h-4" />}
                  <span>Add Cookie</span>
                </button>
              </div>
            </form>

            {/* Active & Expired Pool Lists */}
            {loadingCookies ? (
              <div className="text-center py-10 text-brand-muted text-xs">Loading cookies pool...</div>
            ) : (
              <div className="flex flex-col gap-8">
                
                {/* Active Pool */}
                <div className="flex flex-col gap-3">
                  <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-success animate-ping"></span>
                    <span>Active Rotation Pool ({cookies.filter(c => c.status === 'active').length})</span>
                  </h4>
                  
                  {cookies.filter(c => c.status === 'active').length === 0 ? (
                    <div className="p-6 text-center text-xs text-brand-muted italic bg-black/20 rounded-xl border border-white/5">
                      No active cookies available. Video parsing will fallback to anonymous proxies.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {cookies.filter(c => c.status === 'active').map((cookie) => (
                        <div key={cookie.id} className="flex flex-col gap-3 p-4 bg-white/5 border border-white/5 rounded-xl hover:border-white/10 transition-all duration-200">
                          <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-white">{cookie.name}</span>
                              <span className="text-[10px] text-brand-muted font-mono mt-0.5">
                                ndus: {cookie.value.substring(0, 8)}...{cookie.value.slice(-4)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {cookie.failCount > 0 && (
                                <span className="text-[9px] bg-brand-warning/10 border border-brand-warning/20 text-brand-warning px-1.5 py-0.5 rounded font-bold">
                                  Fails: {cookie.failCount}/5
                                </span>
                              )}
                              <span className="text-[9px] bg-brand-success/10 border border-brand-success/20 text-brand-success px-1.5 py-0.5 rounded font-bold uppercase">
                                Active
                              </span>
                            </div>
                          </div>

                          {/* Stats Grid */}
                          <div className="grid grid-cols-3 gap-2 p-2.5 bg-black/25 border border-white/5 rounded-xl text-center text-[9px] font-bold">
                            <div className="flex flex-col">
                              <span className="text-[#94a3b8] uppercase tracking-wider">Requests</span>
                              <span className="text-white text-xs font-black mt-0.5">{cookie.requestCount || 0}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-brand-success uppercase tracking-wider">Success</span>
                              <span className="text-white text-xs font-black mt-0.5">{cookie.successCount || 0}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-brand-error uppercase tracking-wider">Failed</span>
                              <span className="text-white text-xs font-black mt-0.5">{cookie.unsuccessCount || 0}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-2 mt-1">
                            <button
                              type="button"
                              disabled={verifyingCookieId === cookie.id}
                              onClick={() => handleVerifyCookie(cookie.id)}
                              className="text-xs sm:text-[10px] text-brand-primary font-bold py-2 rounded bg-brand-primary/5 border border-brand-primary/10 hover:bg-brand-primary/10 transition-all disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                            >
                              {verifyingCookieId === cookie.id && <RefreshCw className="w-3 h-3 animate-spin" />}
                              <span>Verify</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(cookie.id, 'active')}
                              className="text-xs sm:text-[10px] text-brand-warning font-bold py-2 rounded bg-brand-warning/5 border border-brand-warning/10 hover:bg-brand-warning/10 transition-all flex items-center justify-center"
                            >
                              Expire
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCookie(cookie.id)}
                              className="text-xs sm:text-[10px] text-brand-error font-bold py-2 rounded bg-brand-error/5 border border-brand-error/10 hover:bg-brand-error/10 transition-all flex items-center justify-center"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Expired Section */}
                <div className="flex flex-col gap-3 p-5 rounded-xl border border-brand-error/10 bg-brand-error/5">
                  <h4 className="text-xs font-black text-brand-error uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-brand-error animate-pulse" />
                    <span>Expired / Defective Cookies ({cookies.filter(c => c.status === 'expired').length})</span>
                  </h4>
                  <p className="text-[10px] text-brand-muted leading-relaxed">
                    Cookies automatically move here after 5 consecutive failures. Expired cookies will not be used in rotation. Admin can replace the ndus value below to fix and re-activate.
                  </p>

                  {cookies.filter(c => c.status === 'expired').length === 0 ? (
                    <div className="p-6 text-center text-xs text-brand-muted italic bg-black/20 rounded-xl border border-white/5">
                      No expired cookies. System is running healthy!
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {cookies.filter(c => c.status === 'expired').map((cookie) => (
                        <div key={cookie.id} className="flex flex-col gap-3 p-4 bg-black/40 border border-brand-error/15 rounded-xl">
                          <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-white">{cookie.name}</span>
                              <span className="text-[10px] text-brand-muted font-mono mt-0.5">
                                Old ndus: {cookie.value.substring(0, 8)}...{cookie.value.slice(-4)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] bg-brand-error/15 border border-brand-error/30 text-brand-error px-1.5 py-0.5 rounded font-bold">
                                Fails: {cookie.failCount}
                              </span>
                              <span className="text-[9px] bg-brand-error/10 border border-brand-error/20 text-brand-error px-1.5 py-0.5 rounded font-bold uppercase">
                                Expired
                              </span>
                            </div>
                          </div>

                          {/* Stats Grid */}
                          <div className="grid grid-cols-3 gap-2 p-2.5 bg-black/45 border border-white/5 rounded-xl text-center text-[9px] font-bold">
                            <div className="flex flex-col">
                              <span className="text-[#94a3b8] uppercase tracking-wider">Requests</span>
                              <span className="text-white text-xs font-black mt-0.5">{cookie.requestCount || 0}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-brand-success uppercase tracking-wider">Success</span>
                              <span className="text-white text-xs font-black mt-0.5">{cookie.successCount || 0}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-brand-error uppercase tracking-wider">Failed</span>
                              <span className="text-white text-xs font-black mt-0.5">{cookie.unsuccessCount || 0}</span>
                            </div>
                          </div>

                          {editingCookieId === cookie.id ? (
                            <div className="flex gap-2 items-center bg-black/20 p-2 rounded-lg border border-white/5 animate-fadeIn">
                              <input
                                type="password"
                                value={editingValue}
                                onChange={(e) => setEditingValue(e.target.value)}
                                placeholder="Paste new ndus cookie value..."
                                className="flex-1 px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white font-mono focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateCookieValue(cookie.id, editingValue)}
                                className="bg-brand-success hover:bg-brand-success/80 text-black px-3 py-1.5 rounded-lg text-xs font-bold"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => { setEditingCookieId(null); setEditingValue(''); }}
                                className="bg-white/5 border border-white/10 text-white px-3 py-1.5 rounded-lg text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-2 mt-1">
                              <button
                                type="button"
                                disabled={verifyingCookieId === cookie.id}
                                onClick={() => handleVerifyCookie(cookie.id)}
                                className="text-xs sm:text-[10px] text-brand-primary font-bold py-2 rounded bg-brand-primary/5 border border-brand-primary/10 hover:bg-brand-primary/10 transition-all disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                {verifyingCookieId === cookie.id && <RefreshCw className="w-3 h-3 animate-spin" />}
                                <span>Verify</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => { setEditingCookieId(cookie.id); setEditingValue(''); }}
                                className="text-xs sm:text-[10px] text-brand-success font-bold py-2 rounded bg-brand-success/5 border border-brand-success/10 hover:bg-brand-success/10 transition-all flex items-center justify-center"
                              >
                                Update ndus
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(cookie.id, 'expired')}
                                className="text-xs sm:text-[10px] text-purple-400 font-bold py-2 rounded bg-purple-500/5 border border-purple-500/10 hover:bg-purple-500/10 transition-all flex items-center justify-center"
                              >
                                Force Active
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCookie(cookie.id)}
                                className="text-xs sm:text-[10px] text-brand-error font-bold py-2 rounded bg-brand-error/5 border border-brand-error/10 hover:bg-brand-error/10 transition-all flex items-center justify-center"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </GlassCard>

          {/* ─── Premium Pricing Plans Manager ─── */}
          <GlassCard className="border border-white/5 mt-8" hover={false}>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Premium Pricing Plans Manager</h3>
                  <p className="text-xs text-brand-muted mt-0.5">Manage rates and custom discounts for weekly, monthly, and lifetime premium memberships</p>
                </div>
              </div>
            </div>

            {plansMsg && (
              <div className={`mb-5 p-3.5 rounded-xl text-xs font-semibold border ${
                plansMsg.type === 'success'
                  ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                  : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
              }`}>
                {plansMsg.text}
              </div>
            )}

            {loadingPlans ? (
              <div className="text-center py-10 text-brand-muted text-xs font-semibold">Loading plans configuration...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan) => {
                  const discountVal = plan.origPrice ? Math.round(((plan.origPrice - plan.price) / plan.origPrice) * 100) : 0;
                  return (
                    <div key={plan.id} className="flex flex-col gap-4 p-5 bg-white/5 border border-white/5 rounded-2xl hover:border-white/10 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white">{plan.name}</span>
                          <span className="text-[10px] text-brand-muted mt-0.5 font-bold uppercase tracking-wider">{plan.badge || 'Plan Option'}</span>
                        </div>
                        <span className="text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                          {discountVal}% OFF
                        </span>
                      </div>

                      <div className="flex flex-col gap-3.5 mt-2">
                        {/* Price (Actual) */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Discounted Price (₹)</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={plan.price}
                            onChange={(e) => handlePlanInputChange(plan.id, 'price', e.target.value)}
                            placeholder="e.g. 49"
                            className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 transition-colors font-bold"
                          />
                        </div>

                        {/* Original Price */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Original Price (₹)</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={plan.origPrice}
                            onChange={(e) => handlePlanInputChange(plan.id, 'origPrice', e.target.value)}
                            placeholder="e.g. 149"
                            className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 transition-colors font-bold"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={planSavingId === plan.id}
                        onClick={() => handleUpdatePlanPrice(plan.id, plan.price, plan.origPrice)}
                        className="w-full mt-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-lg shadow-amber-500/10"
                      >
                        {planSavingId === plan.id ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-black" />
                        )}
                        <span>Save Pricing</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>

          {/* ─── Reported Videos Moderator ─── */}
          <GlassCard className="border border-white/5 mt-8" hover={false}>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Reported Videos Moderator</h3>
                  <p className="text-xs text-brand-muted mt-0.5">Review and resolve reported videos flagged by users (instantly hidden from public view)</p>
                </div>
              </div>

              {/* Pending Reports Badge */}
              <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border bg-red-500/10 border-red-500/20 text-red-500">
                <span>{reports.filter(r => r.status === 'pending').length} Pending Review</span>
              </div>
            </div>

            {reportsMsg && (
              <div className={`mb-5 p-3.5 rounded-xl text-xs font-semibold border ${
                reportsMsg.type === 'success'
                  ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                  : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
              }`}>
                {reportsMsg.text}
              </div>
            )}

            {loadingReports ? (
              <div className="text-center py-10 text-brand-muted text-xs font-semibold">Loading reported videos list...</div>
            ) : reports.length === 0 ? (
              <div className="p-6 text-center text-xs text-brand-muted italic bg-black/20 rounded-xl border border-white/5">
                No videos have been reported. System is clean!
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {reports.map((report) => (
                  <div key={report.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 bg-white/5 border border-white/5 rounded-2xl hover:border-white/10 transition-all duration-200">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-20 aspect-video rounded-lg bg-black border border-white/5 overflow-hidden flex-shrink-0 relative">
                        <img 
                          src={`/api/video/thumbnail/${report.videoId}`} 
                          alt="Thumbnail" 
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'https://picsum.photos/120/80'; }}
                        />
                      </div>
                      <div className="flex flex-col text-left min-w-0">
                        <span className="text-xs font-black text-white line-clamp-1">{report.videoTitle}</span>
                        <span className="text-[10px] text-red-400 font-bold mt-1">Reason: {report.reason}</span>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] text-brand-muted font-semibold mt-1">
                          <span>By: {report.reportedBy}</span>
                          <span>•</span>
                          <span>Date: {new Date(report.createdAt?._seconds ? report.createdAt._seconds * 1000 : report.createdAt).toLocaleDateString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className={`uppercase font-black ${
                            report.status === 'pending' ? 'text-amber-500' :
                            report.status === 'resolved' ? 'text-brand-success' : 'text-zinc-500'
                          }`}>{report.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <button
                        onClick={() => window.open(`/home?id=${report.videoId}`, '_blank')}
                        className="flex-1 md:flex-none text-[10px] sm:text-xs font-bold text-white py-2 px-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-center"
                      >
                        Preview
                      </button>
                      {report.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleResolveReport(report.id, 'public')}
                            className="flex-1 md:flex-none text-[10px] sm:text-xs font-bold text-black py-2 px-3.5 rounded-xl bg-brand-success hover:bg-brand-success/85 transition-colors text-center"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleResolveReport(report.id, 'delete')}
                            className="flex-1 md:flex-none text-[10px] sm:text-xs font-bold text-white py-2 px-3.5 rounded-xl bg-brand-error hover:bg-brand-error/85 transition-colors text-center animate-pulse"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

      </div>
    )}
  </div>
);
};

export default AdminDashboard;
