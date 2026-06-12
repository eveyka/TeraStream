import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  ShieldAlert, Users, Play, Download, DollarSign, 
  Activity, Server, Megaphone, Send, CheckCircle2, UserCheck, Cookie, RefreshCw, Eye, EyeOff, Key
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
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // Cookie Manager States
  const [cookieStatus, setCookieStatus] = useState(null);
  const [newCookie, setNewCookie] = useState('');
  const [showCookie, setShowCookie] = useState(false);
  const [cookieSaving, setCookieSaving] = useState(false);
  const [cookieMsg, setCookieMsg] = useState(null);

  // Multiple Cookies Lists
  const [premiumCookies, setPremiumCookies] = useState([]);
  const [normalCookies, setNormalCookies] = useState([]);
  const [newPremiumCookie, setNewPremiumCookie] = useState('');
  const [newNormalCookie, setNewNormalCookie] = useState('');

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
    const fetchCookieStatus = async () => {
      try {
        const res = await api.get('/admin/system/cookie');
        if (res.data.status === 'success') {
          setCookieStatus(res.data.data);
          setPremiumCookies(res.data.data.premiumCookies || []);
          setNormalCookies(res.data.data.normalCookies || []);
        }
      } catch (_) {}
    };
    fetchAdminStats();
    fetchCookieStatus();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setBroadcastLoading(true);
    setBroadcastSuccess(false);

    try {
      const res = await api.post('/admin/notifications', {
        title,
        message,
        type,
        targetRole
      });
      if (res.data.status === 'success') {
        setBroadcastSuccess(true);
        setTitle('');
        setMessage('');
        setTimeout(() => setBroadcastSuccess(false), 3000);
      }
    } catch (_) {}
    setBroadcastLoading(false);
  };

  const handleCookieUpdate = async (e) => {
    e.preventDefault();
    if (!newCookie.trim()) return;
    setCookieSaving(true);
    setCookieMsg(null);
    try {
      const res = await api.put('/admin/system/cookie', { ndusCookie: newCookie.trim() });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Fallback system cookie updated successfully!' });
        setNewCookie('');
        // Refresh status
        const statusRes = await api.get('/admin/system/cookie');
        if (statusRes.data.status === 'success') {
          setCookieStatus(statusRes.data.data);
        }
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update cookie.' });
    } finally {
      setCookieSaving(false);
    }
  };

  const addPremiumCookie = () => {
    if (!newPremiumCookie.trim()) return;
    if (premiumCookies.includes(newPremiumCookie.trim())) {
      setCookieMsg({ type: 'error', text: 'This premium cookie is already in the list.' });
      return;
    }
    setPremiumCookies([...premiumCookies, newPremiumCookie.trim()]);
    setNewPremiumCookie('');
    setCookieMsg(null);
  };

  const removePremiumCookie = (index) => {
    setPremiumCookies(premiumCookies.filter((_, i) => i !== index));
    setCookieMsg(null);
  };

  const addNormalCookie = () => {
    if (!newNormalCookie.trim()) return;
    if (normalCookies.includes(newNormalCookie.trim())) {
      setCookieMsg({ type: 'error', text: 'This normal cookie is already in the list.' });
      return;
    }
    setNormalCookies([...normalCookies, newNormalCookie.trim()]);
    setNewNormalCookie('');
    setCookieMsg(null);
  };

  const removeNormalCookie = (index) => {
    setNormalCookies(normalCookies.filter((_, i) => i !== index));
    setCookieMsg(null);
  };

  const saveCookieLists = async () => {
    setCookieSaving(true);
    setCookieMsg(null);
    try {
      const res = await api.put('/admin/system/cookie', {
        premiumCookies,
        normalCookies
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Premium and Normal cookie lists updated and saved to system config!' });
        // Refresh status
        const statusRes = await api.get('/admin/system/cookie');
        if (statusRes.data.status === 'success') {
          setCookieStatus(statusRes.data.data);
          setPremiumCookies(statusRes.data.data.premiumCookies || []);
          setNormalCookies(statusRes.data.data.normalCookies || []);
        }
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update cookie lists.' });
    } finally {
      setCookieSaving(false);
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

        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/admin/developers')}
            className="bg-white/5 border border-white/10 hover:bg-white/10 text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all duration-200"
          >
            <Key className="w-4 h-4 text-brand-primary animate-pulse" />
            <span>API Management</span>
          </button>
          
          <button 
            onClick={() => navigate('/admin/users')}
            className="btn-primary py-2.5 px-4 text-xs font-bold flex items-center gap-2"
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard className="flex items-center gap-4 border border-white/5 p-5" hover={false}>
              <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Total Users</span>
                <span className="text-2xl font-black text-white mt-0.5">{stats.totalUsers}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex items-center gap-4 border border-white/5 p-5" hover={false}>
              <div className="p-3 bg-brand-secondary/10 text-brand-secondary rounded-xl">
                <Play className="w-6 h-6 fill-brand-secondary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Total Streams</span>
                <span className="text-2xl font-black text-white mt-0.5">{stats.totalStreams}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex items-center gap-4 border border-white/5 p-5" hover={false}>
              <div className="p-3 bg-brand-accent/10 text-brand-accent rounded-xl">
                <Download className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Downloads</span>
                <span className="text-2xl font-black text-white mt-0.5">{stats.totalDownloads}</span>
              </div>
            </GlassCard>

            <GlassCard className="flex items-center gap-4 border border-white/5 p-5" hover={false}>
              <div className="p-3 bg-brand-success/10 text-brand-success rounded-xl">
                <DollarSign className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">SaaS Revenue</span>
                <span className="text-2xl font-black text-white mt-0.5">{stats.revenue}</span>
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
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-6">
                  <Megaphone className="w-4.5 h-4.5 text-brand-primary" />
                  <span>Broadcast System Announcement</span>
                </h3>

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
                  <p className="text-xs text-brand-muted mt-0.5">Update the system ndus cookie live — no redeployment required</p>
                </div>
              </div>
              {/* Current cookie status badge */}
              {cookieStatus && (
                <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border ${
                  cookieStatus.hasSystemCookie
                    ? 'bg-brand-success/10 border-brand-success/20 text-brand-success'
                    : 'bg-brand-error/10 border-brand-error/20 text-brand-error'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${cookieStatus.hasSystemCookie ? 'bg-brand-success animate-pulse' : 'bg-brand-error'}`} />
                  <span>{cookieStatus.hasSystemCookie ? `Active: ${cookieStatus.cookiePreview}` : 'No Cookie Set'}</span>
                </div>
              )}
            </div>

            {cookieMsg && (
              <div className={`mb-4 p-3.5 rounded-xl text-xs font-semibold border ${
                cookieMsg.type === 'success'
                  ? 'bg-brand-success/10 border-brand-success/20 text-brand-success'
                  : 'bg-brand-error/10 border-brand-error/20 text-brand-error'
              }`}>
                {cookieMsg.text}
              </div>
            )}

            {/* Fallback System Cookie Form */}
            <form onSubmit={handleCookieUpdate} className="flex flex-col gap-4 border-b border-white/5 pb-6 mb-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">
                  Fallback System Cookie (ndus)
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showCookie ? 'text' : 'password'}
                    value={newCookie}
                    onChange={(e) => setNewCookie(e.target.value)}
                    placeholder="Paste fallback TeraBox ndus cookie here..."
                    className="w-full pl-4 pr-12 py-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-warning/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCookie(!showCookie)}
                    className="absolute right-3 p-1.5 text-brand-muted hover:text-white transition-colors"
                  >
                    {showCookie ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-brand-muted">
                  Used as default fallback if premium or normal cookie lists are empty.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={cookieSaving || !newCookie.trim()}
                  className="bg-brand-warning/20 hover:bg-brand-warning/35 border border-brand-warning/30 text-brand-warning py-2.5 px-6 rounded-xl text-xs font-black flex items-center gap-2 transition-all duration-200"
                >
                  {cookieSaving
                    ? <><RefreshCw className="w-4 h-4 animate-spin" /> Updating...</>
                    : <><Cookie className="w-4 h-4" /> Update Fallback Cookie</>
                  }
                </button>
                {cookieStatus?.source && (
                  <span className="text-[10px] text-brand-muted font-semibold">
                    Source: {cookieStatus.source}
                  </span>
                )}
              </div>
            </form>

            {/* Premium vs Normal Multi-Cookie Manager */}
            <div className="flex flex-col gap-6">
              <div>
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mb-1">Multi-Cookie Rotation Pool</h4>
                <p className="text-[10px] text-brand-muted">Configure distinct premium and normal cookie pools. System will rotate requests randomly within the corresponding list to avoid verification challenges.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Premium Cookies Pool */}
                <div className="flex flex-col gap-3 p-4 rounded-xl border border-purple-500/10 bg-purple-500/5">
                  <div className="flex items-center justify-between border-b border-purple-500/10 pb-2">
                    <span className="text-xs font-bold text-purple-300">Premium Cookies ({premiumCookies.length})</span>
                    <span className="text-[9px] text-purple-400 font-semibold uppercase tracking-wider">Used for registered users</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={newPremiumCookie}
                      onChange={(e) => setNewPremiumCookie(e.target.value)}
                      placeholder="Add premium cookie..."
                      className="flex-1 px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-purple-500/40"
                    />
                    <button
                      type="button"
                      onClick={addPremiumCookie}
                      className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto mt-2 pr-1">
                    {premiumCookies.length === 0 ? (
                      <span className="text-[10px] text-brand-muted italic text-center py-4">No premium cookies added. Fallbacks will apply.</span>
                    ) : (
                      premiumCookies.map((c, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 p-2 bg-black/30 border border-white/5 rounded-lg animate-fadeIn">
                          <span className="text-[10px] text-purple-200 font-mono select-all truncate max-w-[180px]">
                            {c.length > 20 ? `${c.substring(0, 8)}...${c.slice(-8)}` : c}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePremiumCookie(i)}
                            className="text-[9px] text-brand-error hover:underline font-bold px-2 py-0.5 rounded bg-brand-error/10 hover:bg-brand-error/20 transition-all"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Normal Cookies Pool */}
                <div className="flex flex-col gap-3 p-4 rounded-xl border border-blue-500/10 bg-blue-500/5">
                  <div className="flex items-center justify-between border-b border-blue-500/10 pb-2">
                    <span className="text-xs font-bold text-blue-300">Normal Cookies ({normalCookies.length})</span>
                    <span className="text-[9px] text-blue-400 font-semibold uppercase tracking-wider">Used for guest/anonymous</span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={newNormalCookie}
                      onChange={(e) => setNewNormalCookie(e.target.value)}
                      placeholder="Add normal cookie..."
                      className="flex-1 px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-blue-500/40"
                    />
                    <button
                      type="button"
                      onClick={addNormalCookie}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto mt-2 pr-1">
                    {normalCookies.length === 0 ? (
                      <span className="text-[10px] text-brand-muted italic text-center py-4">No normal cookies added. Fallbacks will apply.</span>
                    ) : (
                      normalCookies.map((c, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 p-2 bg-black/30 border border-white/5 rounded-lg animate-fadeIn">
                          <span className="text-[10px] text-blue-200 font-mono select-all truncate max-w-[180px]">
                            {c.length > 20 ? `${c.substring(0, 8)}...${c.slice(-8)}` : c}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeNormalCookie(i)}
                            className="text-[9px] text-brand-error hover:underline font-bold px-2 py-0.5 rounded bg-brand-error/10 hover:bg-brand-error/20 transition-all"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Save Lists Button */}
              <div className="flex items-center justify-end border-t border-white/5 pt-4 mt-2">
                <button
                  type="button"
                  onClick={saveCookieLists}
                  disabled={cookieSaving}
                  className="btn-primary py-2.5 px-6 text-xs font-black flex items-center gap-2"
                >
                  {cookieSaving ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Saving pools...</>
                  ) : (
                    <><CheckCircle2 className="w-4 h-4" /> Save Cookie Pools</>
                  )}
                </button>
              </div>
            </div>
          </GlassCard>

        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
