import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldAlert, Users, Play, Download, DollarSign, 
  Activity, Server, Megaphone, Send, CheckCircle2, UserCheck, Cookie, RefreshCw, Eye, EyeOff, Key, Crown, RotateCcw,
  BarChart2, Clock, Flame, Trophy
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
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

  // User Video Analytics States
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsTab, setAnalyticsTab] = useState('recent'); // 'recent' | 'overall'

  const fetchAnalytics = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingAnalytics(true);
    try {
      const res = await api.get('/admin/user-analytics');
      if (res.data.status === 'success') {
        setAnalyticsData(res.data.data);
      }
    } catch (err) {
      console.error('[Admin Analytics Frontend Error]:', err);
    } finally {
      if (!isSilent) setLoadingAnalytics(false);
    }
  };

  // Announcements Management States
  const [adminPosts, setAdminPosts] = useState([]);
  const [loadingAdminPosts, setLoadingAdminPosts] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [broadcastMsg, setBroadcastMsg] = useState(null);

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
    },
    {
      label: "💰 Price Drop",
      title: "Premium Memberships Price Cut! 💎",
      type: "news",
      message: "Great news! We have dropped our Premium membership rates. You can now get buffer-free 1080P streaming, unlimited multi-threaded high-speed downloads, and zero ads starting at only ₹29/week or ₹99/month! Upgrade today to experience the ultimate streaming experience.",
      imageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "🚀 Faster Servers",
      title: "New High-Speed Streaming Servers Deployed! ⚡",
      type: "news",
      message: "We have integrated brand new, high-performance edge streaming servers! This upgrade delivers up to 300% faster HLS H.264 stream loading times and virtually eliminates mid-video buffering/stalls. Try it out now by playing any Terabox link above!",
      imageUrl: "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "🏷️ Premium Pricing",
      title: "New Premium Plans Launched! 🚀",
      type: "news",
      message: "We are excited to announce our brand new, flexible Premium pricing! Get unlimited high-speed downloads, ad-free streaming, and priority support. Choose from our Daily plan at ₹9, Weekly plan at ₹29, or Monthly plan at ₹79. Upgrade now to enjoy uninterrupted entertainment!",
      imageUrl: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "⚡ Speed Server Upgrade",
      title: "Speed Server Upgrade: 10Gbps Network Online! ⚡",
      type: "news",
      message: "Our tech team has deployed new 10Gbps bandwidth streaming servers in Mumbai and Singapore regions. This means instant video start times, zero lag, and ultra-smooth scrubbing/seeking even on slow internet connections. Paste your Terabox links and experience the speed boost today!",
      imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "🤖 Telegram Bot",
      title: "Official Telegram Resolving Bot Online! 🤖",
      type: "info",
      message: "Great news! You can now resolve and play your TeraBox links directly through our new official Telegram bot. Search for @TeraStreamPlayerBot on Telegram, send any link, and get instant streaming & download URLs on your phone!",
      imageUrl: "https://images.unsplash.com/photo-1614680376593-902f74fa0d41?q=80&w=400&auto=format&fit=crop"
    },
    {
      label: "🎉 Referral Reward",
      title: "Invite Friends & Get Free Premium Days! 🎉",
      type: "info",
      message: "Spread the word and earn rewards! Share your unique referral link (available in your Profile dashboard) with your friends. For every friend who registers and streams a video, both of you will receive 3 days of ad-free Premium access instantly!",
      imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=400&auto=format&fit=crop"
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
  const [newCookieServerName, setNewCookieServerName] = useState('');
  const [newCookieTier, setNewCookieTier] = useState('normal');  // 'premium' | 'normal'
  const [editingCookieId, setEditingCookieId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [editingServerName, setEditingServerName] = useState('');
  const [cookieSaving, setCookieSaving] = useState(false);
  const [cookieMsg, setCookieMsg] = useState(null);
  const [verifyingCookieId, setVerifyingCookieId] = useState(null);
  const [newCookieEmail, setNewCookieEmail] = useState('');
  const [newCookiePassword, setNewCookiePassword] = useState('');
  const [renewingCookieId, setRenewingCookieId] = useState(null);

  // Plans Manager States
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planSavingId, setPlanSavingId] = useState(null);
  const [plansMsg, setPlansMsg] = useState(null);

  // Developer Plans Manager States
  const [devPlans, setDevPlans] = useState([]);
  const [loadingDevPlans, setLoadingDevPlans] = useState(false);
  const [devPlanSavingId, setDevPlanSavingId] = useState(null);
  const [devPlansMsg, setDevPlansMsg] = useState(null);

  const { fetchSettings } = useAuth();

  // Support Tickets States
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [replyTicketId, setReplyTicketId] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [ticketActionLoading, setTicketActionLoading] = useState(false);
  const [ticketMsg, setTicketMsg] = useState(null);

  const fetchTickets = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingTickets(true);
    try {
      const res = await api.get('/support/tickets');
      if (res.data.status === 'success') {
        setTickets(res.data.data || []);
      }
    } catch (_) {}
    if (!isSilent) setLoadingTickets(false);
  };

  const handleReplyTicket = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    setTicketActionLoading(true);
    setTicketMsg(null);
    try {
      const res = await api.put(`/support/tickets/${replyTicketId}/reply`, {
        adminReply: replyMessage.trim(),
        status: 'answered'
      });
      if (res.data.status === 'success') {
        setTicketMsg({ type: 'success', text: 'Reply sent successfully!' });
        setReplyTicketId(null);
        setReplyMessage('');
        fetchTickets(true);
      }
    } catch (err) {
      setTicketMsg({ type: 'error', text: err.response?.data?.message || 'Failed to send reply.' });
    } finally {
      setTicketActionLoading(false);
    }
  };

  const handleCloseTicket = async (id) => {
    if (!window.confirm('Close this ticket without a new reply?')) return;
    setTicketActionLoading(true);
    setTicketMsg(null);
    try {
      const res = await api.put(`/support/tickets/${id}/reply`, {
        adminReply: 'Ticket closed by Admin.',
        status: 'closed'
      });
      if (res.data.status === 'success') {
        setTicketMsg({ type: 'success', text: 'Ticket closed.' });
        fetchTickets(true);
      }
    } catch (err) {
      setTicketMsg({ type: 'error', text: err.response?.data?.message || 'Failed to close ticket.' });
    } finally {
      setTicketActionLoading(false);
    }
  };

  // System Settings States
  const [sysSettings, setSysSettings] = useState({
    guestVideoLimit: 5,
    userVideoLimit: 100,
    limitResetDays: 1,
    adsPercentage: 0,
    freeAccessActive: true,
    adsLink: 'https://www.effectivecpmnetwork.com/x4kr5y2q5?key=4798267cd8dced9553dc4fe01d46a87f',
    watchCountToEarn: 3,
    coinsRewardAmount: 5
  });
  const [loadingSysSettings, setLoadingSysSettings] = useState(false);
  const [savingSysSettings, setSavingSysSettings] = useState(false);
  const [sysSettingsMsg, setSysSettingsMsg] = useState(null);

  // Reported Videos Moderator States
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportsMsg, setReportsMsg] = useState(null);

  const fetchReports = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingReports(true);
    try {
      const res = await api.get('/admin/reports');
      if (res.data.status === 'success') {
        setReports(res.data.data || []);
      }
    } catch (_) {}
    if (!isSilent) setLoadingReports(false);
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
        fetchReports(true);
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

  const fetchPlans = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingPlans(true);
    try {
      const res = await api.get('/users/plans');
      if (res.data.status === 'success') {
        setPlans(res.data.data || []);
      }
    } catch (_) {}
    if (!isSilent) setLoadingPlans(false);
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
        fetchPlans(true);
      }
    } catch (err) {
      setPlansMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update plan price.' });
    } finally {
      setPlanSavingId(null);
    }
  };

  const fetchDevPlans = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingDevPlans(true);
    try {
      const res = await api.get('/admin/developer-plans');
      if (res.data.status === 'success') {
        setDevPlans(res.data.data || []);
      }
    } catch (_) {}
    if (!isSilent) setLoadingDevPlans(false);
  };

  const handleDevPlanInputChange = (id, field, value) => {
    setDevPlans(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, [field]: value };
      }
      return p;
    }));
  };

  const handleUpdateDevPlan = async (planId, price, origPrice, requestLimit) => {
    setDevPlanSavingId(planId);
    setDevPlansMsg(null);
    try {
      const res = await api.put(`/admin/developer-plans/${planId}`, {
        price: parseFloat(price),
        origPrice: parseFloat(origPrice),
        requestLimit: parseInt(requestLimit)
      });
      if (res.data.status === 'success') {
        setDevPlansMsg({ type: 'success', text: 'Developer plan pricing updated successfully!' });
        fetchDevPlans(true);
      }
    } catch (err) {
      setDevPlansMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update developer plan pricing.' });
    } finally {
      setDevPlanSavingId(null);
    }
  };

  const fetchCookies = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingCookies(true);
    try {
      const res = await api.get('/admin/cookies');
      if (res.data.status === 'success') {
        setCookies(res.data.data || []);
      }
    } catch (_) {}
    if (!isSilent) setLoadingCookies(false);
  };

  const fetchSysSettings = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingSysSettings(true);
    try {
      const res = await api.get('/admin/settings');
      if (res.data.status === 'success') {
        setSysSettings(res.data.data);
      }
    } catch (_) {}
    if (!isSilent) setLoadingSysSettings(false);
  };

  const handleUpdateSysSettings = async (e) => {
    e.preventDefault();
    setSavingSysSettings(true);
    setSysSettingsMsg(null);
    try {
      const res = await api.put('/admin/settings', sysSettings);
      if (res.data.status === 'success') {
        setSysSettingsMsg({ type: 'success', text: 'Global system settings updated successfully!' });
        fetchSysSettings(true);
        if (typeof fetchSettings === 'function') {
          fetchSettings();
        }
      }
    } catch (err) {
      setSysSettingsMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update system settings.' });
    } finally {
      setSavingSysSettings(false);
    }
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
    fetchDevPlans();
    fetchReports();
    fetchAdminPosts();
    fetchSysSettings();
    fetchTickets();
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (location.state && location.state.editPost) {
      handleStartEditPost(location.state.editPost);
      // Clear location state to prevent re-triggering
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  const fetchAdminPosts = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoadingAdminPosts(true);
    try {
      const res = await api.get('/admin/notifications');
      if (res.data.status === 'success') {
        setAdminPosts(res.data.data || []);
      }
    } catch (_) {}
    if (!isSilent) setLoadingAdminPosts(false);
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setBroadcastLoading(true);
    setBroadcastSuccess(false);
    setBroadcastMsg(null);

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
      let res;
      if (editingPostId) {
        res = await api.put(`/admin/notifications/${editingPostId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.post('/admin/notifications', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.status === 'success') {
        setBroadcastSuccess(true);
        setBroadcastMsg({
          type: 'success',
          text: editingPostId ? 'Announcement updated successfully!' : 'Announcement broadcasted successfully!'
        });
        setTitle('');
        setMessage('');
        setImageUrl('');
        setImageFile(null);
        setImagePreview('');
        setEditingPostId(null);
        try { localStorage.removeItem('notifications_cache'); } catch (_) {}
        fetchAdminPosts(true);
        setTimeout(() => {
          setBroadcastSuccess(false);
          setBroadcastMsg(null);
        }, 3000);
      }
    } catch (err) {
      console.error('Failed to post announcement:', err.message);
      setBroadcastMsg({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to submit announcement.'
      });
    } finally {
      setBroadcastLoading(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    setBroadcastMsg(null);
    try {
      const res = await api.delete(`/admin/notifications/${id}`);
      if (res.data.status === 'success') {
        setBroadcastMsg({ type: 'success', text: 'Announcement deleted successfully.' });
        try { localStorage.removeItem('notifications_cache'); } catch (_) {}
        fetchAdminPosts(true);
      }
    } catch (err) {
      setBroadcastMsg({ type: 'error', text: 'Failed to delete announcement.' });
    }
  };

  const handleStartEditPost = (post) => {
    setEditingPostId(post.id);
    setTitle(post.title || '');
    setMessage(post.message || '');
    setType(post.type || 'info');
    setTargetRole(post.targetRole || 'all');
    setImageUrl(post.image || '');
    setImagePreview(post.image || '');
    setImageFile(null);
    window.scrollTo({ top: 350, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingPostId(null);
    setTitle('');
    setMessage('');
    setType('info');
    setTargetRole('all');
    setImageUrl('');
    setImagePreview('');
    setImageFile(null);
  };

  const handleAddCookie = async (e) => {
    e.preventDefault();
    if (!newCookieName.trim() || !newCookieValue.trim()) return;
    setCookieSaving(true);
    setCookieMsg(null);
    try {
      const res = await api.post('/admin/cookies', {
        name: newCookieName.trim(),
        value: newCookieValue.trim(),
        serverName: newCookieServerName.trim() || undefined,
        tier: newCookieTier,
        email: newCookieEmail.trim(),
        password: newCookiePassword.trim()
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: `Cookie added successfully as ${newCookieTier === 'premium' ? '⭐ Premium' : '🔵 Normal'}!` });
        setNewCookieName('');
        setNewCookieValue('');
        setNewCookieServerName('');
        setNewCookieTier('normal');
        setNewCookieEmail('');
        setNewCookiePassword('');
        fetchCookies(true);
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
        fetchCookies(true);
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: 'Failed to delete cookie.' });
    }
  };

  const handleUpdateCookieValue = async (id, newValue, newServerName) => {
    setCookieSaving(true);
    setCookieMsg(null);
    try {
      const res = await api.put(`/admin/cookies/${id}`, {
        value: newValue ? newValue.trim() : undefined,
        serverName: newServerName ? newServerName.trim() : undefined
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Cookie updated successfully!' });
        setEditingCookieId(null);
        setEditingValue('');
        setEditingServerName('');
        fetchCookies(true);
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update cookie.' });
    } finally {
      setCookieSaving(false);
    }
  };

  const handleToggleTier = async (id, newTier) => {
    setCookieMsg(null);
    try {
      const res = await api.put(`/admin/cookies/${id}`, {
        tier: newTier
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: `Cookie tier updated to ${newTier === 'premium' ? '⭐ Premium' : '🔵 Normal'}!` });
        fetchCookies(true);
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: 'Failed to update cookie tier.' });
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
        fetchCookies(true);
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
        fetchCookies(true);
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

  const handleRenewCookie = async (id) => {
    setRenewingCookieId(id);
    setCookieMsg(null);
    try {
      const res = await api.post(`/admin/cookies/${id}/renew`);
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: res.data.message || 'Cookie renewed successfully!' });
        fetchCookies(true);
      }
    } catch (err) {
      setCookieMsg({ 
        type: 'error', 
        text: err.response?.data?.message || err.message || 'Cookie renewal failed.' 
      });
    } finally {
      setRenewingCookieId(null);
    }
  };

  const handleResetAllCookieStats = async () => {
    if (!window.confirm('Are you sure you want to reset statistics (Requests, Success, Failed) for ALL cookies to 0?')) return;
    setCookieMsg(null);
    try {
      const res = await api.post('/admin/cookies/reset-stats');
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'All cookie statistics have been reset successfully!' });
        fetchCookies(true);
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to reset statistics.' });
    }
  };

  const handleResetCookieStats = async (id) => {
    if (!window.confirm('Are you sure you want to reset statistics (Requests, Success, Failed) for this cookie to 0?')) return;
    setCookieMsg(null);
    try {
      const res = await api.put(`/admin/cookies/${id}`, {
        resetStats: true
      });
      if (res.data.status === 'success') {
        setCookieMsg({ type: 'success', text: 'Cookie statistics have been reset successfully!' });
        fetchCookies(true);
      }
    } catch (err) {
      setCookieMsg({ type: 'error', text: err.response?.data?.message || 'Failed to reset statistics.' });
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

          {/* 📊 User Video Watch Analytics Panel */}
          <GlassCard className="border border-white/5 flex flex-col gap-6 p-6" hover={false}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <span>User Video Watch Analytics</span>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full uppercase font-black">Live</span>
                  </h3>
                  <p className="text-xs text-brand-muted">Real-time video streaming analysis & user activity tracking</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchAnalytics(false)}
                  disabled={loadingAnalytics}
                  className="bg-white/5 hover:bg-white/10 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalytics ? 'animate-spin text-cyan-400' : ''}`} />
                  <span>Refresh Data</span>
                </button>
              </div>
            </div>

            {/* Realtime Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900/60 border border-white/5 p-4 rounded-xl flex items-center gap-3">
                <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider block">Active Streamers (Last 60m)</span>
                  <span className="text-xl font-black text-white">{analyticsData?.summary?.activeUsersLast60Mins ?? 0} Users</span>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-white/5 p-4 rounded-xl flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-lg">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider block">Videos Watched (Last 60m)</span>
                  <span className="text-xl font-black text-white">{analyticsData?.summary?.totalRecentStreams ?? 0} Plays</span>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-white/5 p-4 rounded-xl flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider block">Top Streamer (Last 60m)</span>
                  <span className="text-sm font-black text-emerald-400 truncate max-w-[150px] block">{analyticsData?.summary?.topRecentUser || 'None'}</span>
                </div>
              </div>
            </div>

            {/* Tab Toggle */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-2 mt-2">
              <button
                onClick={() => setAnalyticsTab('recent')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  analyticsTab === 'recent'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-brand-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Recent Watch Activity (Last 60 Mins)</span>
              </button>

              <button
                onClick={() => setAnalyticsTab('overall')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  analyticsTab === 'overall'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'text-brand-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Top Viewers Leaderboard (Overall)</span>
              </button>
            </div>

            {/* Table Views */}
            {loadingAnalytics ? (
              <div className="text-center py-8 text-brand-muted text-xs font-semibold">Loading stream analytics...</div>
            ) : (
              <div>
                {analyticsTab === 'recent' ? (
                  /* Last 60 Mins Active Users Table */
                  <div className="overflow-x-auto">
                    {analyticsData?.recentActiveUsers?.length === 0 ? (
                      <div className="text-center py-8 text-brand-muted text-xs">No active video streaming recorded in the last 60 minutes.</div>
                    ) : (
                      <table className="w-full text-left text-xs text-brand-muted">
                        <thead className="bg-white/[0.02] uppercase text-[9px] tracking-wider text-white/50 border-b border-white/5">
                          <tr>
                            <th className="py-3 px-4">User</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-4 text-center">Videos (Last 60m)</th>
                            <th className="py-3 px-4 text-center">Total Lifetime Streams</th>
                            <th className="py-3 px-4 text-right">Last Watched Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {analyticsData?.recentActiveUsers?.map((u, idx) => (
                            <tr key={u.uid + idx} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3 px-4 font-bold text-white flex items-center gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] font-black">{idx + 1}</span>
                                <div className="flex flex-col min-w-0">
                                  <span className="text-white truncate max-w-[180px]">{u.username}</span>
                                  <span className="text-[10px] text-brand-muted truncate max-w-[180px]">{u.email}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                  u.role === 'admin' ? 'bg-cyan-500/20 text-cyan-400' : u.role === 'premium' ? 'bg-amber-500/20 text-amber-400' : 'bg-white/10 text-white/70'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-center font-black text-cyan-400 text-sm">
                                🔥 {u.recentCount} vids
                              </td>
                              <td className="py-3 px-4 text-center font-bold text-white/80">
                                {u.totalStreams}
                              </td>
                              <td className="py-3 px-4 text-right text-[11px] text-white/90 font-mono">
                                {u.lastWatchedAt ? new Date(u.lastWatchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                ) : (
                  /* Top Viewers Overall Table */
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-brand-muted">
                      <thead className="bg-white/[0.02] uppercase text-[9px] tracking-wider text-white/50 border-b border-white/5">
                        <tr>
                          <th className="py-3 px-4">Rank & User</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4 text-center">Total Videos Watched</th>
                          <th className="py-3 px-4 text-center">Total Downloads</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {analyticsData?.topViewersOverall?.map((u, idx) => (
                          <tr key={u.uid} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3 px-4 font-bold text-white flex items-center gap-2.5">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                                idx === 0 ? 'bg-amber-400 text-black shadow-[0_0_10px_rgba(251,191,36,0.5)]' :
                                idx === 1 ? 'bg-slate-300 text-black' :
                                idx === 2 ? 'bg-amber-700 text-white' : 'bg-white/10 text-white/70'
                              }`}>
                                {idx + 1}
                              </span>
                              <div className="flex flex-col min-w-0">
                                <span className="text-white truncate max-w-[180px]">{u.username}</span>
                                <span className="text-[10px] text-brand-muted truncate max-w-[180px]">{u.email}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                u.role === 'admin' ? 'bg-cyan-500/20 text-cyan-400' : u.role === 'premium' ? 'bg-amber-500/20 text-amber-400' : 'bg-white/10 text-white/70'
                              }`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center font-black text-amber-400 text-sm">
                              🎬 {u.totalStreams}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-white/80">
                              📥 {u.totalDownloads}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* System Status Panel */}
            <div className="lg:col-span-5">
              <GlassCard className="border border-white/5 flex flex-col gap-6" hover={false}>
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

              {/* Announcements Manager */}
              <div className="mt-8">
                <GlassCard className="border border-white/5 flex flex-col gap-6" hover={false}>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Megaphone className="w-4.5 h-4.5 text-brand-primary" />
                    <span>Manage Previous Posts</span>
                  </h3>

                  {loadingAdminPosts ? (
                    <div className="text-center py-6 text-brand-muted text-xs font-semibold">Loading announcements...</div>
                  ) : adminPosts.length === 0 ? (
                    <div className="text-center py-6 text-brand-muted text-xs font-semibold italic bg-black/20 rounded-xl border border-white/5">
                      No announcements posted yet.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 overflow-y-auto max-h-[400px] pr-1.5 scrollbar-thin">
                      {adminPosts.map((post) => (
                        <div key={post.id} className="p-3.5 bg-white/5 border border-white/5 rounded-2xl flex flex-col gap-2.5 hover:border-white/10 transition-all">
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex flex-col gap-1 min-w-0">
                              <span className="text-xs font-black text-white leading-snug break-all line-clamp-1">{post.title}</span>
                              <span className="text-[9px] text-brand-muted font-bold">
                                {post.createdAt ? new Date(post.createdAt._seconds ? post.createdAt._seconds * 1000 : post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                                {' • '}
                                <span className="uppercase text-brand-primary font-black text-[8px]">{post.type}</span>
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleStartEditPost(post)}
                                className="px-2 py-1 bg-brand-primary/10 border border-brand-primary/20 hover:bg-brand-primary/20 text-brand-primary text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post.id)}
                                className="px-2 py-1 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-[#ef4444] text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          {post.image && (
                            <div className="aspect-video w-full rounded-lg overflow-hidden bg-black/40 border border-white/5">
                              <img src={post.image} alt="Announcement" className="w-full h-full object-cover" />
                            </div>
                          )}
                          <p className="text-[11px] text-[#94a3b8] leading-relaxed line-clamp-2">{post.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              </div>
            </div>

            {/* Broadcast Notice Form */}
            <div className="lg:col-span-7">
              <GlassCard className="border border-white/5" hover={false}>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
                  <Megaphone className="w-4.5 h-4.5 text-brand-primary" />
                  <span>{editingPostId ? 'Edit System Announcement' : 'Broadcast System Announcement'}</span>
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

                {broadcastMsg && (
                  <div className={`mb-6 p-4 rounded-xl text-sm flex items-center gap-2.5 border ${
                    broadcastMsg.type === 'success'
                      ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                      : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
                  }`}>
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <span>{broadcastMsg.text}</span>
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

                  <div className="flex gap-3 mt-4">
                    <button
                      type="submit"
                      disabled={broadcastLoading}
                      className="flex-1 btn-primary py-3 px-6 text-sm font-bold flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>{broadcastLoading ? 'Saving...' : (editingPostId ? 'Save Changes' : 'Launch Broadcast')}</span>
                    </button>

                    {editingPostId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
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
              <div className="md:col-span-3 flex flex-col gap-1.5">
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

              <div className="md:col-span-3 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Server Name</label>
                <input
                  type="text"
                  required
                  value={newCookieServerName}
                  onChange={(e) => setNewCookieServerName(e.target.value)}
                  placeholder="e.g. Server 01"
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-warning/50 transition-colors"
                />
              </div>

              <div className="md:col-span-4 flex flex-col gap-1.5">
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

              {/* ⭐ Tier Selector */}
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Cookie Tier</label>
                <select
                  value={newCookieTier}
                  onChange={(e) => setNewCookieTier(e.target.value)}
                  className="w-full px-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-warning/50 transition-colors cursor-pointer"
                >
                  <option value="premium" className="bg-brand-bg text-yellow-400">⭐ Premium</option>
                  <option value="normal" className="bg-brand-bg text-blue-400">🔵 Normal</option>
                </select>
              </div>

              {/* Email Input */}
              <div className="md:col-span-5 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Account Email (Optional - for Auto Renew)</label>
                <input
                  type="email"
                  value={newCookieEmail}
                  onChange={(e) => setNewCookieEmail(e.target.value)}
                  placeholder="e.g. user@gmail.com"
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-warning/50 transition-colors"
                />
              </div>

              {/* Password Input */}
              <div className="md:col-span-5 flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Account Password (Optional - for Auto Renew)</label>
                <input
                  type="password"
                  value={newCookiePassword}
                  onChange={(e) => setNewCookiePassword(e.target.value)}
                  placeholder="Account password..."
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-warning/50 transition-colors"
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
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-success animate-ping"></span>
                      <span>Active Rotation Pool ({cookies.filter(c => c.status === 'active').length})</span>
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetAllCookieStats}
                        className="text-[10px] text-brand-error hover:text-white bg-brand-error/10 hover:bg-brand-error border border-brand-error/20 hover:border-brand-error/40 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all duration-200 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset All Stats</span>
                      </button>
                    </div>
                  </div>
                  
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
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-white">{cookie.name}</span>
                                {/* ⭐ Tier Selector Dropdown */}
                                <select
                                  value={cookie.tier || cookie.cookieType || 'normal'}
                                  onChange={(e) => handleToggleTier(cookie.id, e.target.value)}
                                  className={`text-[9px] font-black px-1.5 py-0.5 rounded border focus:outline-none cursor-pointer transition-colors ${
                                    (cookie.tier || cookie.cookieType || 'normal') === 'premium'
                                      ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400'
                                      : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                                  }`}
                                >
                                  <option value="normal" className="bg-brand-bg text-blue-400 font-bold">🔵 NORMAL</option>
                                  <option value="premium" className="bg-brand-bg text-yellow-400 font-bold">⭐ PREMIUM</option>
                                </select>
                              </div>
                              <span className="text-[10px] text-brand-muted font-mono mt-0.5">
                                Server: <span className={cookie.serverName ? "text-brand-primary font-bold" : "text-amber-500 font-bold"}>{cookie.serverName || 'Not Set (Server 01)'}</span> • ndus: {cookie.value.substring(0, 8)}...{cookie.value.slice(-4)}
                                {cookie.email && <span className="text-white font-semibold"> • {cookie.email}</span>}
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

                          {editingCookieId === cookie.id ? (
                            <div className="flex flex-col gap-2 bg-black/40 p-3 rounded-xl border border-white/10 animate-fadeIn mt-1">
                              <div className="flex flex-col gap-1">
                                <label className="text-[9px] text-[#94a3b8] font-bold uppercase">{cookie.serverName ? "Edit Server Name" : "Add Server Name"}</label>
                                <input
                                  type="text"
                                  value={editingServerName}
                                  onChange={(e) => setEditingServerName(e.target.value)}
                                  placeholder="e.g. Server 01"
                                  className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white focus:outline-none"
                                />
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="text-[9px] text-[#94a3b8] font-bold uppercase">Cookie Value (ndus)</label>
                                <input
                                  type="password"
                                  value={editingValue}
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  placeholder="Paste new ndus value (optional)..."
                                  className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white font-mono focus:outline-none"
                                />
                              </div>
                              <div className="flex justify-end gap-2 mt-1">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCookieValue(cookie.id, editingValue, editingServerName)}
                                  className="bg-brand-success hover:bg-brand-success/80 text-black px-3 py-1.5 rounded-lg text-xs font-bold"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setEditingCookieId(null); setEditingValue(''); setEditingServerName(''); }}
                                  className="bg-white/5 border border-white/10 text-white px-3 py-1.5 rounded-lg text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-6 gap-2 border-t border-white/5 pt-2 mt-1">
                              <button
                                type="button"
                                disabled={verifyingCookieId === cookie.id}
                                onClick={() => handleVerifyCookie(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-primary font-bold py-2 rounded bg-brand-primary/5 border border-brand-primary/10 hover:bg-brand-primary/10 transition-all disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                {verifyingCookieId === cookie.id && <RefreshCw className="w-3 h-3 animate-spin" />}
                                <span>Verify</span>
                              </button>
                              <button
                                type="button"
                                disabled={!cookie.email || !cookie.password || renewingCookieId === cookie.id}
                                onClick={() => handleRenewCookie(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-amber-400 font-bold py-2 rounded bg-amber-500/5 border border-amber-500/10 hover:bg-amber-500/10 disabled:opacity-30 disabled:hover:bg-amber-500/10 transition-all flex items-center justify-center gap-1 cursor-pointer"
                                title={!cookie.email || !cookie.password ? "Setup Email & Password to use Auto Renew" : "Auto Renew using Puppeteer"}
                              >
                                {renewingCookieId === cookie.id && <RefreshCw className="w-3 h-3 animate-spin" />}
                                <span>Auto Renew</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => { setEditingCookieId(cookie.id); setEditingValue(''); setEditingServerName(cookie.serverName || ''); }}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-success font-bold py-2 rounded bg-brand-success/5 border border-brand-success/10 hover:bg-brand-success/10 transition-all flex items-center justify-center cursor-pointer"
                              >
                                Edit Info
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(cookie.id, 'active')}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-warning font-bold py-2 rounded bg-brand-warning/5 border border-brand-warning/10 hover:bg-brand-warning/10 transition-all flex items-center justify-center"
                              >
                                Expire
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResetCookieStats(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-purple-400 font-bold py-2 rounded bg-purple-500/5 border border-purple-500/10 hover:bg-purple-500/10 transition-all flex items-center justify-center cursor-pointer"
                              >
                                Reset
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCookie(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-error font-bold py-2 rounded bg-brand-error/5 border border-brand-error/10 hover:bg-brand-error/10 transition-all flex items-center justify-center cursor-pointer"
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
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-white">{cookie.name}</span>
                                {/* ⭐ Tier Selector Dropdown */}
                                <select
                                  value={cookie.tier || cookie.cookieType || 'normal'}
                                  onChange={(e) => handleToggleTier(cookie.id, e.target.value)}
                                  className={`text-[9px] font-black px-1.5 py-0.5 rounded border focus:outline-none cursor-pointer transition-colors ${
                                    (cookie.tier || cookie.cookieType || 'normal') === 'premium'
                                      ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400'
                                      : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                                  }`}
                                >
                                  <option value="normal" className="bg-brand-bg text-blue-400 font-bold">🔵 NORMAL</option>
                                  <option value="premium" className="bg-brand-bg text-yellow-400 font-bold">⭐ PREMIUM</option>
                                </select>
                              </div>
                              <span className="text-[10px] text-brand-muted font-mono mt-0.5">
                                Server: <span className={cookie.serverName ? "text-brand-primary font-bold" : "text-amber-500 font-bold"}>{cookie.serverName || 'Not Set (Server 01)'}</span> • Old ndus: {cookie.value.substring(0, 8)}...{cookie.value.slice(-4)}
                                {cookie.email && <span className="text-white font-semibold"> • {cookie.email}</span>}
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
                            <div className="flex flex-col gap-2 bg-black/40 p-3 rounded-xl border border-white/10 animate-fadeIn mt-1">
                              <div className="flex flex-col gap-1">
                                <label className="text-[9px] text-[#94a3b8] font-bold uppercase">{cookie.serverName ? "Edit Server Name" : "Add Server Name"}</label>
                                <input
                                  type="text"
                                  value={editingServerName}
                                  onChange={(e) => setEditingServerName(e.target.value)}
                                  placeholder="e.g. Server 01"
                                  className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white focus:outline-none"
                                />
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="text-[9px] text-[#94a3b8] font-bold uppercase">Cookie Value (ndus)</label>
                                <input
                                  type="password"
                                  value={editingValue}
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  placeholder="Paste new ndus value (optional)..."
                                  className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-xs text-white font-mono focus:outline-none"
                                />
                              </div>
                              <div className="flex justify-end gap-2 mt-1">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCookieValue(cookie.id, editingValue, editingServerName)}
                                  className="bg-brand-success hover:bg-brand-success/80 text-black px-3 py-1.5 rounded-lg text-xs font-bold"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setEditingCookieId(null); setEditingValue(''); setEditingServerName(''); }}
                                  className="bg-white/5 border border-white/10 text-white px-3 py-1.5 rounded-lg text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-6 gap-2 border-t border-white/5 pt-2 mt-1">
                              <button
                                type="button"
                                disabled={verifyingCookieId === cookie.id}
                                onClick={() => handleVerifyCookie(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-primary font-bold py-2 rounded bg-brand-primary/5 border border-brand-primary/10 hover:bg-brand-primary/10 transition-all disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                {verifyingCookieId === cookie.id && <RefreshCw className="w-3 h-3 animate-spin" />}
                                <span>Verify</span>
                              </button>
                              <button
                                type="button"
                                disabled={!cookie.email || !cookie.password || renewingCookieId === cookie.id}
                                onClick={() => handleRenewCookie(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-amber-400 font-bold py-2 rounded bg-amber-500/5 border border-amber-500/10 hover:bg-amber-500/10 disabled:opacity-30 disabled:hover:bg-amber-500/10 transition-all flex items-center justify-center gap-1 cursor-pointer"
                                title={!cookie.email || !cookie.password ? "Setup Email & Password to use Auto Renew" : "Auto Renew using Puppeteer"}
                              >
                                {renewingCookieId === cookie.id && <RefreshCw className="w-3 h-3 animate-spin" />}
                                <span>Auto Renew</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => { setEditingCookieId(cookie.id); setEditingValue(''); setEditingServerName(cookie.serverName || ''); }}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-success font-bold py-2 rounded bg-brand-success/5 border border-brand-success/10 hover:bg-brand-success/10 transition-all flex items-center justify-center cursor-pointer"
                              >
                                Edit Info
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(cookie.id, 'expired')}
                                className="col-span-2 text-xs sm:text-[10px] text-purple-400 font-bold py-2 rounded bg-purple-500/5 border border-purple-500/10 hover:bg-purple-500/10 transition-all flex items-center justify-center cursor-pointer"
                              >
                                Force Active
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResetCookieStats(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-purple-400 font-bold py-2 rounded bg-purple-500/5 border border-purple-500/10 hover:bg-purple-500/10 transition-all flex items-center justify-center cursor-pointer"
                              >
                                Reset
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCookie(cookie.id)}
                                className="col-span-2 text-xs sm:text-[10px] text-brand-error font-bold py-2 rounded bg-brand-error/5 border border-brand-error/10 hover:bg-brand-error/10 transition-all flex items-center justify-center cursor-pointer"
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

          {/* ─── Developer API Pricing Plans Manager ─── */}
          <GlassCard className="border border-white/5 mt-8" hover={false}>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Crown className="w-5 h-5 text-brand-primary fill-brand-primary/20" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Developer API Pricing Plans Manager</h3>
                  <p className="text-xs text-brand-muted mt-0.5">Manage rates and request limits for Monthly and Yearly Developer API plans</p>
                </div>
              </div>
            </div>

            {devPlansMsg && (
              <div className={`mb-5 p-3.5 rounded-xl text-xs font-semibold border ${
                devPlansMsg.type === 'success'
                  ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                  : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
              }`}>
                {devPlansMsg.text}
              </div>
            )}

            {loadingDevPlans ? (
              <div className="text-center py-10 text-brand-muted text-xs font-semibold">Loading developer plans configuration...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {devPlans.map((plan) => {
                  const discountVal = plan.origPrice ? Math.round(((plan.origPrice - plan.price) / plan.origPrice) * 100) : 0;
                  return (
                    <div key={plan.id} className="flex flex-col gap-4 p-5 bg-white/5 border border-white/5 rounded-2xl hover:border-white/10 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white">{plan.name}</span>
                          <span className="text-[10px] text-brand-muted mt-0.5 font-bold uppercase tracking-wider">{plan.badge || 'API Plan Option'}</span>
                        </div>
                        <span className="text-[9px] bg-brand-primary/10 border border-brand-primary/20 text-brand-primary px-2 py-0.5 rounded font-black uppercase tracking-wider">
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
                            onChange={(e) => handleDevPlanInputChange(plan.id, 'price', e.target.value)}
                            placeholder="e.g. 1599"
                            className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors font-bold"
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
                            onChange={(e) => handleDevPlanInputChange(plan.id, 'origPrice', e.target.value)}
                            placeholder="e.g. 2499"
                            className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors font-bold"
                          />
                        </div>

                        {/* Request Limit */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">API Key Requests Limit</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={plan.requestLimit}
                            onChange={(e) => handleDevPlanInputChange(plan.id, 'requestLimit', e.target.value)}
                            placeholder="e.g. 5000"
                            className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors font-bold"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={devPlanSavingId === plan.id}
                        onClick={() => handleUpdateDevPlan(plan.id, plan.price, plan.origPrice, plan.requestLimit)}
                        className="w-full mt-2 bg-brand-primary hover:bg-brand-primary/85 disabled:opacity-50 text-black py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-lg"
                      >
                        {devPlanSavingId === plan.id ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-black" />
                        )}
                        <span>Save Pricing & Limits</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>

          {/* ─── Global System Settings Manager ─── */}
          <GlassCard className="border border-white/5 mt-8" hover={false}>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Crown className="w-5 h-5 text-indigo-400 fill-indigo-400/20" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">System Limitations & Ads Config</h3>
                  <p className="text-xs text-brand-muted mt-0.5">Configure daily video streaming/downloading quotas and ad frequency for free users</p>
                </div>
              </div>

              {/* Status Badge */}
              <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border ${
                sysSettings.freeAccessActive 
                  ? 'bg-brand-success/10 border-brand-success/20 text-brand-success' 
                  : 'bg-brand-muted/10 border-white/10 text-brand-muted'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sysSettings.freeAccessActive ? 'bg-brand-success' : 'bg-brand-muted'}`}></span>
                <span>{sysSettings.freeAccessActive ? 'Free Access Active' : 'Trial Mode Active'}</span>
              </div>
            </div>

            {sysSettingsMsg && (
              <div className={`mb-5 p-3.5 rounded-xl text-xs font-semibold border ${
                sysSettingsMsg.type === 'success'
                  ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                  : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
              }`}>
                {sysSettingsMsg.text}
              </div>
            )}

            {loadingSysSettings ? (
              <div className="text-center py-10 text-brand-muted text-xs font-semibold">Loading system settings...</div>
            ) : (
              <form onSubmit={handleUpdateSysSettings} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Free Access Active Switch */}
                  <div className="flex flex-col gap-2.5 p-4 bg-white/5 border border-white/5 rounded-2xl">
                    <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Free Access Limit Status</label>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-white font-semibold">Enable Free Limits</span>
                      <button
                        type="button"
                        onClick={() => setSysSettings(prev => ({ ...prev, freeAccessActive: !prev.freeAccessActive }))}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          sysSettings.freeAccessActive ? 'bg-indigo-500' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            sysSettings.freeAccessActive ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                    <span className="text-[10px] text-brand-muted leading-snug mt-1">
                      If active, limits daily videos watched instead of enforcing a 10-minute watch trial.
                    </span>
                  </div>

                  {/* Registered User Video Limit */}
                  <div className="flex flex-col gap-1.5 p-4 bg-white/5 border border-white/5 rounded-2xl">
                    <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Free User Limit (Videos)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={sysSettings.userVideoLimit}
                      onChange={(e) => setSysSettings(prev => ({ ...prev, userVideoLimit: parseInt(e.target.value) || 0 }))}
                      disabled={!sysSettings.freeAccessActive}
                      placeholder="e.g. 100"
                      className="w-full mt-1 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-bold focus:outline-none focus:border-indigo-500/50 disabled:opacity-50 transition-all"
                    />
                    <span className="text-[10px] text-brand-muted leading-snug">
                      Max videos a registered free user can stream/download in reset period.
                    </span>
                  </div>

                  {/* Guest User Video Limit */}
                  <div className="flex flex-col gap-1.5 p-4 bg-white/5 border border-white/5 rounded-2xl">
                    <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Guest User Limit (Videos)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={sysSettings.guestVideoLimit}
                      onChange={(e) => setSysSettings(prev => ({ ...prev, guestVideoLimit: parseInt(e.target.value) || 0 }))}
                      disabled={!sysSettings.freeAccessActive}
                      placeholder="e.g. 5"
                      className="w-full mt-1 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-bold focus:outline-none focus:border-indigo-500/50 disabled:opacity-50 transition-all"
                    />
                    <span className="text-[10px] text-brand-muted leading-snug">
                      Max videos an unregistered guest user can play in reset period.
                    </span>
                  </div>

                  {/* Reset Period Days */}
                  <div className="flex flex-col gap-1.5 p-4 bg-white/5 border border-white/5 rounded-2xl">
                    <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Limit Reset Duration (Days)</label>
                    <input
                      type="number"
                      required
                      min="0.1"
                      step="0.1"
                      value={sysSettings.limitResetDays}
                      onChange={(e) => setSysSettings(prev => ({ ...prev, limitResetDays: parseFloat(e.target.value) || 0 }))}
                      disabled={!sysSettings.freeAccessActive}
                      placeholder="e.g. 1"
                      className="w-full mt-1 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-bold focus:outline-none focus:border-indigo-500/50 disabled:opacity-50 transition-all"
                    />
                    <span className="text-[10px] text-brand-muted leading-snug">
                      Duration in days before the limit usage counts are reset (e.g. 1 = 24 hrs).
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-5 border-t border-white/5 pt-5 mt-1">
                  <h4 className="text-xs font-black text-indigo-400 uppercase tracking-wider">
                    Watch Ads to Earn Coins Config
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Sponsor Ad Link */}
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                      <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Sponsor Ad Smartlink URL</label>
                      <input
                        type="url"
                        required
                        value={sysSettings.adsLink || ''}
                        onChange={(e) => setSysSettings(prev => ({ ...prev, adsLink: e.target.value }))}
                        placeholder="Paste your smartlink URL here..."
                        className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-semibold focus:outline-none focus:border-indigo-500/50 transition-colors"
                      />
                    </div>

                    {/* Required ad views */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Required Ad Views for Reward</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={sysSettings.watchCountToEarn || ''}
                        onChange={(e) => setSysSettings(prev => ({ ...prev, watchCountToEarn: parseInt(e.target.value) || 3 }))}
                        placeholder="e.g. 3"
                        className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-bold focus:outline-none focus:border-indigo-500/50 transition-colors"
                      />
                    </div>

                    {/* Coins amount */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Coins Rewarded Amount</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={sysSettings.coinsRewardAmount || ''}
                        onChange={(e) => setSysSettings(prev => ({ ...prev, coinsRewardAmount: parseInt(e.target.value) || 5 }))}
                        placeholder="e.g. 5"
                        className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-bold focus:outline-none focus:border-indigo-500/50 transition-colors"
                      />
                    </div>

                    {/* Save Button */}
                    <div className="flex flex-col justify-end md:col-span-2">
                      <button
                        type="submit"
                        disabled={savingSysSettings}
                        className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white py-3.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-indigo-500/10 cursor-pointer"
                      >
                        {savingSysSettings ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        )}
                        <span>Save System Settings</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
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

          {/* ─── Support Tickets Manager ─── */}
          <GlassCard className="border border-white/5 mt-8" hover={false}>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Support Tickets Manager</h3>
                  <p className="text-xs text-brand-muted mt-0.5">Review and reply to user support inquiries, bug reports, and feedback</p>
                </div>
              </div>

              {/* Pending Badge */}
              <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg border bg-indigo-500/10 border-indigo-500/20 text-indigo-400">
                <span>{tickets.filter(t => t.status === 'open').length} Open Tickets</span>
              </div>
            </div>

            {ticketMsg && (
              <div className={`mb-5 p-3.5 rounded-xl text-xs font-semibold border ${
                ticketMsg.type === 'success'
                  ? 'bg-brand-success/15 border-brand-success/30 text-brand-success'
                  : 'bg-brand-error/15 border-brand-error/30 text-brand-error'
              }`}>
                {ticketMsg.text}
              </div>
            )}

            {loadingTickets ? (
              <div className="text-center py-10 text-brand-muted text-xs font-semibold">Loading tickets...</div>
            ) : tickets.length === 0 ? (
              <div className="p-6 text-center text-xs text-brand-muted italic bg-black/20 rounded-xl border border-white/5">
                No support tickets available.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {tickets.map((ticket) => (
                  <div key={ticket.id} className="flex flex-col gap-4 p-5 bg-white/5 border border-white/5 rounded-2xl">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="text-sm font-black text-white">{ticket.subject}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] bg-black/40 text-brand-muted px-2 py-0.5 rounded-full border border-white/10 uppercase tracking-wider font-bold">
                            {ticket.type}
                          </span>
                          <span className="text-xs text-brand-muted font-semibold">By: {ticket.name} ({ticket.email})</span>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                         <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          ticket.status === 'open' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                          ticket.status === 'answered' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                          'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                        }`}>
                          {ticket.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-black/30 rounded-xl text-xs text-white/80 leading-relaxed border border-white/5">
                      {ticket.message}
                    </div>

                    {ticket.adminReply && (
                      <div className="p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20 flex flex-col gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400">Admin Reply</span>
                        <p className="text-xs text-indigo-200/80 leading-relaxed">{ticket.adminReply}</p>
                      </div>
                    )}

                    {replyTicketId === ticket.id ? (
                       <form onSubmit={handleReplyTicket} className="flex flex-col gap-3 mt-2 animate-fadeIn">
                         <textarea
                            required
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            placeholder="Type your official response..."
                            rows={3}
                            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50"
                         />
                         <div className="flex items-center justify-end gap-2">
                           <button type="button" onClick={() => { setReplyTicketId(null); setReplyMessage(''); }} className="px-4 py-2 text-[10px] font-bold text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all">Cancel</button>
                           <button type="submit" disabled={ticketActionLoading} className="px-4 py-2 text-[10px] font-bold text-black bg-indigo-400 hover:bg-indigo-500 rounded-xl flex items-center gap-2 transition-all">
                             {ticketActionLoading ? 'Sending...' : 'Send Reply'}
                           </button>
                         </div>
                       </form>
                    ) : (
                      <div className="flex items-center justify-end gap-2 mt-2 pt-4 border-t border-white/5">
                        {ticket.status !== 'closed' && (
                          <button onClick={() => handleCloseTicket(ticket.id)} className="px-4 py-2 text-[10px] font-bold text-zinc-400 bg-zinc-500/10 hover:bg-zinc-500/20 border border-zinc-500/20 rounded-xl transition-all">
                            Close Ticket
                          </button>
                        )}
                        <button onClick={() => { setReplyTicketId(ticket.id); setReplyMessage(ticket.adminReply || ''); }} className="px-4 py-2 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-xl transition-all">
                          {ticket.adminReply ? 'Edit Reply' : 'Reply'}
                        </button>
                      </div>
                    )}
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
