import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { 
  Play, Search, ArrowLeft, Tv, RefreshCw, 
  Flame, User, TrendingUp, Clock, Bookmark, Download, Share2, Flag, Eye, Check, MoreVertical, X, Loader2
} from 'lucide-react';

const ViralVideos = () => {
  const navigate = useNavigate();
  const { isLoggedIn, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('Trending'); // 'Trending' | 'For You' | 'Popular' | 'Recent'
  // Load from sessionStorage if available to prevent page loading flicker when returning back
  const [videos, setVideos] = useState(() => {
    try {
      const cached = sessionStorage.getItem('teraviral_videos_Trending');
      return cached ? JSON.parse(cached) : [];
    } catch (_) {
      return [];
    }
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCursors, setPageCursors] = useState({ 1: null });
  const [nextCursor, setNextCursor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(() => {
    try {
      const cached = sessionStorage.getItem('teraviral_videos_Trending');
      return cached ? false : true; // only show initial full-screen loader if no cache is available
    } catch (_) {
      return true;
    }
  });
  const [error, setError] = useState(null);

  // Admin Edit and Delete States
  const [activeMenuVideoId, setActiveMenuVideoId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editThumbnailFile, setEditThumbnailFile] = useState(null);
  const [editThumbnailPreview, setEditThumbnailPreview] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState(null);
  const [editingVideoId, setEditingVideoId] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const cached = sessionStorage.getItem('teraviral_favorite_ids');
      return cached ? new Set(JSON.parse(cached)) : new Set();
    } catch (_) {
      return new Set();
    }
  });
  const [copiedId, setCopiedId] = useState(null);
  const [isAdultAccepted, setIsAdultAccepted] = useState(() => localStorage.getItem('is_adult_accepted') === 'true');
  const [showTermsModal, setShowTermsModal] = useState(false);

  const fetchPage = async (pageNum) => {
    if (loading) return;
    setLoading(true);
    setError(null);

    const limit = window.innerWidth >= 1024 ? 60 : 30;
    const orderParam = activeTab === 'Recent' ? 'parsedAt' : (activeTab === 'Popular' ? 'viewsCount' : (activeTab === 'Trending' ? 'trending' : (activeTab === 'For You' ? 'forYou' : 'viewsCount')));
    const cursor = pageCursors[pageNum] || null;

    try {
      const res = await api.get(`/video/search?order=${orderParam}&limit=${limit}&lastKey=${cursor || ''}`);
      if (res.data.status === 'success') {
        const newData = res.data.data || [];
        setVideos(newData);
        
        const nextCursorVal = res.data.lastKey;
        setNextCursor(nextCursorVal);

        const updatedCursors = { ...pageCursors };
        if (nextCursorVal) {
          updatedCursors[pageNum + 1] = nextCursorVal;
        }
        setPageCursors(updatedCursors);
        setCurrentPage(pageNum);
        
        try {
          sessionStorage.setItem(`teraviral_videos_${activeTab}`, JSON.stringify(newData));
          sessionStorage.setItem(`teraviral_page_${activeTab}`, String(pageNum));
          sessionStorage.setItem(`teraviral_cursors_${activeTab}`, JSON.stringify(updatedCursors));
        } catch (_) {}
      }
    } catch (err) {
      console.error(`Failed to fetch page ${pageNum}:`, err.message);
      setError('Failed to load videos. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (pageNum) => {
    if (pageNum === currentPage || pageNum < 1) return;
    fetchPage(pageNum);
    const element = document.getElementById('viral-video-grid-start');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const handleRefresh = () => {
    try {
      sessionStorage.removeItem(`teraviral_videos_${activeTab}`);
      sessionStorage.removeItem(`teraviral_page_${activeTab}`);
      sessionStorage.removeItem(`teraviral_cursors_${activeTab}`);
    } catch (_) {}
    
    setVideos([]);
    setCurrentPage(1);
    setPageCursors({ 1: null });
    setNextCursor(null);
    setLoading(true);
    setError(null);
    
    const limit = window.innerWidth >= 1024 ? 60 : 30;
    const orderParam = activeTab === 'Recent' ? 'parsedAt' : (activeTab === 'Popular' ? 'viewsCount' : (activeTab === 'Trending' ? 'trending' : (activeTab === 'For You' ? 'forYou' : 'viewsCount')));
    
    api.get(`/video/search?order=${orderParam}&limit=${limit}`)
      .then(res => {
        if (res.data.status === 'success') {
          const newData = res.data.data || [];
          setVideos(newData);
          const nextCursorVal = res.data.lastKey;
          setNextCursor(nextCursorVal);
          
          const newCursors = { 1: null };
          if (nextCursorVal) {
            newCursors[2] = nextCursorVal;
          }
          setPageCursors(newCursors);
          
          sessionStorage.setItem(`teraviral_videos_${activeTab}`, JSON.stringify(newData));
          sessionStorage.setItem(`teraviral_page_${activeTab}`, '1');
          sessionStorage.setItem(`teraviral_cursors_${activeTab}`, JSON.stringify(newCursors));
        }
      })
      .catch(err => {
        console.error('Failed to refresh videos:', err.message);
        setError('Failed to refresh list.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const fetchFavorites = async () => {
    if (!isLoggedIn) return;
    try {
      const res = await api.get('/favorites/ids');
      if (res.data.status === 'success') {
        const idsArray = res.data.data || [];
        setFavoriteIds(new Set(idsArray));
        sessionStorage.setItem('teraviral_favorite_ids', JSON.stringify(idsArray));
      }
    } catch (_) {}
  };

  useEffect(() => {
    let hasCache = false;
    let cachedPage = 1;
    let cachedCursors = { 1: null };
    try {
      const cached = sessionStorage.getItem(`teraviral_videos_${activeTab}`);
      const pageStr = sessionStorage.getItem(`teraviral_page_${activeTab}`);
      const cursorsStr = sessionStorage.getItem(`teraviral_cursors_${activeTab}`);
      if (cached) {
        setVideos(JSON.parse(cached));
        setLoading(false);
        hasCache = true;
      } else {
        setVideos([]);
        setLoading(true);
      }
      if (pageStr) {
        cachedPage = parseInt(pageStr, 10);
        setCurrentPage(cachedPage);
      } else {
        setCurrentPage(1);
      }
      if (cursorsStr) {
        cachedCursors = JSON.parse(cursorsStr);
        setPageCursors(cachedCursors);
      } else {
        setPageCursors({ 1: null });
      }
    } catch (_) {
      setVideos([]);
      setCurrentPage(1);
      setPageCursors({ 1: null });
      setLoading(true);
    }

    setNextCursor(cachedCursors[cachedPage + 1] || null);

    const getLimit = window.innerWidth >= 1024 ? 60 : 30;
    const orderParam = activeTab === 'Recent' ? 'parsedAt' : (activeTab === 'Popular' ? 'viewsCount' : (activeTab === 'Trending' ? 'trending' : (activeTab === 'For You' ? 'forYou' : 'viewsCount')));
    
    const loadFirstPage = async () => {
      setError(null);
      if (!hasCache) {
        setLoading(true);
      }
      try {
        const cursor = cachedCursors[cachedPage] || null;
        const res = await api.get(`/video/search?order=${orderParam}&limit=${getLimit}&lastKey=${cursor || ''}`);
        if (res.data.status === 'success') {
          const newData = res.data.data || [];
          setVideos(newData);
          const nextCursorVal = res.data.lastKey;
          setNextCursor(nextCursorVal);
          
          const updatedCursors = { ...cachedCursors };
          if (nextCursorVal) {
            updatedCursors[cachedPage + 1] = nextCursorVal;
          }
          setPageCursors(updatedCursors);

          sessionStorage.setItem(`teraviral_videos_${activeTab}`, JSON.stringify(newData));
          sessionStorage.setItem(`teraviral_page_${activeTab}`, String(cachedPage));
          sessionStorage.setItem(`teraviral_cursors_${activeTab}`, JSON.stringify(updatedCursors));
        }
      } catch (err) {
        console.error('Failed to load page:', err.message);
        if (!hasCache) {
          setError('Failed to load viral videos. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadFirstPage();
    fetchFavorites();
  }, [isLoggedIn, activeTab]);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = "TeraViral - Watch & Download Viral TeraBox Videos Online";
    return () => {
      document.title = originalTitle;
    };
  }, []);

  const playVideo = (video) => {
    navigate(`/home?id=${video.id}&autoplay=true`, { state: { video } });
  };

  // Toggle favorite / bookmark state
  const handleToggleFavorite = async (e, videoId) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    const isFav = favoriteIds.has(videoId);
    try {
      if (isFav) {
        await api.delete('/favorites/remove', { data: { videoId } });
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.delete(videoId);
          sessionStorage.setItem('teraviral_favorite_ids', JSON.stringify(Array.from(next)));
          return next;
        });
      } else {
        await api.post('/favorites/add', { videoId });
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.add(videoId);
          sessionStorage.setItem('teraviral_favorite_ids', JSON.stringify(Array.from(next)));
          return next;
        });
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err.message);
    }
  };

  // Direct download handler using the tracking API
  const handleDownload = async (e, video) => {
    e.stopPropagation();
    
    // Open a blank tab immediately to satisfy browser user gesture rules and avoid popup blocking
    const newTab = window.open('about:blank', '_blank');
    if (newTab) {
      newTab.document.write(`
        <div style="background:#0d0f12; color:#f8fafc; font-family:sans-serif; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; margin:0; text-align:center; padding:20px;">
          <h2 style="font-weight:900; font-size:20px; color:#2563eb;">TeraStream Downloader</h2>
          <p style="color:#94a3b8; font-size:14px; margin-top:8px;">Resolving your direct high-speed download link... Please wait.</p>
          <div style="width:36px; height:36px; border:4px solid rgba(255,255,255,0.08); border-top-color:#2563eb; border-radius:50%; margin-top:20px; animation:spin 1s linear infinite;"></div>
          <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
        </div>
      `);
      newTab.document.title = "TeraStream - Downloading...";
    }

    try {
      const res = await api.post('/video/download', { videoId: video.id });
      if (res.data.status === 'success' && res.data.dlink) {
        if (newTab) {
          newTab.location.href = res.data.dlink;
        } else {
          window.location.href = res.data.dlink;
        }
      } else {
        throw new Error('Direct download link could not be parsed.');
      }
    } catch (err) {
      console.error('Download registration failed:', err.message);
      if (newTab) newTab.close();
      alert('Could not resolve direct download link. Try streaming instead.');
    }
  };

  // Share link handler (Copies to clipboard)
  const handleShare = (e, video) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/player?id=${video.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedId(video.id);
      setTimeout(() => setCopiedId(null), 2000);
    }).catch(err => {
      console.error('Copy to clipboard failed:', err.message);
    });
  };

  // Flag report handler
  const handleReport = async (e, videoId) => {
    e.stopPropagation();
    const reason = window.prompt("Why are you reporting this video? (e.g. Spam, Copyright, Explicit)");
    if (reason === null) return; // cancelled

    try {
      const res = await api.post('/video/report', {
        videoId,
        reason: reason.trim() || "No reason specified"
      });
      if (res.data.status === 'success') {
        alert('Thank you! This video has been reported and instantly hidden from public view.');
        setVideos(prev => {
          const updated = prev.filter(v => v.id !== videoId);
          sessionStorage.setItem('teraviral_videos', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to submit report.');
    }
  };

  const toggleMenu = (e, videoId) => {
    e.stopPropagation();
    setActiveMenuVideoId(prev => (prev === videoId ? null : videoId));
  };

  useEffect(() => {
    const handleCloseMenus = () => {
      setActiveMenuVideoId(null);
    };
    window.addEventListener('click', handleCloseMenus);
    return () => window.removeEventListener('click', handleCloseMenus);
  }, []);

  const handleDeleteVideo = async (videoId) => {
    if (!window.confirm('Are you sure you want to permanently delete this video? This action cannot be undone.')) return;
    try {
      const res = await api.delete(`/admin/video/${videoId}`);
      if (res.data.status === 'success') {
        alert('Video successfully deleted.');
        // Update local state and cache
        const updated = videos.filter(v => v.id !== videoId);
        setVideos(updated);
        sessionStorage.setItem('teraviral_videos', JSON.stringify(updated));
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to delete video.');
    }
  };

  const handleEditVideoSubmit = async (e) => {
    e.preventDefault();
    if (!editingVideoId) return;
    setEditSaving(true);
    setEditError(null);

    const formData = new FormData();
    formData.append('title', editTitle);
    if (editThumbnailFile) {
      formData.append('thumbnail', editThumbnailFile);
    }

    try {
      const res = await api.put(`/admin/video/${editingVideoId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.status === 'success') {
        const updatedFields = res.data.data;
        // Update local state and cache
        const updated = videos.map(v => {
          if (v.id === editingVideoId) {
            return {
              ...v,
              title: updatedFields.title || v.title,
              thumbnail: updatedFields.thumbnail || v.thumbnail
            };
          }
          return v;
        });
        setVideos(updated);
        sessionStorage.setItem('teraviral_videos', JSON.stringify(updated));
        alert('Video updated successfully!');
        setShowEditModal(false);
      }
    } catch (err) {
      setEditError(err.response?.data?.message || err.message || 'Failed to update video.');
    } finally {
      setEditSaving(false);
    }
  };

  // Dynamically map quality badge based on file size
  const getQualityBadge = (size) => {
    if (!size) return '720P';
    if (size.toLowerCase().includes('gb')) return '1080P';
    const mb = parseFloat(size);
    if (isNaN(mb)) return '720P';
    if (mb > 150) return '1080P';
    if (mb > 50) return '720P';
    if (mb > 15) return '480P';
    return '360P';
  };

  // Procedural duration generator based on ID hash (keeps them consistent)
  const getDurationBadge = (video) => {
    if (video.duration) return video.duration;
    const hash = video.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 240) + 15; // Between 15s and 4.25 mins
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // Format views to '19.75k' style
  const formatViews = (views) => {
    const count = views || 0;
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return String(count);
  };

  // Date formatter
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = dateStr._seconds ? new Date(dateStr._seconds * 1000) : new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Filter videos based on search input (pre-sorted by backend)
  const getProcessedVideos = () => {
    let list = [...videos];

    // Filter by query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(video => (video.title || '').toLowerCase().includes(q));
    }

    return list;
  };

  const currentProcessedVideos = getProcessedVideos();

  // Return heading label based on selected tab
  const getSectionHeading = () => {
    switch (activeTab) {
      case 'Trending': return 'All Trending';
      case 'For You': return 'For You';
      case 'Popular': return 'Most Popular';
      case 'Recent': return 'Recent Updates';
      default: return 'All Videos';
    }
  };

  const tabsConfig = [
    { id: 'Trending', name: 'Trending', icon: Flame },
    { id: 'For You', name: 'For You', icon: User },
    { id: 'Popular', name: 'Popular', icon: TrendingUp },
    { id: 'Recent', name: 'Recent', icon: Clock }
  ];

  const handleAccept18 = () => {
    localStorage.setItem('is_adult_accepted', 'true');
    setIsAdultAccepted(true);
  };

  const handleExit18 = () => {
    navigate('/home');
  };

  if (!isAdultAccepted) {
    return (
      <div className="fixed inset-0 bg-[#07080a] z-[100] flex flex-col items-center justify-center p-4 font-sans select-none overflow-y-auto">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 filter blur-3xl rounded-full pointer-events-none"></div>
        
        {/* Warning Card */}
        <div className="w-full max-w-md bg-[#111317]/90 border border-zinc-800 rounded-3xl p-8 md:p-10 flex flex-col items-center text-center shadow-2xl relative z-10 backdrop-blur-md">
          {/* 18+ Icon */}
          <div className="w-16 h-16 rounded-full bg-red-600 border-4 border-white flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-red-600/20 mb-6">
            18+
          </div>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-black text-white leading-tight mb-3">
            Adult Content Warning
          </h2>

          {/* Description */}
          <p className="text-sm text-zinc-400 font-bold leading-relaxed mb-8">
            This website contains content intended for adults only. You must be at least 18 years old to proceed.
          </p>

          {/* Accept Button */}
          <button
            onClick={handleAccept18}
            className="w-full py-4 bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-98 text-white font-black text-sm uppercase tracking-wider rounded-2xl transition-all duration-200 cursor-pointer shadow-lg shadow-blue-500/15 mb-4"
          >
            I am 18+ (Enter)
          </button>

          {/* Decline Button */}
          <button
            onClick={handleExit18}
            className="text-xs font-bold text-zinc-500 hover:text-white transition-colors cursor-pointer mb-6"
          >
            I am Under 18 (Exit)
          </button>

          {/* Terms Footer */}
          <p className="text-[11px] text-zinc-500 font-bold">
            By entering, you agree to our{' '}
            <button 
              onClick={() => setShowTermsModal(true)}
              className="text-[#2563eb] hover:underline font-extrabold cursor-pointer"
            >
              Terms of Service
            </button>
            .
          </p>
        </div>

        {/* Terms of Service Modal */}
        {showTermsModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
            <div className="absolute inset-0" onClick={() => setShowTermsModal(false)}></div>
            <div className="w-full max-w-lg bg-[#16181d] border border-zinc-800 rounded-3xl p-6 md:p-8 flex flex-col gap-4 relative z-10 text-left shadow-2xl">
              {/* Close Button */}
              <button 
                onClick={() => setShowTermsModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#94a3b8] hover:text-white cursor-pointer transition-colors"
                aria-label="Close Terms"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-extrabold text-white">Terms of Service</h3>
              <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-wider">Please read these terms carefully before using our service.</p>

              <hr className="border-white/5" />

              <div className="text-xs text-zinc-400 font-semibold leading-relaxed flex flex-col gap-4 overflow-y-auto max-h-80 pr-1">
                <div>
                  <h4 className="font-extrabold text-white mb-1">1. Acceptance of Terms</h4>
                  <p>By accessing TeraViralHub, you agree to comply with these Terms of Service. If you do not agree, please do not use our indexing tools.</p>
                </div>
                
                <div>
                  <h4 className="font-extrabold text-white mb-1">2. Service Description</h4>
                  <p>TVH provides an indexing and metadata-browsing interface for publicly shared TeraBox links. We do not provide file hosting services. All content is accessed directly from third-party sources.</p>
                </div>

                <div>
                  <h4 className="font-extrabold text-white mb-1">3. Prohibited Use</h4>
                  <p>Users must not use the service for any illegal activities or to access unauthorized content. Any attempt to disrupt the service through automated scraps or attacks is strictly prohibited.</p>
                </div>

                <div>
                  <h4 className="font-extrabold text-white mb-1">4. Limitation of Liability</h4>
                  <p>TVH is provided "as is". We are not responsible for the availability, quality, or legality of the content indexed. Users are responsible for evaluating the content they access.</p>
                </div>

                <div>
                  <h4 className="font-extrabold text-white mb-1">5. Modifications</h4>
                  <p>We reserve the right to modify or terminate the service at any time without prior notice. These terms may be updated periodically.</p>
                </div>
              </div>

              <button 
                onClick={() => setShowTermsModal(false)}
                className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-colors mt-2"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 md:gap-8 relative">
      <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full glow-overlay-pink filter blur-3xl opacity-10 pointer-events-none"></div>

      {/* Header View: Back, Title, and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        
        {/* Back Button */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/home')}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-muted hover:text-white transition-colors duration-200 cursor-pointer"
            aria-label="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Box */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search videos..."
            className="w-full pl-4 pr-10 py-2.5 bg-[#16181d]/80 border border-zinc-800 hover:border-zinc-700 focus:border-[#2563eb] rounded-full focus:outline-none focus:shadow-[0_0_15px_rgba(37,99,235,0.15)] text-xs text-white font-semibold placeholder-brand-muted transition-all duration-300"
          />
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted w-4 h-4" />
        </div>
      </div>

      {/* Tabs Capsule Bar */}
      <div className="relative z-10 flex items-center gap-2 overflow-x-auto scrollbar-none py-1 border-b border-white/5 pb-4.5">
        <div className="flex items-center gap-2.5 bg-[#16181d] border border-white/5 rounded-full p-1 shadow-inner">
          {tabsConfig.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all duration-200 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#2563eb] text-white shadow-md'
                    : 'text-[#94a3b8] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Refresh Icon */}
        <button 
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-[#94a3b8] hover:text-white cursor-pointer ml-auto"
          title="Refresh List"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-primary' : ''}`} />
        </button>
      </div>

      {/* Section Title */}
      <div id="viral-video-grid-start" className="relative z-10 flex items-center gap-2 border-l-3 border-[#f97316] pl-2.5 mt-2">
        <h2 className="text-base font-black text-white uppercase tracking-wider">
          {getSectionHeading()}
        </h2>
      </div>

      {/* Main Grid View */}
      <div className="relative z-10 mt-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-9 h-9 border-3 border-[#2563eb]/20 border-t-[#2563eb] rounded-full animate-spin"></div>
            <span className="text-brand-muted text-xs font-bold">Loading resolved streams...</span>
          </div>
        ) : currentProcessedVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-white/5 bg-[#16181d] rounded-3xl text-center gap-3">
            <Tv className="w-12 h-12 text-brand-muted/30 animate-pulse" />
            <span className="text-brand-muted text-xs font-bold">
              {searchQuery ? 'No videos match your search query.' : 'No resolved videos found in database.'}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5.5">
            {currentProcessedVideos.map((video) => (
              <GlassCard 
                key={video.id} 
                onClick={() => playVideo(video)}
                className="flex flex-col gap-2.5 border border-white/5 bg-[#16181d] p-2 md:p-3 cursor-pointer group hover:border-[#2563eb]/20 transition-all duration-300 rounded-3xl"
                hover={false}
              >
                {/* Vertical Aspect Thumbnail */}
                <div className="aspect-[3/4] rounded-2xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-[#2563eb]/20">
                  <img 
                    src={video.thumbnail || 'https://picsum.photos/300/400'} 
                    alt={video.title} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103" 
                  />
                  
                  {/* Badge overlays */}
                  {/* Top-Left Quality */}
                  <div className="absolute top-2.5 left-2.5 bg-[#2563eb] px-1.5 py-0.5 rounded text-[8px] font-black text-white leading-none shadow select-none">
                    {getQualityBadge(video.size)}
                  </div>
                  
                  {/* Top-Right Views count (shifted left if admin to make room for 3-dot menu) */}
                  <div className={`absolute top-2.5 ${isAdmin ? 'right-9' : 'right-2.5'} bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white flex items-center gap-1 shadow select-none`}>
                    <Eye className="w-2.5 h-2.5 text-white" />
                    <span>{formatViews(video.viewsCount)}</span>
                  </div>

                  {/* Admin 3-Dot Options */}
                  {isAdmin && (
                    <div className="absolute top-2.5 right-2.5 z-20 flex flex-col items-end">
                      <button
                        onClick={(e) => toggleMenu(e, video.id)}
                        className="p-1 rounded bg-black/75 hover:bg-black text-white border border-white/10 transition-colors cursor-pointer"
                        title="Moderator options"
                      >
                        <MoreVertical className="w-3 h-3" />
                      </button>
                      
                      {activeMenuVideoId === video.id && (
                        <div className="absolute right-0 top-full mt-1 bg-slate-900 border border-white/10 rounded-xl p-1 flex flex-col gap-1 w-24 backdrop-blur-md z-30 shadow-2xl">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditTitle(video.title);
                              setEditThumbnailFile(null);
                              setEditThumbnailPreview(video.thumbnail);
                              setEditingVideoId(video.id);
                              setShowEditModal(true);
                              setActiveMenuVideoId(null);
                            }}
                            className="text-[9px] text-left px-2 py-1 rounded-md hover:bg-brand-primary/20 text-white font-bold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteVideo(video.id);
                              setActiveMenuVideoId(null);
                            }}
                            className="text-[9px] text-left px-2 py-1 rounded-md hover:bg-red-500/20 text-red-400 font-bold transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bottom-Left Duration */}
                  <div className="absolute bottom-2.5 left-2.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white shadow select-none">
                    {getDurationBadge(video)}
                  </div>

                  {/* Bottom-Right File Size */}
                  {video.size && (
                    <div className="absolute bottom-2.5 right-2.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white shadow select-none">
                      {video.size}
                    </div>
                  )}

                  {/* Hover play button overlay */}
                  <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                    <div className="p-3.5 rounded-full bg-[#2563eb] text-white scale-90 group-hover:scale-100 transition-all duration-250 shadow-lg shadow-blue-500/25">
                      <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                    </div>
                  </div>
                </div>

                {/* Info and Buttons below */}
                <div className="flex flex-col gap-1 px-1 min-w-0">
                  <h4 className="text-[11px] font-extrabold text-white line-clamp-2 break-all leading-snug group-hover:text-[#2563eb] transition-colors">
                    👑 {video.title}
                  </h4>
                  {video.parsedAt && (
                    <span className="text-[9px] text-brand-muted font-bold">
                      {formatDate(video.parsedAt)}
                    </span>
                  )}
                  
                  {/* Mobile-optimized action row (2 wider buttons instead of 4 crowded ones) */}
                  <div className="flex md:hidden items-center gap-2 mt-2 border-t border-white/5 pt-2">
                    {/* Bookmark/Favorite */}
                    <button
                      onClick={(e) => handleToggleFavorite(e, video.id)}
                      className={`flex-1 py-2 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                        favoriteIds.has(video.id)
                          ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                          : 'bg-[#0d0f12] border-zinc-800 text-[#94a3b8] hover:text-white hover:border-zinc-700'
                      }`}
                      title="Bookmark"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${favoriteIds.has(video.id) ? 'fill-brand-primary' : ''}`} />
                    </button>

                    {/* Share */}
                    <button
                      onClick={(e) => handleShare(e, video)}
                      className="flex-1 py-2 rounded-xl flex items-center justify-center bg-[#2563eb] hover:bg-[#1d4ed8] text-white border border-[#2563eb]/20 transition-colors cursor-pointer"
                      title="Share Link"
                    >
                      {copiedId === video.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Desktop-optimized action row (4 buttons) */}
                  <div className="hidden md:flex items-center gap-1.5 mt-2 border-t border-white/5 pt-2">
                    
                    {/* Bookmark/Favorite */}
                    <button
                      onClick={(e) => handleToggleFavorite(e, video.id)}
                      className={`flex-1 py-1.5 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                        favoriteIds.has(video.id)
                          ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                          : 'bg-[#0d0f12] border-zinc-800 text-[#94a3b8] hover:text-white hover:border-zinc-700'
                      }`}
                      title="Bookmark"
                    >
                      <Bookmark className={`w-3 h-3 ${favoriteIds.has(video.id) ? 'fill-brand-primary' : ''}`} />
                    </button>

                    {/* Download */}
                    <button
                      onClick={(e) => handleDownload(e, video)}
                      className="flex-1 py-1.5 rounded-lg flex items-center justify-center bg-[#059669] hover:bg-[#047857] text-white border border-[#059669]/20 transition-colors cursor-pointer"
                      title="Download Direct link"
                    >
                      <Download className="w-3 h-3" />
                    </button>

                    {/* Share */}
                    <button
                      onClick={(e) => handleShare(e, video)}
                      className="flex-1 py-1.5 rounded-lg flex items-center justify-center bg-[#2563eb] hover:bg-[#1d4ed8] text-white border border-[#2563eb]/20 transition-colors cursor-pointer"
                      title="Share Link"
                    >
                      {copiedId === video.id ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Share2 className="w-3 h-3" />
                      )}
                    </button>

                    {/* Report Flag */}
                    <button
                      onClick={(e) => handleReport(e, video.id)}
                      className="flex-1 py-1.5 rounded-lg flex items-center justify-center bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/20 text-[#ef4444] transition-colors cursor-pointer"
                      title="Report Link"
                    >
                      <Flag className="w-3 h-3" />
                    </button>

                  </div>

                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && currentProcessedVideos.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 border-t border-white/5 pt-6 relative z-10">
            {/* Page indicator info */}
            <span className="text-xs text-[#94a3b8] font-bold">
              Showing page <span className="text-white font-extrabold">{currentPage}</span>
              {nextCursor ? ' (More content available)' : ' (End of list)'}
            </span>

            {/* Pagination buttons */}
            <div className="flex items-center gap-2">
              {/* Prev Button */}
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || loading}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-white border border-white/5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {/* Page Number indicator badge */}
              <div className="px-4 py-2 bg-[#2563eb]/10 border border-[#2563eb]/20 text-[#2563eb] rounded-xl text-xs font-black">
                Page {currentPage}
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!nextCursor || loading}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-white border border-white/5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
              >
                <span>Next</span>
                <ArrowLeft className="w-3.5 h-3.5 transform rotate-180" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Video details Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="absolute inset-0" onClick={() => setShowEditModal(false)}></div>
          <GlassCard className="border border-white/10 bg-[#16181d] p-6 rounded-3xl max-w-md w-full flex flex-col gap-4 relative z-10" hover={false}>
            <button 
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#94a3b8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col gap-1 text-left">
              <h3 className="text-base font-extrabold text-white">Edit Video Details</h3>
              <p className="text-xs text-brand-muted mt-1">Update title or select a new thumbnail file to upload to Cloudflare R2.</p>
            </div>

            <hr className="border-white/5" />

            {editError && (
              <div className="p-3.5 rounded-xl text-xs font-semibold border bg-brand-error/15 border-brand-error/30 text-brand-error text-left">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditVideoSubmit} className="flex flex-col gap-4 text-left">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Video Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Enter video title..."
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-xs text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-white uppercase tracking-wider">Thumbnail Image (Cloudflare R2 Upload)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setEditThumbnailFile(file);
                      setEditThumbnailPreview(URL.createObjectURL(file));
                    }
                  }}
                  className="w-full text-xs text-brand-muted file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#2563eb] file:text-white file:cursor-pointer cursor-pointer"
                />
              </div>

              {editThumbnailPreview && (
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-[#94a3b8] uppercase tracking-wider">Thumbnail Preview</span>
                  <div className="w-full aspect-video rounded-xl overflow-hidden border border-white/5 bg-black">
                    <img src={editThumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={editSaving}
                className="btn-primary py-2.5 px-6 text-xs font-black uppercase tracking-wider mt-2 cursor-pointer w-full flex items-center justify-center gap-2"
              >
                {editSaving ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : null}
                <span>Save Changes</span>
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default ViralVideos;
