import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { 
  Play, Search, ArrowLeft, Tv, RefreshCw, 
  Flame, User, TrendingUp, Clock, Bookmark, Download, Share2, Flag, Eye, Check, MoreVertical, X, Loader2, Sparkles,
  ChevronDown
} from 'lucide-react';
import { generateAndShareVideo } from '../utils/shareUtils';
import { formatViews } from '../utils/formatters';
import { writePremiumLoader } from '../utils/downloadUtils';
import ReportModal from '../components/ui/ReportModal';

// Format file size to KB/MB
const formatSize = (size) => {
  if (!size) return null;
  const s = String(size).trim();
  // Already formatted (e.g. "11.57 MB") — just clean it up
  if (/MB|GB/i.test(s)) return s.replace(/\s+/g, '').replace(/\.?0+([MGKB])/g, '$1');
  const bytes = parseFloat(s);
  if (isNaN(bytes)) return s;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)}KB`;
  return `${bytes}B`;
};

// Format date to short readable string
const formatDate = (parsedAt) => {
  if (!parsedAt) return null;
  try {
    const d = parsedAt._seconds
      ? new Date(parsedAt._seconds * 1000)
      : new Date(parsedAt);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return null; }
};

const ShimmerImage = ({ src, alt, className }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative w-full h-full bg-[#10131a]/60 overflow-hidden">
      {!loaded && (
        <div className="absolute inset-0 bg-slate-800/40 animate-shimmer" />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        className={`${className} transition-all duration-500 ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        loading="lazy"
      />
    </div>
  );
};

