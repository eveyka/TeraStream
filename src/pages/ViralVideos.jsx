import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { 
  Play, Search, ArrowLeft, Tv, RefreshCw, 
  Flame, User, TrendingUp, Clock, Bookmark, Download, Share2, Flag, Eye, Check, MoreVertical, X, Loader2, Sparkles,
  Plus, ChevronDown, AlertTriangle, ExternalLink
} from 'lucide-react';
import { generateAndShareVideo } from '../utils/shareUtils';
import { formatViews } from '../utils/formatters';
import { writePremiumLoader } from '../utils/downloadUtils';
import ReportModal from '../components/ui/ReportModal';

const ViralVideos = () => {
  const navigate = useNavigate();
  const { isLoggedIn, isAdmin } = useAuth();
  const toast = useToast();

  // Guard: If not logged in, show elegant login prompt
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#080a10] flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-[20%] left-[20%] w-[24rem] h-[24rem] rounded-full bg-gradient-to-br from-[#ff2e93] to-[#ffab00] opacity-10 blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[20%] right-[20%] w-[24rem] h-[24rem] rounded-full bg-gradient-to-br from-blue-500 to-[#7c3aed] opacity-10 blur-[80px] pointer-events-none" />

        <div className="max-w-md w-full bg-[#10131a]/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl flex flex-col items-center gap-6 shadow-2xl relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#ff2e93] via-[#ff6b35] to-[#ffab00] flex items-center justify-center border border-white/15 shadow-[0_0_20px_rgba(255,46,147,0.4)] animate-bounce">
            <Flame className="fill-white text-white w-7 h-7" />
          </div>
          
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight">Login Required</h2>
            <p className="text-sm text-zinc-400 font-semibold leading-relaxed">
              Viral videos dekhne ke liye pehle login karein. Login karne ke baad aapko unlimited access milega!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
            <button
              onClick={() => navigate('/login')}
              className="flex-1 bg-gradient-to-r from-[#ff2e93] to-[#ff6b35] hover:opacity-90 active:scale-95 text-white font-extrabold py-3 px-6 rounded-xl text-sm transition-all shadow-lg shadow-pink-500/20 cursor-pointer"
            >
              Login / Sign Up
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white active:scale-95 text-zinc-300 font-extrabold py-3 px-6 rounded-xl text-sm transition-all cursor-pointer"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState('Trending'); // 'Trending' | 'For You' | 'Popular' | 'Recent'
  const [forYouSeed, setForYouSeed] = useState(0);

  const handleShuffleForYou = () => {
    const nextSeed = Math.floor(Math.random() * 1000) + 1;
    setForYouSeed(nextSeed);
    
    // Clear cache specifically for For You
    try {
      sessionStorage.removeItem('teraviral_videos_For You');
      sessionStorage.removeItem('teraviral_page_For You');
      sessionStorage.removeItem('teraviral_cursors_For You');
      sessionStorage.removeItem('teraviral_cache_time_For You');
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
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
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

  // Loading Modal states for pre-play link warming
  const [showPlayModal, setShowPlayModal] = useState(false);
  const [modalVideo, setModalVideo] = useState(null);
  const [modalLoadingState, setModalLoadingState] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [modalError, setModalError] = useState(null);
  const activeModalReqId = useRef(0);
  const loadMoreRef = useRef(null);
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

  const fetchPage = async (pageNum, isAppend = false) => {
    if (loading) return;
    setLoading(true);
    setError(null);

    const limit = window.innerWidth >= 1024 ? 60 : 30;
    const orderParam = activeTab === 'Recent' ? 'parsedAt' : (activeTab === 'Popular' ? 'viewsCount' : (activeTab === 'Trending' ? 'trending' : (activeTab === 'For You' ? 'forYou' : 'viewsCount')));
    const cursor = pageCursors[pageNum] || null;
    const seedParam = activeTab === 'For You' ? `&seed=${forYouSeed}` : '';

    try {
      const res = await api.get(`/video/search?order=${orderParam}&limit=${limit}&lastKey=${cursor || ''}${seedParam}`);
      if (res.data.status === 'success') {
        const newData = res.data.data || [];
        
        let updatedVideos;
        if (isAppend || pageNum > 1) {
          updatedVideos = [...videos, ...newData];
        } else {
          updatedVideos = newData;
        }
        setVideos(updatedVideos);
        
        const nextCursorVal = res.data.lastKey;
        setNextCursor(nextCursorVal);

        const updatedCursors = { ...pageCursors };
        if (nextCursorVal) {
          updatedCursors[pageNum + 1] = nextCursorVal;
        }
        setPageCursors(updatedCursors);
        setCurrentPage(pageNum);
        
        try {
          sessionStorage.setItem(`teraviral_videos_${activeTab}`, JSON.stringify(updatedVideos));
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
    fetchPage(pageNum, false);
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
      sessionStorage.removeItem(`teraviral_cache_time_${activeTab}`);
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
          sessionStorage.setItem(`teraviral_cache_time_${activeTab}`, String(Date.now()));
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
    let isCacheValid = false;
    
    try {
      const cached = sessionStorage.getItem(`teraviral_videos_${activeTab}`);
      const pageStr = sessionStorage.getItem(`teraviral_page_${activeTab}`);
      const cursorsStr = sessionStorage.getItem(`teraviral_cursors_${activeTab}`);
      const cacheTimeStr = sessionStorage.getItem(`teraviral_cache_time_${activeTab}`);
      
      const now = Date.now();
      const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes cache
      isCacheValid = cacheTimeStr && (now - parseInt(cacheTimeStr, 10) < CACHE_EXPIRY);
      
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
          sessionStorage.setItem(`teraviral_cache_time_${activeTab}`, String(Date.now()));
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

    if (!isCacheValid) {
      loadFirstPage();
    }
    fetchFavorites();
  }, [isLoggedIn, activeTab, forYouSeed]);



  useEffect(() => {
    const originalTitle = document.title;
    document.title = "TeraViral - Watch & Download Viral TeraBox Videos Online";
    return () => {
      document.title = originalTitle;
    };
  }, []);

  useEffect(() => {
    if (loading || !nextCursor) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPage(currentPage + 1, true);
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [currentPage, nextCursor, loading, activeTab, forYouSeed]);

  const playVideo = async (video) => {
    activeModalReqId.current += 1;
    const currentReqId = activeModalReqId.current;

    setModalVideo(video);
    setModalLoadingState('loading');
    setModalError(null);
    setShowPlayModal(true);

    let hasForcedReady = false;

    // Start a 5-second timeout to force transition to "ready"
    const maxTimeoutId = setTimeout(() => {
      if (currentReqId === activeModalReqId.current) {
        hasForcedReady = true;
        setModalLoadingState('ready');
        console.log('[Pre-Play Modal] Forced ready state due to 5s timeout. Background resolution continues.');
      }
    }, 5000);

    const minTimePromise = new Promise((resolve) => setTimeout(resolve, 2500));
    const apiPromise = api.get(`/video/details?id=${video.id}`);

    try {
      const [_, res] = await Promise.all([minTimePromise, apiPromise]);
      
      // If modal was closed or clicked on another video, discard response
      if (currentReqId !== activeModalReqId.current) {
        clearTimeout(maxTimeoutId);
        return;
      }
      
      clearTimeout(maxTimeoutId);

      if (!hasForcedReady) {
        if (res.data.status === 'success') {
          setModalLoadingState('ready');
        } else {
          console.warn('[Pre-Play Modal] API resolved with non-success status, falling back to ready.');
          setModalLoadingState('ready');
        }
      }
    } catch (err) {
      if (currentReqId !== activeModalReqId.current) {
        clearTimeout(maxTimeoutId);
        return;
      }
      
      clearTimeout(maxTimeoutId);

      // Fallback to ready even on error, so user can always try playing it on the main page
      if (!hasForcedReady) {
        console.warn('[Pre-Play Modal] API error during prefetch, falling back to ready state:', err.message);
        setModalLoadingState('ready');
      }
    }
  };

  const handleModalPlay = () => {
    if (!modalVideo) return;
    
    const mainSiteUrl = import.meta.env.VITE_MAIN_SITE_URL || 'https://www.terastream.xyz';
    const isViralDomain = window.location.hostname.includes('hub.terastream.xyz') || 
                          window.location.hostname.includes('teraviralhub') || 
                          (window.location.hostname.includes('viral') && !window.location.hostname.includes('teraviralhub')) || 
                          window.location.search.includes('domain=viral');
    
    if (isViralDomain) {
      window.open(`${mainSiteUrl}/home?id=${modalVideo.id}&autoplay=true`, '_blank');
    } else {
      window.open(`/home?id=${modalVideo.id}&autoplay=true`, '_blank');
    }
    
    // Close modal after triggering the redirect
    setShowPlayModal(false);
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
      toast.error('Could not resolve direct download link. Try streaming instead.');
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
        toast.success('Video successfully deleted.');
        // Update local state and cache
        const updated = videos.filter(v => v.id !== videoId);
        setVideos(updated);
        sessionStorage.setItem('teraviral_videos', JSON.stringify(updated));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete video.');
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
        toast.success('Video updated successfully!');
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

      {/* Centered Tabs Bar (No Welcome Panel) */}
      <div className="relative z-10 flex items-center justify-between md:justify-center gap-3 py-1 border-b border-white/5 pb-4.5 w-full">
        {/* Webkit scrollbar hiding style */}
        <style>{`
          .scrollbar-none::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Scrollable Tabs Container */}
        <div 
          className="flex-1 md:flex-initial overflow-x-auto scrollbar-none flex items-center justify-start md:justify-center gap-2 py-0.5 px-1"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {tabsConfig.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-200 shrink-0 cursor-pointer select-none ${
                  isActive
                    ? 'bg-[#2563eb] text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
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
          className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-[#94a3b8] hover:text-white cursor-pointer transition-all duration-200 shrink-0"
          title="Refresh List"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-primary' : ''}`} />
        </button>
      </div>

      {/* Section Title & Actions */}
      <div id="viral-video-grid-start" className="relative z-10 flex items-center justify-between mt-2 border-l-4 border-orange-500 pl-3">
        <h2 className="text-base font-extrabold text-white uppercase tracking-wider">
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
        {loading && videos.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5.5 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex flex-col gap-2.5 border border-white/5 bg-[#10131a]/60 p-2 md:p-3 rounded-3xl">
                {/* Thumbnail Skeleton */}
                <div className="aspect-[3/4] rounded-2xl bg-zinc-800/40 relative overflow-hidden" />
                
                {/* Info and Buttons below */}
                <div className="flex flex-col gap-1 px-1">
                  {/* Title bar */}
                  <div className="h-3.5 bg-zinc-800/50 rounded-md w-3/4 mt-1" />
                  {/* Date bar */}
                  <div className="h-2.5 bg-zinc-800/30 rounded-md w-1/3 mt-1.5" />
                  
                  {/* Action row placeholders */}
                  <div className="flex items-center justify-between mt-3.5 border-t border-white/5 pt-2 px-0.5">
                    <div className="w-8.5 h-8.5 rounded-full bg-zinc-800/20 animate-pulse" />
                    <div className="w-8.5 h-8.5 rounded-full bg-zinc-800/20 animate-pulse" />
                    <div className="w-8.5 h-8.5 rounded-full bg-zinc-800/20 animate-pulse" />
                    <div className="w-8.5 h-8.5 rounded-full bg-zinc-800/20 animate-pulse" />
                  </div>
                </div>
              </div>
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
                className="flex flex-col gap-2.5 border border-white/5 bg-[#10131a]/60 p-2 md:p-3 cursor-pointer group hover:border-[#06b6d4]/35 transition-all duration-300 rounded-3xl card-glow-hover"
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
                  <div className="absolute top-2.5 left-2.5 bg-[#06b6d4] px-1.5 py-0.5 rounded text-[8px] font-black text-white leading-none shadow-[0_2px_8px_rgba(6,182,212,0.4)] select-none">
                    {getQualityBadge(video.size)}
                  </div>
                  
                  {/* Top-Right Views count (shifted left if admin to make room for 3-dot menu) */}
                  <div className={`absolute top-2.5 ${isAdmin ? 'right-9' : 'right-2.5'} bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white flex items-center gap-1 shadow select-none`}>
                    <Eye className="w-2.5 h-2.5 text-white" />
                    <span>{formatViews(video.viewsCount, video.id)}</span>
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
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                    <div className="p-3.5 rounded-full bg-gradient-to-tr from-[#06b6d4] to-[#3b82f6] text-white scale-90 group-hover:scale-100 transition-all duration-250 shadow-lg shadow-[#06b6d4]/30">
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
                  
                  {/* Action row (4 buttons) styled as clean, consistent circles */}
                  <div className="flex items-center justify-between mt-2 border-t border-white/5 pt-2 px-0.5">
                    
                    {/* Bookmark/Favorite */}
                    <button
                      onClick={(e) => handleToggleFavorite(e, video.id)}
                      className={`w-8.5 h-8.5 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                        favoriteIds.has(video.id)
                          ? 'bg-brand-primary/25 border-brand-primary/30 text-brand-primary shadow-[0_0_10px_rgba(255,46,147,0.15)]'
                          : 'bg-[#0d0f12] border-zinc-800/80 text-[#94a3b8] hover:text-white hover:border-zinc-700'
                      }`}
                      title="Bookmark"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${favoriteIds.has(video.id) ? 'fill-brand-primary' : ''}`} />
                    </button>

                    {/* Download */}
                    <button
                      onClick={(e) => handleDownload(e, video)}
                      className="w-8.5 h-8.5 rounded-full flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 transition-all duration-200 cursor-pointer shadow-[0_2px_8px_rgba(16,185,129,0.05)]"
                      title="Download Direct link"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    {/* Share */}
                    <button
                      onClick={(e) => handleShare(e, video)}
                      disabled={sharingId === video.id}
                      className="w-8.5 h-8.5 rounded-full flex items-center justify-center bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300 transition-all duration-200 cursor-pointer disabled:opacity-50 shadow-[0_2px_8px_rgba(59,130,246,0.05)]"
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

                    {/* Report Flag */}
                    <button
                      onClick={(e) => handleReport(e, video)}
                      className="w-8.5 h-8.5 rounded-full flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 transition-all duration-200 cursor-pointer shadow-[0_2px_8px_rgba(239,68,68,0.05)]"
                      title="Report Link"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>

                  </div>

                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {/* Load More Sentinel / End Indicator */}
        <div ref={loadMoreRef} className="mt-8 flex flex-col items-center justify-center py-4 relative z-10 w-full">
          {loading && videos.length > 0 && (
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-[#2563eb]/20 border-t-[#2563eb] rounded-full animate-spin" />
              <span className="text-[10px] text-brand-muted font-bold tracking-wider uppercase">Loading more videos...</span>
            </div>
          )}
          
          {!loading && nextCursor && (
            <div className="h-10 w-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-slate-700/30 border-t-blue-500 rounded-full animate-spin" />
            </div>
          )}

          {!nextCursor && videos.length > 0 && (
            <div className="px-4 py-2 border border-white/5 bg-[#10131a]/40 rounded-full text-center">
              <span className="text-[10px] text-brand-muted font-black uppercase tracking-widest">
                🎉 You've reached the end!
              </span>
            </div>
          )}
        </div>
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

      {/* Premium Cyber-Neon Loading Modal for Pre-Play Warmed Redirections */}
      {showPlayModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-modal-fade-in">
          {/* Style definition for premium animations */}
          <style>{`
            @keyframes modalFadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes modalScaleUp {
              from { transform: scale(0.95); opacity: 0; }
              to { transform: scale(1); opacity: 1; }
            }
            .animate-modal-fade-in {
              animation: modalFadeIn 0.2s ease-out forwards;
            }
            .animate-modal-scale-up {
              animation: modalScaleUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
            }
          `}</style>

          <div 
            className="absolute inset-0 cursor-pointer" 
            onClick={() => {
              setShowPlayModal(false);
              activeModalReqId.current += 1;
            }}
          ></div>
          
          <div className="bg-[#0f111a]/95 border border-white/10 p-8 md:p-10 rounded-3xl flex flex-col items-center text-center shadow-2xl relative max-w-sm w-full backdrop-blur-xl animate-modal-scale-up z-10">
            {/* Close Cross Button */}
            <button 
              onClick={() => {
                setShowPlayModal(false);
                activeModalReqId.current += 1;
              }}
              className="absolute top-4.5 right-4.5 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Glowing Illustration / Play Badge */}
            <div className="relative w-20 h-20 flex items-center justify-center mb-1">
              {modalLoadingState === 'loading' && (
                <>
                  <div className="absolute inset-0 rounded-full border-2 border-slate-700/30"></div>
                  <div className="absolute inset-0 rounded-full border-2 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
                </>
              )}
              {modalLoadingState === 'ready' && (
                <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping opacity-75"></div>
              )}
              <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                modalLoadingState === 'error' 
                  ? 'bg-red-500 text-white shadow-red-500/30' 
                  : modalLoadingState === 'ready'
                  ? 'bg-blue-600 text-white shadow-blue-500/40 animate-pulse'
                  : 'bg-blue-600 text-white shadow-blue-500/30'
              }`}>
                {modalLoadingState === 'loading' && <Play className="w-6 h-6 fill-white text-white translate-x-0.5" />}
                {modalLoadingState === 'ready' && <Play className="w-6 h-6 fill-white text-white translate-x-0.5" />}
                {modalLoadingState === 'error' && <AlertTriangle className="w-6 h-6 text-white" />}
              </div>
            </div>

            {/* Title / Description */}
            {modalLoadingState === 'loading' && (
              <div className="flex flex-col items-center gap-2">
                <h3 className="text-lg font-black text-white tracking-tight">Loading Player</h3>
                <div className="flex gap-1.5 justify-center items-center mt-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-[bounce_1.4s_infinite_0s]"></span>
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-[bounce_1.4s_infinite_0.2s]"></span>
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-[bounce_1.4s_infinite_0.4s]"></span>
                </div>
              </div>
            )}

            {modalLoadingState === 'ready' && (
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold text-sm uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Ready!
                </div>
                <span className="text-[11px] text-zinc-400 font-bold max-w-[240px] leading-relaxed">
                  High-speed video link has been successfully prepared.
                </span>
              </div>
            )}

            {modalLoadingState === 'error' && (
              <div className="flex flex-col items-center gap-1.5">
                <h3 className="text-base font-black text-red-400 uppercase tracking-wider">Failed to Prepare</h3>
                <span className="text-[11px] text-zinc-400 font-bold max-w-[240px] leading-relaxed">
                  {modalError || 'An error occurred during link resolution.'}
                </span>
              </div>
            )}

            {/* Dynamic Buttons */}
            {modalLoadingState === 'ready' && (
              <button
                onClick={handleModalPlay}
                className="w-full py-3.5 px-6 mt-5 bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-97 text-white font-black text-sm uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20 transition-all duration-200"
              >
                <span>Tap to Play</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            )}

            {modalLoadingState === 'error' && (
              <button
                onClick={() => playVideo(modalVideo)}
                className="w-full py-3.5 px-6 mt-5 bg-zinc-800 hover:bg-zinc-700 active:scale-97 text-white font-black text-sm uppercase tracking-wider rounded-2xl cursor-pointer transition-all duration-200"
              >
                Retry
              </button>
            )}

            {/* High-Speed Footer Badge */}
            <div className="flex items-center gap-1.5 text-[9px] font-black text-zinc-500 tracking-wider uppercase select-none mt-6">
              <span>⚡</span>
              <span>High-Speed Servers</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViralVideos;