const ViralVideos = () => {
  const navigate = useNavigate();
  const { isLoggedIn, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('For You'); // 'For You' | 'Trending' | 'Popular' | 'Recent'
  const [forYouSeed, setForYouSeed] = useState(0);

  const handleShuffleForYou = () => {
    const nextSeed = Math.floor(Math.random() * 1000) + 1;
    setForYouSeed(nextSeed);
    
    // Clear cache specifically for For You
    try {
      sessionStorage.removeItem('teraviral_videos_For You');
      sessionStorage.removeItem('teraviral_page_For You');
      sessionStorage.removeItem('teraviral_cursors_For You');
    } catch (_) {}
  };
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
  const [loadingMore, setLoadingMore] = useState(false);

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
  const [sharingId, setSharingId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingVideoId, setReportingVideoId] = useState(null);
  const [reportingVideoTitle, setReportingVideoTitle] = useState('');
  const [isAdultAccepted, setIsAdultAccepted] = useState(() => localStorage.getItem('is_adult_accepted') === 'true');

  const fetchMoreVideos = async () => {
    if (loadingMore || !nextCursor) return;
    setLoadingMore(true);
    setError(null);

    const limit = window.innerWidth >= 1024 ? 60 : 30;
    const orderParam = activeTab === 'Recent' ? 'parsedAt' : (activeTab === 'Popular' ? 'viewsCount' : (activeTab === 'Trending' ? 'trending' : (activeTab === 'For You' ? 'forYou' : 'viewsCount')));
    const seedParam = activeTab === 'For You' ? `&seed=${forYouSeed}` : '';

    try {
      const res = await api.get(`/video/search?order=${orderParam}&limit=${limit}&lastKey=${nextCursor}${seedParam}`);
      if (res.data.status === 'success') {
        const newData = res.data.data || [];
        
        // Append the new videos to the existing array
        const updatedVideos = [...videos, ...newData];
        setVideos(updatedVideos);
        
        const nextCursorVal = res.data.lastKey;
        setNextCursor(nextCursorVal);

        const nextPageNum = currentPage + 1;
        const updatedCursors = { ...pageCursors };
        if (nextCursorVal) {
          updatedCursors[nextPageNum + 1] = nextCursorVal;
        }
        setPageCursors(updatedCursors);
        setCurrentPage(nextPageNum);
        
        try {
          sessionStorage.setItem(`teraviral_videos_${activeTab}`, JSON.stringify(updatedVideos));
          sessionStorage.setItem(`teraviral_page_${activeTab}`, String(nextPageNum));
          sessionStorage.setItem(`teraviral_cursors_${activeTab}`, JSON.stringify(updatedCursors));
        } catch (_) {}
      }
    } catch (err) {
      console.error(`Failed to fetch more videos:`, err.message);
      setError('Failed to load more videos. Please try again.');
    } finally {
      setLoadingMore(false);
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
    const seedParam = activeTab === 'For You' ? `&seed=${forYouSeed}` : '';
    
    api.get(`/video/search?order=${orderParam}&limit=${limit}${seedParam}`)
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
        const seedParam = activeTab === 'For You' ? `&seed=${forYouSeed}` : '';
        const res = await api.get(`/video/search?order=${orderParam}&limit=${getLimit}&lastKey=${cursor || ''}${seedParam}`);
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
  }, [isLoggedIn, activeTab, forYouSeed]);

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
      writePremiumLoader(newTab, video.title || "");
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

  // Share link handler (Using the new share feature with thumbnail)
  const handleShare = async (e, video) => {
    e.stopPropagation();
    if (sharingId === video.id) return;
    
    setSharingId(video.id);
    const shareUrl = `${window.location.origin}/player?id=${video.id}`;
    
    try {
      const sharedNative = await generateAndShareVideo(video, shareUrl);
      if (!sharedNative) {
        setCopiedId(video.id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    } catch (err) {
      console.error('Share failed:', err);
    } finally {
      setSharingId(null);
    }
  };

  // Flag report handler
  const handleReport = (e, video) => {
    e.stopPropagation();
    setReportingVideoId(video.id);
    setReportingVideoTitle(video.title || "");
    setShowReportModal(true);
  };

  const handleReportSubmit = async (reason) => {
    if (!reportingVideoId) return;
    await api.post('/video/report', {
      videoId: reportingVideoId,
      reason: reason.trim() || "No reason specified"
    });
    setVideos(prev => {
      const updated = prev.filter(v => v.id !== reportingVideoId);
      sessionStorage.setItem('teraviral_videos', JSON.stringify(updated));
      return updated;
    });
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
    if (size === null || size === undefined) return '720P';
    const sizeStr = String(size);
    if (sizeStr.toLowerCase().includes('gb')) return '1080P';
    const numericBytes = typeof size === 'number' ? size / (1024 * 1024) : parseFloat(sizeStr);
    if (isNaN(numericBytes)) return '720P';
    if (numericBytes > 500) return '1080P';
    if (numericBytes > 150) return '1080P';
    if (numericBytes > 50) return '720P';
    if (numericBytes > 15) return '480P';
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
    { id: 'For You', name: 'For You', icon: User },
    { id: 'Trending', name: 'Trending', icon: Flame },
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
            <a 
              href="/terms" target="_blank" rel="noopener noreferrer"
              className="text-[#2563eb] hover:underline font-extrabold cursor-pointer"
            >
              Terms of Service
            </a>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 md:gap-8 relative">
      <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full glow-overlay-cyan filter blur-3xl opacity-15 pointer-events-none"></div>
      <div className="absolute top-60 right-1/4 w-96 h-96 rounded-full glow-overlay-pink filter blur-3xl opacity-10 pointer-events-none"></div>

      {/* === FUTURISTIC SEARCH BAR === */}
      <div className="relative z-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080b12]/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] p-3">
        {/* Animated top border glow */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#06b6d4]/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#3b82f6]/30 to-transparent" />

        <div className="relative flex items-center gap-2">
          {/* Search Icon */}
          <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-[#06b6d4]/10 border border-[#06b6d4]/20 flex items-center justify-center">
            <Search className="w-4 h-4 text-[#06b6d4]" />
          </div>

          {/* Input */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search viral videos by title..."
            className="flex-1 bg-transparent border-none outline-none text-[12px] text-white font-semibold placeholder-zinc-600 min-w-0"
          />

          {/* Clear button or result count */}
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="flex-shrink-0 flex items-center gap-1.5 bg-[#06b6d4]/10 hover:bg-[#06b6d4]/20 border border-[#06b6d4]/25 rounded-lg px-2.5 py-1.5 text-[10px] font-black text-[#06b6d4] transition-all cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>{currentProcessedVideos.length} found</span>
            </button>
          ) : (
            <div className="flex-shrink-0 flex items-center gap-1 bg-white/[0.04] border border-white/[0.07] rounded-lg px-2.5 py-1.5">
              <span className="text-[9px] font-black text-zinc-600 tracking-widest uppercase">Search</span>
            </div>
          )}
        </div>
      </div>

      {/* === FUTURISTIC TABS BAR === */}
      <div className="relative z-10">
        {/* Tab segment container */}
        <div className="flex items-center bg-[#0b0e16]/80 border border-white/[0.07] rounded-2xl p-1 gap-0.5 backdrop-blur-sm shadow-inner">
          {tabsConfig.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-[10px] font-black transition-all duration-300 cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-gradient-to-b from-[#06b6d4]/20 to-[#3b82f6]/10 text-white border border-[#06b6d4]/30 shadow-[0_0_16px_rgba(6,182,212,0.15)]'
                    : 'text-zinc-600 hover:text-zinc-400 hover:bg-white/[0.03] border border-transparent'
                }`}
              >
                {/* Active neon top line */}
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[#06b6d4] shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                )}
                <Icon className={`w-3.5 h-3.5 flex-shrink-0 transition-all duration-300 ${isActive ? 'text-[#06b6d4] drop-shadow-[0_0_4px_rgba(6,182,212,0.8)]' : ''}`} />
                <span className="hidden sm:inline truncate">{tab.name}</span>
              </button>
            );
          })}
        </div>
        {/* Bottom thin glow divider */}
        <div className="absolute -bottom-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#06b6d4]/20 to-transparent" />
      </div>



      {/* Section Title & Actions */}
      <div id="viral-video-grid-start" className="relative z-10 flex items-center justify-between mt-2 border-l-3 border-[#06b6d4] pl-2.5">
        <h2 className="text-base font-black text-white uppercase tracking-wider">
          {getSectionHeading()}
        </h2>
        {/* Shuffle/Reload option for For You Page */}
        {activeTab === 'For You' && (
          <button
            onClick={handleShuffleForYou}
            disabled={loading}
            className="flex items-center gap-1.5 px-4.5 py-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:from-pink-600 hover:to-indigo-600 active:scale-95 text-white text-[10px] font-black uppercase tracking-wider rounded-2xl transition-all duration-300 cursor-pointer shadow-lg shadow-purple-500/20 border border-white/10 hover:shadow-purple-500/35 hover:scale-103 select-none btn-tactile disabled:opacity-50"
            title="Load New Batch"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Shuffle Feed</span>
          </button>
        )}
      </div>

      {/* Main Grid View */}
      <div className="relative z-10 mt-1">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <GlassCard 
                key={idx}
                className="flex flex-col gap-2.5 border border-white/5 bg-[#10131a]/60 p-2 md:p-3 rounded-3xl"
                hover={false}
              >
                {/* Thumbnail skeleton */}
                <div className="aspect-[3/4] rounded-2xl bg-slate-800/40 relative border border-white/5 overflow-hidden animate-shimmer"></div>
                
                {/* Info skeletons */}
                <div className="flex flex-col gap-2 px-1">
                  <div className="h-3 bg-slate-800/60 rounded-md w-11/12 overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/20 to-transparent animate-shimmer"></div>
                  </div>
                  <div className="h-2.5 bg-slate-800/40 rounded-md w-7/12 overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/10 to-transparent animate-shimmer"></div>
                  </div>
                  
                  {/* Action buttons skeletons */}
                  <div className="flex items-center gap-2 mt-2 border-t border-white/5 pt-2">
                    <div className="flex-1 h-8 bg-slate-800/50 rounded-xl overflow-hidden relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/10 to-transparent animate-shimmer"></div>
                    </div>
                    <div className="flex-1 h-8 bg-slate-800/50 rounded-xl overflow-hidden relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/10 to-transparent animate-shimmer"></div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : currentProcessedVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-white/5 bg-[#16181d] rounded-3xl text-center gap-3">
            <Tv className="w-12 h-12 text-brand-muted/30 animate-pulse" />
            <span className="text-brand-muted text-xs font-bold">
              {searchQuery ? 'No videos match your search query.' : 'No resolved videos found in database.'}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5.5">
            {currentProcessedVideos.map((video) => (
              <GlassCard 
                key={video.id} 
                onClick={() => playVideo(video)}
                className="flex flex-col gap-0 border border-white/8 bg-[#10131a]/80 p-1.5 cursor-pointer group hover:border-[#06b6d4]/40 transition-all duration-300 rounded-xl card-glow-hover"
                hover={false}
              >
                {/* Fixed-size Thumbnail */}
                <div className="w-full h-44 rounded-lg bg-black/30 overflow-hidden relative border border-white/[0.06] select-none">
                  <ShimmerImage 
                    src={video.thumbnail || 'https://picsum.photos/300/400'} 
                    alt={video.title} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                  />
                  
                  {/* Top-Left Quality Badge */}
                  <div className="absolute top-2 left-2 bg-[#06b6d4] px-1.5 py-0.5 rounded text-[8px] font-black text-white leading-none shadow-[0_2px_8px_rgba(6,182,212,0.4)] select-none">
                    {getQualityBadge(video.size)}
                  </div>

                  {/* Admin 3-Dot Options */}
                  {isAdmin && (
                    <div className="absolute top-2 right-2 z-20 flex flex-col items-end">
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

                  {/* Bottom-Right Duration */}
                  <div className="absolute bottom-1.5 right-1.5 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded text-[8px] font-mono font-bold text-slate-300 shadow select-none">
                    {getDurationBadge(video)}
                  </div>

                  {/* Hover play overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                    <div className="p-3 rounded-full bg-gradient-to-tr from-[#06b6d4] to-[#3b82f6] text-white scale-90 group-hover:scale-100 transition-all duration-250 shadow-lg shadow-[#06b6d4]/30">
                      <Play className="fill-white w-4 h-4 translate-x-0.5" />
                    </div>
                  </div>
                </div>

                {/* Info Section — fixed structure, no overflow */}
                <div className="flex flex-col gap-1 px-1 pt-1.5 pb-0.5 min-w-0">
                  {/* Caption — single line only */}
                  <p className="text-[10.5px] font-extrabold text-white truncate leading-tight group-hover:text-[#06b6d4] transition-colors">
                    👑 {video.title}
                  </p>

                  {/* Meta row — views • size • date — all on one line */}
                  <div className="flex items-center gap-1 text-[9px] text-zinc-500 font-bold leading-none truncate select-none">
                    <span className="text-zinc-400">{formatViews(video.viewsCount, video.id)} views</span>
                    {formatSize(video.size) && (
                      <>
                        <span className="text-zinc-600">•</span>
                        <span>{formatSize(video.size)}</span>
                      </>
                    )}
                    {formatDate(video.parsedAt) && (
                      <>
                        <span className="text-zinc-600">•</span>
                        <span className="truncate">{formatDate(video.parsedAt)}</span>
                      </>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 mt-1.5 pt-1.5 border-t border-white/[0.06]">

                    {/* Bookmark — desktop only */}
                    <button
                      onClick={(e) => handleToggleFavorite(e, video.id)}
                      className={`hidden md:flex flex-1 py-2 rounded-lg items-center justify-center border transition-all cursor-pointer ${
                        favoriteIds.has(video.id)
                          ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                          : 'bg-[#0d0f12] border-zinc-800 text-[#94a3b8] hover:text-white hover:border-zinc-700'
                      }`}
                      title="Bookmark"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${favoriteIds.has(video.id) ? 'fill-brand-primary' : ''}`} />
                    </button>

                    {/* Download */}
                    <button
                      onClick={(e) => handleDownload(e, video)}
                      className="flex-1 py-2 rounded-lg flex items-center justify-center bg-[#059669] hover:bg-[#047857] text-white border border-[#059669]/20 transition-colors cursor-pointer"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    {/* Share */}
                    <button
                      onClick={(e) => handleShare(e, video)}
                      disabled={sharingId === video.id}
                      className="flex-1 py-2 rounded-lg flex items-center justify-center bg-[#2563eb] hover:bg-[#1d4ed8] text-white border border-[#2563eb]/20 transition-colors cursor-pointer disabled:opacity-50"
                      title="Share Link"
                    >
                      {sharingId === video.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : copiedId === video.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Report — desktop only */}
                    <button
                      onClick={(e) => handleReport(e, video)}
                      className="hidden md:flex flex-1 py-2 rounded-lg items-center justify-center bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/20 text-[#ef4444] transition-colors cursor-pointer"
                      title="Report"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>

                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {!loading && nextCursor && (
          <div className="flex items-center justify-center mt-10 relative z-10">
            <button
              type="button"
              onClick={fetchMoreVideos}
              disabled={loadingMore}
              className="px-8 py-3 bg-[#111317] hover:bg-[#16191f] disabled:opacity-50 disabled:pointer-events-none text-white border border-white/10 hover:border-[#06b6d4]/35 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all duration-300 cursor-pointer select-none shadow-lg hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] active:scale-95 group"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#06b6d4]" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <span>Load More</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white group-hover:translate-y-0.5 transition-transform" />
                </>
              )}
            </button>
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

      <ReportModal 
        isOpen={showReportModal} 
        onClose={() => {
          setShowReportModal(false);
          setReportingVideoId(null);
          setReportingVideoTitle('');
        }} 
        onSubmit={handleReportSubmit} 
        videoTitle={reportingVideoTitle} 
      />
    </div>
  );
};

export default ViralVideos;
