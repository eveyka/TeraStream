import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import GlassCard from '@/components/ui/GlassCard';
import VideoPlayer from '../features/video/VideoPlayer';
import AdsterraNativeBanner from '../features/video/AdsterraNativeBanner';
import { generateAndShareVideo } from '../utils/shareUtils';
import { formatViews, formatSize } from '../utils/formatters';
import api from '../services/api';
import { 
  Play, Link2, ShieldAlert, Sparkles, TrendingUp, 
  History, Compass, Heart, Clipboard, X, ArrowRight, Crown, Download, Bookmark, Tv, ChevronDown, Trash2, Eye, Share2, Loader2, Flag, Edit, Coins, Move
} from 'lucide-react';
import { writePremiumLoader } from '../utils/downloadUtils';
import CoinRewardAnimation from '../features/coins/CoinRewardAnimation';

const LazyThumbnail = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="w-full h-full relative">
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        loading="lazy"
        className={`w-full h-full object-cover transition-all duration-700 ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      />
      {!loaded && (
        <div className="absolute inset-0 bg-white/[0.03] animate-shimmer" />
      )}
    </div>
  );
};

const isLimitExceeded = (user, settings, videoId) => {
  if (!videoId) return false;
  const isPremiumOrAdmin = user && (user.role === 'premium' || user.role === 'admin');
  if (isPremiumOrAdmin) return false;

  const freeAccessActive = settings?.freeAccessActive ?? true;
  if (!freeAccessActive) return false;

  const isFreeUser = user && user.role === 'user';
  const isGuestUser = !user || user.role === 'guest';
  const dateKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  if (isFreeUser) {
    let currentCount = user?.limitUsage?.count || 0;
    const lastReset = user?.limitUsage?.lastReset;
    const watchedIds = user?.limitUsage?.watchedVideoIds || [];
    const userLimit = settings?.userVideoLimit ?? 100;
    const limitResetDays = settings?.limitResetDays || 1;

    if (lastReset) {
      const now = new Date();
      const lastResetDate = new Date(lastReset);
      const diffTime = Math.abs(now - lastResetDate);
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      if (diffDays >= limitResetDays) {
        currentCount = 0;
      }
    }

    const alreadyWatched = currentCount === 0 ? false : watchedIds.includes(videoId);
    return currentCount >= userLimit && !alreadyWatched;
  }

  if (isGuestUser) {
    const guestWatchKey = `guest_played_videos_${dateKey}`;
    let watchedVideos = [];
    try {
      watchedVideos = JSON.parse(localStorage.getItem(guestWatchKey) || '[]');
    } catch (_) {}
    const alreadyWatched = watchedVideos.includes(videoId);
    const guestLimit = settings?.guestVideoLimit ?? 5;

    return watchedVideos.length >= guestLimit && !alreadyWatched;
  }

  return false;
};

const getFreeUserStats = (user, settings) => {
  let watched = user?.limitUsage?.count || 0;
  const lastReset = user?.limitUsage?.lastReset;
  const limitResetDays = settings?.limitResetDays || 1;
  const totalLimit = settings?.userVideoLimit ?? 100;

  if (lastReset) {
    const now = new Date();
    const lastResetDate = new Date(lastReset);
    const diffTime = Math.abs(now - lastResetDate);
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    if (diffDays >= limitResetDays) {
      watched = 0;
    }
  }

  const remaining = Math.max(0, totalLimit - watched);
  return { watched, remaining, totalLimit };
};

const Home = () => {
  const { user, isGuest, isAdmin, updateProfileState, settings } = useAuth();
  const toast = useToast();

  const [coinAlert, setCoinAlert] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const angleX = (yc - y) / 16;
    const angleY = (x - xc) / 16;
    card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
  };

  const handleMouseLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };
  const navigate = useNavigate();
  const location = useLocation();
  const { id: pathId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const videoId = pathId || searchParams.get('id');
  const autoplay = searchParams.get('autoplay') === 'true';

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null); // 'play' or 'download'
  const [error, setError] = useState(null);

  // Video streaming state
  const [video, setVideo] = useState(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [videoError, setVideoError] = useState(null);
  const [speedUpState, setSpeedUpState] = useState({ handleSpeedUp: null, isSpeedingUp: false });
  const [isFavorited, setIsFavorited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resumeProgress, setResumeProgress] = useState(0);
  const [isMiniPlayer, setIsMiniPlayer] = useState(false);
  const [miniPosition, setMiniPosition] = useState({ bottom: 24, right: 24 });
  const [miniWidth, setMiniWidth] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth < 640 ? 160 : 320;
  });
  const [showMiniControls, setShowMiniControls] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTimeRatio, setCurrentTimeRatio] = useState(0);

  const pointersRef = useRef({});
  const isPinchingRef = useRef(false);
  const pinchStartDistRef = useRef(0);
  const pinchStartWidthRef = useRef(320);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ startX: 0, startY: 0, startBottom: 24, startRight: 24 });
  const dragMovedRef = useRef(false);
  const lastTapRef = useRef(0);

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    if (!isMiniPlayer) {
      setMiniPosition({ bottom: 24, right: 24 });
      setMiniWidth(isMobile ? 160 : 320);
      setShowMiniControls(false);
    } else {
      setMiniWidth(isMobile ? 160 : 320);
    }
  }, [isMiniPlayer]);

  const videoRef = useRef(null);
  const playerCardRef = useRef(null);
  const lastLoadedRef = useRef({ videoId: null, uid: null });
  
  // Bookmarks & History lists
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [favoritesLimit, setFavoritesLimit] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth < 768 ? 2 : 4;
  });
  const [historyLimit, setHistoryLimit] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth < 768 ? 2 : 4;
  });

  const searchContainerRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [startingPrice, setStartingPrice] = useState(49);

  // Report and Admin states
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('spam');
  const [customReason, setCustomReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editThumbnailFile, setEditThumbnailFile] = useState(null);
  const [editThumbnailPreview, setEditThumbnailPreview] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState(null);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!video) return;
    setReportSubmitting(true);
    try {
      const finalReason = reportReason === 'other' ? customReason : reportReason;
      const res = await api.post('/video/report', {
        videoId: video.id,
        reason: finalReason
      });
      if (res.data.status === 'success') {
        toast.success('Thank you! This video has been reported and instantly hidden from public view.');
        setShowReportModal(false);
        setReportReason('spam');
        setCustomReason('');
        // Instantly unload player and reset path
        setVideo(null);
        navigate('/home');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to submit report.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleDeleteVideoActive = async () => {
    if (!video) return;
    if (!window.confirm('Are you sure you want to permanently delete this video cached record? This action cannot be undone.')) return;
    try {
      const res = await api.delete(`/admin/video/${video.id}`);
      if (res.data.status === 'success') {
        toast.success('Video successfully deleted.');
        setVideo(null);
        navigate('/home');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete video.');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!postId) return;
    if (!window.confirm('Are you sure you want to permanently delete this announcement? This action cannot be undone.')) return;
    try {
      const res = await api.delete(`/admin/notifications/${postId}`);
      if (res.data.status === 'success') {
        toast.success('Announcement deleted successfully.');
        setPosts(prev => prev.filter(p => p.id !== postId));
        try { localStorage.removeItem('notifications_cache'); } catch (_) {}
        setSelectedPost(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete announcement.');
    }
  };

  const handleEditVideoSubmit = async (e) => {
    e.preventDefault();
    if (!video) return;
    setEditSaving(true);
    setEditError(null);

    const formData = new FormData();
    formData.append('title', editTitle);
    if (editThumbnailFile) {
      formData.append('thumbnail', editThumbnailFile);
    }

    try {
      const res = await api.put(`/admin/video/${video.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.status === 'success') {
        // Refresh local video details
        const updatedFields = res.data.data;
        setVideo(prev => ({
          ...prev,
          title: updatedFields.title || prev.title,
          thumbnail: updatedFields.thumbnail || prev.thumbnail
        }));
        toast.success('Video details updated successfully!');
        setShowEditModal(false);
      }
    } catch (err) {
      setEditError(err.response?.data?.message || err.message || 'Failed to update video details.');
    } finally {
      setEditSaving(false);
    }
  };

  // Trial Claim & Countdown states
  const [trialClaimed, setTrialClaimed] = useState(false);
  const [trialTimeRemaining, setTrialTimeRemaining] = useState(600);
  const [premiumTimeRemaining, setPremiumTimeRemaining] = useState(null);

  const getLocalDateKey = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleClaimTrial = () => {
    // First claim: 10 min from now. Re-claim adds 24 hours.
    const existing = parseInt(localStorage.getItem('trial_expires_at') || '0', 10);
    const base = existing > Date.now() ? existing : Date.now();
    const newExpiry = existing > 0
      ? base + 24 * 60 * 60 * 1000   // add 24 h on re-claim
      : Date.now() + 10 * 60 * 1000; // first claim: 10 min
    localStorage.setItem('trial_expires_at', String(newExpiry));
    const remaining = Math.max(0, Math.floor((newExpiry - Date.now()) / 1000));
    setTrialClaimed(true);
    setTrialTimeRemaining(remaining);
  };

  const formatCountdown = (seconds) => {
    if (seconds >= 3600) {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPremiumCountdown = (totalSeconds) => {
    if (totalSeconds === -1) return "Lifetime Plan Active";
    if (totalSeconds === 0) return "Expired";
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const fetchFavorites = async () => {
    if (!user || isGuest) return;
    const cacheKey = `favorites_cache_${user.uid}`;
    
    let hasCache = false;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setFavorites(JSON.parse(cached) || []);
        hasCache = true;
      }
    } catch (_) {}

    if (!hasCache) {
      setLoadingFavorites(true);
    }

    try {
      const res = await api.get('/favorites');
      if (res.data.status === 'success') {
        const freshData = res.data.data || [];
        setFavorites(freshData);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(freshData));
        } catch (_) {}
      }
    } catch (_) {}
    setLoadingFavorites(false);
  };

  const fetchHistory = async () => {
    if (!user || isGuest) return;
    const cacheKey = `history_cache_${user.uid}`;
    
    let hasCache = false;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setHistory(JSON.parse(cached) || []);
        hasCache = true;
      }
    } catch (_) {}

    if (!hasCache) {
      setLoadingHistory(true);
    }

    try {
      const res = await api.get('/history');
      if (res.data.status === 'success') {
        const freshData = res.data.data || [];
        setHistory(freshData);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(freshData));
        } catch (_) {}
      }
    } catch (_) {}
    setLoadingHistory(false);
  };

  // Autocomplete debounced effect (Option 3)
  useEffect(() => {
    if (!url.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Ignore if input is a valid HTTP/S link
    const isLink = url.trim().startsWith('http://') || url.trim().startsWith('https://');
    if (isLink) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setSuggestionsLoading(true);
      try {
        const q = url.toLowerCase().trim();
        const localMatches = [];

        // Search local history
        if (history && history.length > 0) {
          history.forEach(item => {
            if ((item.title || '').toLowerCase().includes(q)) {
              localMatches.push({ ...item, type: 'history' });
            }
          });
        }

        // Search local favorites
        if (favorites && favorites.length > 0) {
          favorites.forEach(item => {
            if ((item.title || '').toLowerCase().includes(q) && !localMatches.some(m => (m.id || m.videoId) === (item.id || item.videoId))) {
              localMatches.push({ ...item, type: 'favorite' });
            }
          });
        }

        // Fetch from backend public search
        let publicMatches = [];
        try {
          const res = await api.get(`/video/search?query=${encodeURIComponent(q)}&limit=6`);
          if (res.data.status === 'success' && res.data.data) {
            publicMatches = res.data.data.map(item => ({ ...item, type: 'public' }));
          }
        } catch (err) {
          console.warn('Autocomplete search API error:', err.message);
        }

        // Merge keeping history and favorites first, deduplicating on id/videoId
        const merged = [...localMatches];
        publicMatches.forEach(item => {
          const itemId = item.id || item.videoId;
          if (!merged.some(m => (m.id || m.videoId) === itemId)) {
            merged.push(item);
          }
        });

        setSuggestions(merged.slice(0, 6));
        setShowSuggestions(merged.length > 0);
      } catch (err) {
        console.error('Error matching search autocomplete:', err);
      } finally {
        setSuggestionsLoading(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [url, history, favorites]);

  // Click outside to dismiss autocomplete dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchPosts = async () => {
    // Cache notifications for 24 hours (1 day) to avoid repeated Firestore reads
    const CACHE_KEY = 'notifications_cache';
    const CACHE_TTL = 24 * 60 * 60 * 1000; // 1 day (24 hours)
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.ts < CACHE_TTL) {
          setPosts(parsed.data || []);
          return;
        }
      }
    } catch (_) {}
    setLoadingPosts(true);
    try {
      const res = await api.get('/notifications');
      if (res.data.status === 'success') {
        const data = res.data.data || [];
        setPosts(data);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data })); } catch (_) {}
      }
    } catch (err) {
      console.error('Failed to fetch announcements:', err.message);
    }
    setLoadingPosts(false);
  };

  // SINGLE init useEffect: fetch favorites + history + notifications ONCE on mount
  useEffect(() => {
    fetchFavorites();
    fetchHistory();
    fetchPosts();

    const checkTrial = () => {
      const expiresAt = parseInt(localStorage.getItem('trial_expires_at') || '0', 10);
      const claimed = expiresAt > 0;
      setTrialClaimed(claimed);
      if (!claimed) {
        setTrialTimeRemaining(600);
      } else {
        const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
        setTrialTimeRemaining(remaining);
      }
    };

    checkTrial();
    const interval = setInterval(checkTrial, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const updatePremiumTime = () => {
      if (!user || user.role !== 'premium' || !user.premiumPlan) {
        setPremiumTimeRemaining(null);
        return;
      }
      if (!user.premiumPlan.expiresAt) {
        setPremiumTimeRemaining(-1);
        return;
      }
      const expiry = new Date(
        user.premiumPlan.expiresAt._seconds 
          ? user.premiumPlan.expiresAt._seconds * 1000 
          : user.premiumPlan.expiresAt
      );
      const diff = expiry.getTime() - Date.now();
      if (diff <= 0) {
        setPremiumTimeRemaining(0);
      } else {
        setPremiumTimeRemaining(Math.floor(diff / 1000));
      }
    };

    updatePremiumTime();
    const interval = setInterval(updatePremiumTime, 1000);
    return () => clearInterval(interval);
  }, [user]);

  // When user/guest changes: re-fetch user-specific data & plans price
  // (but NOT notifications — those are cached above)
  useEffect(() => {
    // Re-fetch user-specific data when user changes (login/logout)
    if (user && !isGuest) {
      fetchFavorites();
      fetchHistory();
    }

    const fetchStartingPrice = async () => {
      // Cache plans for 30 minutes — they rarely change
      const CACHE_KEY = 'plans_price_cache';
      const CACHE_TTL = 30 * 60 * 1000;
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.ts < CACHE_TTL) {
            setStartingPrice(parsed.minPrice);
            return;
          }
        }
      } catch (_) {}
      try {
        const res = await api.get('/users/plans');
        if (res.data.status === 'success' && res.data.data && res.data.data.length > 0) {
          const prices = res.data.data.map(p => p.price);
          const minPrice = Math.min(...prices);
          setStartingPrice(minPrice);
          try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), minPrice })); } catch (_) {}
        }
      } catch (err) {
        console.error('[Home] Failed to load premium plans for starting price:', err.message);
      }
    };
    fetchStartingPrice();
  }, [user?.uid, isGuest]); // Use user.uid not full user object to avoid re-runs


  useEffect(() => {
    if (!videoId) {
      setVideo(null);
      setResumeProgress(0);
      return;
    }

    setResumeProgress(0);

    const currentUid = user ? user.uid : 'guest';

    if (location.state?.video && location.state.video.id === videoId && location.state.video.dlink) {
      const data = location.state.video;
      if (isLimitExceeded(user, settings, data.id)) {
        setShowLimitModal(true);
        setVideo(null);
        setSearchParams({}, { replace: true });
        return;
      }
      lastLoadedRef.current = { videoId, uid: currentUid };
      setVideo({
        ...data,
        streamUrl: data.streamUrl || data.dlink,
        proxyUrl: data.dlink || data.streamUrl
      });
      setUrl(data.rawUrl || data.shortUrl || '');
      // Clear navigation state to prevent reusing it or blocking fresh reloads
      window.history.replaceState({}, document.title);
      return;
    }

    if (video && video.id === videoId && lastLoadedRef.current.videoId === videoId && lastLoadedRef.current.uid === currentUid) {
      return;
    }

    // Immediately unload the previous video stream to release browser resources and prevent playback overlap
    setVideo(null);

    const loadVideoDetails = async () => {
      if (isLimitExceeded(user, settings, videoId)) {
        setShowLimitModal(true);
        setVideo(null);
        setSearchParams({}, { replace: true });
        return;
      }

      setLoadingVideo(true);
      setVideoError(null);
      try {
        const resDetail = await api.get(`/video/details?id=${videoId}`);
        if (resDetail.data.status === 'success') {
          const data = resDetail.data.data;
          if (isLimitExceeded(user, settings, data.id)) {
            setShowLimitModal(true);
            setVideo(null);
            setSearchParams({}, { replace: true });
            return;
          }
          lastLoadedRef.current = { videoId, uid: currentUid };
          setVideo({
            ...data,
            streamUrl: data.streamUrl || data.dlink,
            proxyUrl: data.dlink || data.streamUrl
          });
          setUrl(data.rawUrl || data.shortUrl || '');
          
          // Use already-fetched favorites state — NO extra API call!
          if (user && !isGuest) {
            setIsFavorited(favorites.some(item => item.id === videoId));
          }
        } else {
          throw new Error('Video details not found.');
        }
      } catch (err) {
        setVideoError(err.response?.data?.message || err.message || 'Failed to fetch video details.');
      } finally {
        setLoadingVideo(false);
      }
    };


    loadVideoDetails();
  }, [videoId, user, isGuest]);

  useEffect(() => {
    if (video && autoplay) {
      const timer = setTimeout(() => {
        playerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Remove autoplay parameter from URL search parameters to prevent scrolling on page refresh/state updates
        setSearchParams(prev => {
          const params = new URLSearchParams(prev);
          params.delete('autoplay');
          return params;
        }, { replace: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [video, autoplay, setSearchParams]);

  // Scroll to player area immediately when loading a new video (e.g. page mount with id or search params change)
  useEffect(() => {
    if (videoId) {
      const timer = setTimeout(() => {
        playerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [videoId]);

  // Monitor scroll behavior to toggle the floating mini player when the main player goes out of screen
  useEffect(() => {
    if (!video) {
      setIsMiniPlayer(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsMiniPlayer(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    if (playerCardRef.current) {
      observer.observe(playerCardRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [video]);


  // Track miniplayer progress and audio state
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    
    const handleTimeUpdate = () => {
      if (videoEl.duration) {
        setCurrentTimeRatio(videoEl.currentTime / videoEl.duration);
      }
      setIsMuted(videoEl.muted);
    };
    
    videoEl.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      videoEl.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [video, isMiniPlayer]);

  const handleMiniPointerDown = (e) => {
    if (!isMiniPlayer) return;
    if (e.target.closest('button') || e.target.closest('a')) {
      return;
    }
    
    setIsInteracting(true);
    pointersRef.current[e.pointerId] = { clientX: e.clientX, clientY: e.clientY };
    const keys = Object.keys(pointersRef.current);
    
    if (keys.length === 2) {
      isPinchingRef.current = true;
      isDraggingRef.current = false;
      dragMovedRef.current = false;
      const p1 = pointersRef.current[keys[0]];
      const p2 = pointersRef.current[keys[1]];
      pinchStartDistRef.current = Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);
      pinchStartWidthRef.current = miniWidth;
    } else if (keys.length === 1) {
      isDraggingRef.current = true;
      isPinchingRef.current = false;
      dragStartRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startBottom: miniPosition.bottom,
        startRight: miniPosition.right
      };
      dragMovedRef.current = false;
    }
    
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
  };

  const handleMiniPointerMove = (e) => {
    if (!isMiniPlayer) return;
    if (!pointersRef.current[e.pointerId]) return;
    
    pointersRef.current[e.pointerId] = { clientX: e.clientX, clientY: e.clientY };
    const keys = Object.keys(pointersRef.current);
    
    if (isPinchingRef.current && keys.length === 2) {
      const p1 = pointersRef.current[keys[0]];
      const p2 = pointersRef.current[keys[1]];
      const currentDist = Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);
      if (pinchStartDistRef.current > 0) {
        const scale = currentDist / pinchStartDistRef.current;
        let newWidth = pinchStartWidthRef.current * scale;
        const minW = 160;
        const maxW = Math.min(640, window.innerWidth - 24);
        newWidth = Math.max(minW, Math.min(maxW, newWidth));
        setMiniWidth(Math.round(newWidth));
      }
    } else if (isDraggingRef.current && keys.length === 1) {
      const dx = e.clientX - dragStartRef.current.startX;
      const dy = e.clientY - dragStartRef.current.startY;
      
      if (Math.hypot(dx, dy) > 6) {
        dragMovedRef.current = true;
      }
      
      if (dragMovedRef.current) {
        let newRight = dragStartRef.current.startRight - dx;
        let newBottom = dragStartRef.current.startBottom - dy;
        
        const miniHeight = Math.round((miniWidth * 9) / 16);
        const maxRight = window.innerWidth - miniWidth - 12;
        const maxBottom = window.innerHeight - miniHeight - 12;
        
        newRight = Math.max(12, Math.min(maxRight, newRight));
        newBottom = Math.max(12, Math.min(maxBottom, newBottom));
        
        setMiniPosition({ bottom: newBottom, right: newRight });
      }
    }
  };

  const handleMiniPointerUp = (e) => {
    if (!isMiniPlayer) return;
    const wasDragging = dragMovedRef.current;
    const wasPinching = isPinchingRef.current;
    
    delete pointersRef.current[e.pointerId];
    if (Object.keys(pointersRef.current).length < 2) {
      isPinchingRef.current = false;
    }
    if (Object.keys(pointersRef.current).length === 0) {
      isDraggingRef.current = false;
      dragMovedRef.current = false;
      setIsInteracting(false);
    }
    
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
    
    if (e.target.closest('button') || e.target.closest('a')) {
      return;
    }
    
    if (!wasDragging && !wasPinching && e.button === 0) {
      const now = Date.now();
      if (now - lastTapRef.current < 250) {
        const isMobile = window.innerWidth < 640;
        setMiniWidth(prev => {
          if (isMobile) {
            if (prev <= 180) return 240;
            if (prev <= 260) return 320;
            return 160;
          } else {
            if (prev <= 340) return 440;
            if (prev <= 460) return 560;
            return 320;
          }
        });
        setShowMiniControls(true);
      } else {
        setShowMiniControls(prev => !prev);
      }
      lastTapRef.current = now;
    }
  };

  const handleMiniPointerCancel = (e) => {
    if (!isMiniPlayer) return;
    delete pointersRef.current[e.pointerId];
    if (Object.keys(pointersRef.current).length < 2) {
      isPinchingRef.current = false;
    }
    if (Object.keys(pointersRef.current).length === 0) {
      isDraggingRef.current = false;
      dragMovedRef.current = false;
      setIsInteracting(false);
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };

  // Mini player — play/pause toggle
  const handleMiniPlayPause = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  };

  // Mini player — mute/unmute toggle
  const handleMiniMuteToggle = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = !videoEl.muted;
    setIsMuted(videoEl.muted);
  };

  const handleToggleFavoriteActive = async () => {

    if (!user || isGuest) {
      navigate('/login');
      return;
    }
    try {
      if (isFavorited) {
        await api.delete('/favorites/remove', { data: { videoId: video.id } });
        setIsFavorited(false);
      } else {
        await api.post('/favorites/add', { 
          videoId: video.id,
          title: video.title,
          size: video.size,
          rawUrl: video.rawUrl,
          shortUrl: video.shortUrl,
          fs_id: video.fs_id,
          thumbnail: video.thumbnail
        });
        setIsFavorited(true);
      }
      fetchFavorites();
    } catch (err) {
      console.error('Failed to toggle favorite:', err.message);
    }
  };

  const [isSharing, setIsSharing] = useState(false);
  const handleShareActive = async () => {
    if (isSharing) return;
    setIsSharing(true);
    const shareUrl = `${window.location.origin}/player?id=${video.id}`;
    
    try {
      const sharedNative = await generateAndShareVideo(video, shareUrl);
      if (!sharedNative) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Share failed:', err);
    } finally {
      setIsSharing(false);
    }
  };

  const handleAction = async (e, actionType) => {
    e?.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setLoading(true);
    setActiveAction(actionType);

    // Immediately stop old video stream and show loading state if playing a new URL
    if (actionType === 'play') {
      setVideo(null);
      setTimeout(() => {
        playerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }

    // Open new tab IMMEDIATELY inside user gesture (before any await)
    // This prevents mobile browsers from blocking the popup and black-screening the current page
    let downloadTab = null;
    if (actionType === 'download') {
      downloadTab = window.open('about:blank', '_blank');
      if (downloadTab) {
        writePremiumLoader(downloadTab, '');
      }
    }

    try {
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        
        // Track download status in background (non-blocking)
        if (actionType === 'download') {
          api.post('/video/download', {
            videoId: video.id,
            title: video.title,
            size: video.size,
            rawUrl: video.rawUrl,
            shortUrl: video.shortUrl,
            fs_id: video.fs_id,
            thumbnail: video.thumbnail
          }).catch((err) => console.error("Failed to track download:", err));
        }
        
        if (actionType === 'play') {
          if (isLimitExceeded(user, settings, video.id)) {
            setShowLimitModal(true);
            setVideo(null);
            setLoading(false);
            setActiveAction(null);
            return;
          }
          const currentUid = user ? user.uid : 'guest';
          lastLoadedRef.current = { videoId: video.id, uid: currentUid };
          setResumeProgress(0);
          setVideo({
            ...video,
            streamUrl: video.streamUrl || video.dlink,
            proxyUrl: video.dlink || video.streamUrl
          });
          setSearchParams({ id: video.id, autoplay: 'true' });
        } else {
          const dlink = video.dlink || video.streamUrl;
          if (dlink) {
            if (downloadTab) {
              // Update loader title now that we have the video name
              writePremiumLoader(downloadTab, video.title || '');
              downloadTab.location.href = dlink;
            } else {
              window.open(dlink, '_blank');
            }
          } else {
            if (downloadTab) downloadTab.close();
            throw new Error('Direct download link not found.');
          }
        }
      }
    } catch (err) {
      if (downloadTab) downloadTab.close();
      setError(err.response?.data?.message || err.message || 'Failed to parse TeraBox link. Please check the URL.');
    } finally {
      setLoading(false);
      setActiveAction(null);
    }
  };

  const playVideo = (videoId) => {
    setSearchParams({ id: videoId, autoplay: 'true' });
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        setError(null);
      }
    } catch (err) {
      console.warn('[Clipboard] Read failed, fallback to manual entry:', err);
    }
  };


  const handleDownloadHistoryVideo = async (e, video) => {
    e.stopPropagation();
    // Open a blank tab immediately to satisfy browser user gesture rules and avoid popup blocking
    const newTab = window.open('about:blank', '_blank');
    if (newTab) {
      writePremiumLoader(newTab, video.title || "");
    }

    try {
      const res = await api.post('/video/download', { videoId: video.id });
      if (res.data.status === 'success' && res.data.dlink) {
        if (res.data.limitUsage && user) {
          updateProfileState({ ...user, limitUsage: res.data.limitUsage });
        }
        if (newTab) {
          newTab.location.href = res.data.dlink;
        } else {
          window.location.href = res.data.dlink;
        }
      } else {
        if (newTab) newTab.close();
      }
    } catch (err) {
      console.error('Download failed:', err.message);
      if (newTab) newTab.close();
    }
  };

  const [downloadingActive, setDownloadingActive] = useState(false);
  const handleDownloadActive = async () => {
    if (!video || downloadingActive) return;
    setDownloadingActive(true);

    // Open a blank tab immediately to satisfy browser user gesture rules and avoid popup blocking
    const newTab = window.open('about:blank', '_blank');
    if (newTab) {
      writePremiumLoader(newTab, video.title || "");
    }

    try {
      const res = await api.post('/video/download', {
        videoId: video.id,
        title: video.title,
        size: video.size,
        rawUrl: video.rawUrl,
        shortUrl: video.shortUrl,
        fs_id: video.fs_id,
        thumbnail: video.thumbnail
      });
      if (res.data.status === 'success' && res.data.dlink) {
        if (res.data.limitUsage && user) {
          updateProfileState({ ...user, limitUsage: res.data.limitUsage });
        }
        if (newTab) {
          newTab.location.href = res.data.dlink;
        } else {
          window.location.href = res.data.dlink;
        }
      } else {
        if (newTab) newTab.close();
        toast.error('Download link not available. Please try again.');
      }
    } catch (err) {
      if (newTab) newTab.close();
      toast.error(err.response?.data?.message || 'Failed to start download.');
    } finally {
      setDownloadingActive(false);
    }
  };

  const handleRemoveHistoryItem = async (e, videoId) => {
    e.stopPropagation();
    try {
      await api.delete(`/history/${videoId}`);
      setHistory(prev => {
        const updated = prev.filter(item => item.id !== videoId);
        try {
          if (user) {
            localStorage.setItem(`history_cache_${user.uid}`, JSON.stringify(updated));
          }
        } catch (_) {}
        return updated;
      });
    } catch (err) {
      console.error('Failed to remove history item:', err.message);
    }
  };

  const handleRemoveFavorite = async (e, videoId) => {
    e.stopPropagation();
    try {
      await api.delete('/favorites/remove', { data: { videoId } });
      setFavorites(prev => {
        const updated = prev.filter(v => v.id !== videoId);
        try {
          if (user) {
            localStorage.setItem(`favorites_cache_${user.uid}`, JSON.stringify(updated));
          }
        } catch (_) {}
        return updated;
      });
    } catch (err) {
      console.error('Failed to remove favorite:', err.message);
    }
  };

  const getQualityBadge = (size) => {
    if (size === null || size === undefined) return '720P';
    // size can be a number (bytes from API) or a formatted string like "1.2 GB"
    const sizeStr = String(size);
    if (sizeStr.toLowerCase().includes('gb')) return '1080P';
    // If numeric bytes value
    const numericBytes = typeof size === 'number' ? size / (1024 * 1024) : parseFloat(sizeStr);
    if (isNaN(numericBytes)) return '720P';
    if (numericBytes > 500) return '1080P';
    if (numericBytes > 150) return '1080P';
    if (numericBytes > 50) return '720P';
    if (numericBytes > 15) return '480P';
    return '360P';
  };

  const getDurationBadge = (item) => {
    if (!item) return '0:00';
    if (item.duration) return item.duration;
    // Fallback: parse percentage or generate pseudo time based on id hash
    const idStr = String(item.id || item._id || item.title || '0');
    const hash = idStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 360) + 20; // 20s to 6.33 mins
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const formatDateWithTime = (dateStr) => {
    if (!dateStr) return '';
    const date = dateStr._seconds ? new Date(dateStr._seconds * 1000) : new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + ' • ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };


  return (
    <div className="max-w-3xl mx-auto px-2 sm:px-4 py-8 md:py-12 flex flex-col gap-6 md:gap-8 relative overflow-x-hidden md:overflow-x-visible">
      {/* Ambient glow orbs */}
      <div className="absolute -top-10 left-1/4 w-96 h-96 rounded-full pointer-events-none animate-float-drift blur-3xl z-0" style={{background: 'radial-gradient(circle, rgba(6,182,212,0.14) 0%, transparent 70%)'}} />
      <div className="absolute top-40 -right-20 w-80 h-80 rounded-full pointer-events-none animate-orb-delay blur-3xl z-0" style={{background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)'}} />
      
      {/* Animated glowing decorative node elements */}
      <div className="absolute top-1/4 left-5 w-24 h-24 rounded-full border border-cyan-500/10 pointer-events-none animate-float-shape blur-[1px] hidden md:block" />
      <div className="absolute top-2/3 right-10 w-32 h-32 rounded-full border border-purple-500/10 pointer-events-none animate-float-shape blur-[1px] hidden md:block" style={{animationDelay: '-5s'}} />

      {/* Guest Mode Alert Banner */}
      {isGuest && (
        <div className="p-4 rounded-2xl bg-brand-warning/10 border border-brand-warning/20 text-brand-warning text-xs flex items-center justify-between gap-4 backdrop-blur-md z-10 animate-fade-up">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 text-brand-warning" />
            <p className="font-bold leading-relaxed">
              You are browsing in Guest Mode. Watch history and bookmarks will not be saved.
            </p>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="flex-shrink-0 text-[10px] font-black bg-brand-warning text-black py-1.5 px-3.5 rounded-lg hover:opacity-90 active:scale-95 transition-all duration-200 cursor-pointer shadow-md shadow-brand-warning/10"
          >
            Sign Up
          </button>
        </div>
      )}
      {/* Header welcome banner */}
      <div className="flex flex-col gap-2 md:gap-3 text-center mt-2 animate-fade-up z-10">
        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-none select-none">
          <span className="text-slate-900 dark:text-white">Tera</span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 animate-gradient-x font-black">Stream</span>
          <span className="text-slate-500 dark:text-[#94a3b8] font-light"> Player</span>
        </h1>
        {user && user.role === 'premium' ? (
          <div className="flex justify-center mt-1">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fbbf24]/10 border border-[#fbbf24]/25 text-[#fbbf24] text-[10px] font-black select-none tracking-wider uppercase shadow-[0_0_20px_rgba(251,191,36,0.15)] animate-pulse">
              <Crown className="w-3.5 h-3.5 fill-[#fbbf24]" />
              <span>
                {premiumTimeRemaining === -1 
                  ? '👑 Lifetime Premium Active'
                  : `Premium Expires: ${premiumTimeRemaining !== null ? formatPremiumCountdown(premiumTimeRemaining) : 'Calculating...'}`}
              </span>
            </div>
          </div>
        ) : trialClaimed && trialTimeRemaining > 0 ? (
          <div className="flex justify-center mt-1">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fbbf24]/10 border border-[#fbbf24]/25 text-[#fbbf24] text-[10px] font-black select-none tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping flex-shrink-0"></span>
              <span>🔴 Free Trial Active: {formatCountdown(trialTimeRemaining)}</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center mt-1">
            <button 
              onClick={() => navigate('/profile')} 
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-white/[0.03] hover:bg-slate-200 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white text-[10px] font-black tracking-wide uppercase transition-all duration-200 cursor-pointer select-none"
            >
              <Crown className="w-3.5 h-3.5 text-[#fbbf24] fill-[#fbbf24]" />
              <span>Plans from ₹{startingPrice} · Upgrade to Premium</span>
              <ArrowRight className="w-3 h-3 ml-0.5 text-[#fbbf24]" />
            </button>
          </div>
        )}
      </div>



      {/* Parser Box */}
      <div className="cyber-card-glow bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-cyan-500/10 rounded-3xl p-5 md:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.06)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.6)] relative overflow-hidden animate-fade-up z-10 bg-cyber-grid">
        <form onSubmit={(e) => handleAction(e, 'play')} className="flex flex-col gap-4 relative z-10">
          
          {/* Input wrapper with embedded PASTE button */}
          <div 
            ref={searchContainerRef} 
            className="relative flex items-center gap-2 p-1.5 bg-slate-100/90 dark:bg-black/50 border border-slate-200/80 dark:border-white/10 rounded-2xl transition-all duration-300 focus-within:border-cyan-500/30 focus-within:animate-neon-pulse"
          >
            {suggestionsLoading ? (
              <Loader2 className="text-cyan-500 dark:text-cyan-400 w-4.5 h-4.5 animate-spin shrink-0 ml-3.5" />
            ) : (
              <Link2 className="text-cyan-500/80 dark:text-cyan-400/85 w-4.5 h-4.5 animate-pulse shrink-0 ml-3.5" />
            )}
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
              placeholder="Paste your TeraBox link here..."
              className="no-focus-glow flex-1 min-w-0 bg-transparent border-0 px-2 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-semibold focus:outline-none focus:ring-0 focus:border-transparent"
            />
            <button
              type="button"
              onClick={handlePasteFromClipboard}
              className="group bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-[10px] font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all duration-300 cursor-pointer select-none active:scale-95 shadow-md shadow-blue-500/20 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] shrink-0 mr-1"
            >
              <Clipboard className="w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
              <span>PASTE</span>
            </button>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-[#0d1017]/95 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 flex flex-col divide-y divide-white/5 animate-fade-in">
                {suggestions.map((item) => (
                  <div
                    key={item.id || item.videoId}
                    onClick={() => {
                      setUrl(item.rawUrl || item.shortUrl || item.title || '');
                      setShowSuggestions(false);
                      playVideo(item.id || item.videoId);
                    }}
                    className="flex items-center gap-3 p-3 hover:bg-white/[0.04] transition-all duration-200 cursor-pointer group"
                  >
                    {/* Small Thumbnail */}
                    <div className="w-10 h-13 rounded-lg overflow-hidden flex-shrink-0 bg-[#090b0f] border border-white/5 relative">
                      <img
                        src={item.thumbnail || 'https://picsum.photos/300/400'}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    {/* Suggestion Info */}
                    <div className="flex-1 min-w-0 flex flex-col text-left">
                      <span className="text-xs font-bold text-white/90 group-hover:text-cyan-400 transition-colors line-clamp-1">
                        {item.title}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        {item.size && (
                          <span className="text-[10px] font-mono text-slate-500">{formatSize(item.size)}</span>
                        )}
                        {item.type === 'history' && (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            Recent History
                          </span>
                        )}
                        {item.type === 'favorite' && (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">
                            Bookmarked
                          </span>
                        )}
                        {item.type === 'public' && (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            Public
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Action Arrow indicator */}
                    <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 mr-1" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={(e) => handleAction(e, 'play')}
              disabled={loading}
              className="btn-play flex-1 py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm font-black select-none disabled:opacity-50 transition-all duration-300 active:scale-[0.98] cursor-pointer"
            >
              {loading && activeAction === 'play' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="fill-white w-4 h-4 translate-x-0.5" />
                  <span>Play Now</span>
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={(e) => handleAction(e, 'download')}
              disabled={loading}
              className="btn-download flex-1 py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm font-black select-none disabled:opacity-50 transition-all duration-300 active:scale-[0.98] cursor-pointer"
            >
              {loading && activeAction === 'download' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </>
              )}
            </button>
          </div>

        </form>

        {error && (
          <div className="mt-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2.5 relative z-10 animate-fade-up">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <p className="leading-relaxed font-bold">{error}</p>
          </div>
        )}
      </div>

      {/* Promo Banner Card */}
      <div 
        onClick={() => navigate('/viral-videos')}
        className="border border-red-500/20 hover:border-red-500/50 bg-[#16181d]/85 backdrop-blur-xl hover:bg-red-500/[0.03] shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:shadow-[0_0_30px_rgba(239,68,68,0.2)] rounded-2xl py-3 px-4 flex items-center justify-between cursor-pointer select-none transition-all duration-300 relative overflow-hidden group animate-fade-up z-10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="flex items-center gap-2.5 min-w-0 relative z-10">
          <span className="relative flex h-2 w-2 mr-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="bg-gradient-to-r from-red-500 to-rose-600 text-white text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 animate-pulse border border-red-400/20">
            VIRAL
          </span>
          <span className="font-extrabold text-[#fca5a5] group-hover:text-white truncate text-xs transition-colors">
            🎥 🔞 Watch Insta Viral Trending Videos 🌚 Click Here 👉
          </span>
        </div>
        <div className="w-6.5 h-6.5 rounded-full bg-red-600 group-hover:bg-red-500 flex items-center justify-center text-white shrink-0 ml-3 transition-all duration-300 shadow-md group-hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] group-hover:scale-105">
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>

      {/* Earn Coins Promo Card */}
      <div 
        onClick={() => navigate(user ? '/coins' : '/login')}
        className="border border-[#fbbf24]/20 hover:border-[#fbbf24]/50 bg-[#16181d]/85 backdrop-blur-xl hover:bg-[#fbbf24]/[0.03] shadow-[0_0_15px_rgba(251,191,36,0.05)] hover:shadow-[0_0_30px_rgba(251,191,36,0.2)] rounded-2xl py-3 px-4 flex items-center justify-between cursor-pointer select-none transition-all duration-300 relative overflow-hidden group animate-fade-up z-10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#fbbf24]/5 via-transparent to-transparent pointer-events-none" />
        <div className="flex items-center gap-2.5 min-w-0 relative z-10">
          <span className="relative flex h-2 w-2 mr-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#fbbf24]"></span>
          </span>
          <span className="bg-gradient-to-r from-[#fbbf24] to-yellow-600 text-black text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 animate-pulse border border-yellow-400/20">
            FREE COINS
          </span>
          <span className="font-extrabold text-amber-200 group-hover:text-white truncate text-xs transition-colors">
            {user ? '🪙 Watch Ads to Earn Free Premium Coins! Click Here to Claim 👉' : '🪙 Login & Watch Ads to Earn Free Premium Coins! Click Here 👉'}
          </span>
        </div>
        <div className="w-6.5 h-6.5 rounded-full bg-[#fbbf24] group-hover:bg-[#fcd34d] flex items-center justify-center text-black shrink-0 ml-3 transition-all duration-300 shadow-md group-hover:shadow-[0_0_15px_rgba(251,191,36,0.5)] group-hover:scale-105">
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>

      {/* Adsterra Native Recommendation Ads */}
      <AdsterraNativeBanner />

      {/* Player Area Wrapper */}
      {(loadingVideo || (loading && activeAction === 'play') || videoError || video) && (
        <div ref={playerCardRef} className="scroll-mt-20 w-full flex flex-col gap-6">
          {/* Inline Video Player Details Card */}
          {(loadingVideo || (loading && activeAction === 'play')) && (
            <GlassCard className="border border-white/5 glass-panel p-2.5 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl flex flex-col gap-4 relative" hover={false}>
              {/* Mock Video Player Box (Skeleton) */}
              <div className="relative rounded-2xl overflow-hidden border border-white/5 bg-black aspect-video flex flex-col items-center justify-center gap-4">
                {/* Pulsing loading spinner in the center */}
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full border-4 border-brand-primary/20 border-t-brand-primary animate-spin" />
                  <div className="absolute w-10 h-10 rounded-full bg-brand-primary/10 animate-ping" />
                </div>
                {/* Step indicator */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-white text-xs font-black tracking-wide bg-black/60 px-4 py-2 rounded-full select-none border border-white/10">
                    ⚡ Resolving &amp; Buffering Stream...
                  </span>
                  <span className="text-[10px] text-white/40 font-semibold select-none">
                    Video will play automatically once buffered
                  </span>
                </div>
                {/* Progress dots */}
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce" style={{animationDelay: '0ms'}}></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce" style={{animationDelay: '150ms'}}></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
              </div>

              {/* Mock Title (Skeleton) */}
              <div className="flex flex-col gap-2 mt-1">
                <div className="h-4 rounded-lg w-11/12 animate-shimmer"></div>
                <div className="h-4 rounded-lg w-2/3 animate-shimmer"></div>
              </div>

              {/* Mock Badges (Skeleton) */}
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <div className="h-9 rounded-full w-20 animate-shimmer"></div>
                <div className="h-9 rounded-full w-24 animate-shimmer"></div>
                <div className="h-9 rounded-full w-28 animate-shimmer"></div>
              </div>
            </GlassCard>
          )}

          {videoError && (
            <div className="p-5 bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs rounded-3xl flex flex-col gap-2 items-center text-center">
              <ShieldAlert className="w-8 h-8 animate-bounce" />
              <span className="font-bold">{videoError}</span>
            </div>
          )}

          {!loadingVideo && !videoError && video && (
            <GlassCard className="border border-white/5 bg-[#16181d] p-2.5 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl flex flex-col gap-4 relative" hover={false}>
              {/* Video Player wrapper with built-in mini player support */}
              <div className="relative aspect-[16/10] md:aspect-video w-full rounded-2xl overflow-hidden border border-white/5 bg-black">
                {isMiniPlayer && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-xs text-[#94a3b8] font-bold select-none z-10">
                    <span className="animate-pulse text-white">📺 Video playing in Mini Player</span>
                    <button 
                      onClick={() => {
                        playerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="mt-2 text-[10px] bg-brand-primary text-white px-3.5 py-1.5 rounded-full hover:bg-blue-600 transition-colors cursor-pointer select-none font-black"
                    >
                      Scroll back to top
                    </button>
                  </div>
                )}
                
                <div 
                  onPointerDown={handleMiniPointerDown}
                  onPointerMove={handleMiniPointerMove}
                  onPointerUp={handleMiniPointerUp}
                  onPointerCancel={handleMiniPointerCancel}
                  className={
                    isMiniPlayer 
                      ? `fixed z-50 shadow-2xl rounded-2xl overflow-hidden border border-white/10 bg-black select-none touch-none ${
                          !isInteracting ? "transition-[width,height,bottom,right] duration-300 ease-out" : ""
                        }`
                      : "w-full h-full"
                  }
                  style={
                    isMiniPlayer
                      ? {
                          bottom: `${miniPosition.bottom}px`,
                          right: `${miniPosition.right}px`,
                          width: `${miniWidth}px`,
                          height: `${Math.round((miniWidth * 9) / 16)}px`,
                          touchAction: 'none'
                        }
                      : {}
                  }
                >
                  {isMiniPlayer && (
                    <>
                      {/* Glassmorphic Overlay for controls */}
                      <div 
                        className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 z-40 flex flex-col justify-between p-2.5 ${
                          showMiniControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                        }`}
                      >
                        {/* Top controls: Maximize, Resize, and Close */}
                        <div className="flex items-center justify-between w-full">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              playerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              setShowMiniControls(false);
                            }}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors shadow border border-white/5"
                            title="Scroll back to top"
                          >
                            <Tv className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const isMobile = window.innerWidth < 640;
                              setMiniWidth(prev => {
                                if (isMobile) {
                                  if (prev <= 180) return 240;
                                  if (prev <= 260) return 320;
                                  return 160;
                                } else {
                                  if (prev <= 340) return 440;
                                  if (prev <= 460) return 560;
                                  return 320;
                                }
                              });
                            }}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors shadow border border-white/5 flex items-center justify-center"
                            title="Toggle Mini Player Size"
                          >
                            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
                            </svg>
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (videoRef.current) videoRef.current.pause();
                              setVideo(null);
                            }}
                            className="p-1.5 rounded-lg bg-[#ef4444]/20 hover:bg-[#ef4444]/40 text-[#ef4444] hover:text-white cursor-pointer transition-colors shadow border border-[#ef4444]/10"
                            title="Close Video"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Center controls: Play/Pause */}
                        <div className="flex items-center justify-center w-full grow">
                          <button
                            onClick={handleMiniPlayPause}
                            className="p-3.5 rounded-full bg-brand-primary/90 hover:bg-brand-primary text-white cursor-pointer transition-transform duration-200 active:scale-90 shadow-lg shadow-brand-primary/30"
                          >
                            {videoRef.current?.paused ? (
                              <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                            ) : (
                              <div className="flex gap-1 w-4 h-4 items-center justify-center">
                                <div className="w-1 h-3.5 bg-white rounded-sm"></div>
                                <div className="w-1 h-3.5 bg-white rounded-sm"></div>
                              </div>
                            )}
                          </button>
                        </div>

                        {/* Bottom controls: Mute and Gesture hints */}
                        <div className="flex items-center justify-between w-full">
                          <button
                            onClick={handleMiniMuteToggle}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors shadow border border-white/5"
                            title={isMuted ? "Unmute" : "Mute"}
                          >
                            {isMuted ? (
                              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                              </svg>
                            ) : (
                              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                              </svg>
                            )}
                          </button>

                          <div className="flex items-center gap-1 text-[8px] font-bold text-white/50 uppercase tracking-widest pointer-events-none select-none pr-1">
                            <Move className="w-2.5 h-2.5" />
                            <span>Drag/Pinch</span>
                          </div>
                        </div>

                        {/* Progress Bar (Bottom edge of controls) */}
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/10 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-brand-primary to-blue-400 transition-all duration-100"
                            style={{ width: `${currentTimeRatio * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Always-visible progress bar (thin line) at the bottom when controls are hidden */}
                      {!showMiniControls && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/5 z-30 pointer-events-none">
                          <div 
                            className="h-full bg-brand-primary/80 transition-all duration-100"
                            style={{ width: `${currentTimeRatio * 100}%` }}
                          />
                        </div>
                      )}
                    </>
                  )}
                  
                  
                  <VideoPlayer
                    videoRef={videoRef}
                    videoId={video.id}
                    isMini={isMiniPlayer}
                    src={video.streamUrl}
                    proxyUrl={video.proxyUrl}
                    title={video.title}
                    dlink={video.dlink}
                    initialProgress={resumeProgress}
                    hlsMasterUrl={video.hlsMasterUrl}
                    size={video.size}
                    hideActions={true}
                    autoPlay={true}
                    poster=""
                    rawUrl={video.rawUrl}
                    shortUrl={video.shortUrl}
                    fs_id={video.fs_id}
                    thumbnail={video.thumbnail}
                    activeCookie={video.activeCookie}
                    activeCookieServerName={video.activeCookieServerName}
                    onSpeedUpStateChange={setSpeedUpState}
                    onPlayTracked={(earnedCoin, coins, limitUsage) => {
                      if (user) {
                        const updatedUser = { ...user };
                        if (earnedCoin) {
                          setCoinAlert(true);
                          setTimeout(() => setCoinAlert(false), 5000);
                          updatedUser.coins = coins;
                        }
                        if (limitUsage) {
                          updatedUser.limitUsage = limitUsage;
                        }
                        updateProfileState(updatedUser);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Title and metadata / action buttons */}
              <div className="flex flex-col gap-2.5 text-left min-w-0">
                <h3 className="text-sm md:text-base font-extrabold text-white leading-snug break-all">
                  {video.title}
                </h3>

                {/* Mobile Subtitle line */}
                <div className="flex md:hidden items-center gap-2 text-[10px] text-brand-muted font-bold mt-0.5 flex-wrap">
                  <span>{formatSize(video.size) || '720P'}</span>
                  <span>•</span>
                  <span className="text-[#fbbf24]">{getQualityBadge(video.size)}</span>
                  {user && (user.role === 'premium' || user.role === 'admin') && speedUpState.handleSpeedUp && (
                    <>
                      <span>•</span>
                      <button
                        onClick={speedUpState.handleSpeedUp}
                        disabled={speedUpState.isSpeedingUp}
                        className="text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 text-[10px] font-black bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full cursor-pointer select-none"
                        title="Switch server/cookie to speed up video streaming"
                      >
                        {speedUpState.isSpeedingUp ? (
                          <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
                        ) : (
                          <span className="flex items-center gap-0.5">⚡ Speed Up</span>
                        )}
                      </button>
                    </>
                  )}
                </div>

                {/* Mobile-optimized Youtube/Reels style Action Bar */}
                <div className="grid md:hidden grid-cols-4 gap-2 bg-[#1e293b]/40 backdrop-blur-md border border-[#06b6d4]/25 rounded-2xl p-3 my-2.5 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
                  {/* Share */}
                  <button 
                    onClick={handleShareActive}
                    className="flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#94a3b8] transition-colors">
                      {isSharing ? <Loader2 className="w-4.5 h-4.5 text-white animate-spin" /> : (copied ? <CheckCircle2 className="w-4.5 h-4.5 text-white" /> : <Share2 className="w-4.5 h-4.5 text-white" />)}
                    </div>
                    <span className="text-[10px] text-[#94a3b8] font-black">{isSharing ? 'Sharing...' : (copied ? 'Copied!' : 'Share')}</span>
                  </button>

                  {/* Bookmark */}
                  <button 
                    onClick={handleToggleFavoriteActive}
                    className="flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      isFavorited ? 'bg-[#2563eb]/20 text-[#2563eb] border border-[#2563eb]/30' : 'bg-white/5 text-[#94a3b8]'
                    }`}>
                      <Bookmark className={`w-4.5 h-4.5 ${isFavorited ? 'fill-[#2563eb]' : ''}`} />
                    </div>
                    <span className="text-[10px] text-[#94a3b8] font-black">Bookmark</span>
                  </button>

                  {/* Download */}
                  <button 
                    onClick={handleDownloadActive}
                    disabled={downloadingActive}
                    className="flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer disabled:opacity-50"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#94a3b8] transition-colors">
                      {downloadingActive ? (
                        <Loader2 className="w-4.5 h-4.5 animate-spin text-white" />
                      ) : (
                        <Download className="w-4.5 h-4.5 text-white" />
                      )}
                    </div>
                    <span className="text-[10px] text-[#94a3b8] font-black">Download</span>
                  </button>

                  {/* Report */}
                  <button 
                    onClick={() => setShowReportModal(true)}
                    className="flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#94a3b8] transition-colors">
                      <Flag className="w-4.5 h-4.5 text-white" />
                    </div>
                    <span className="text-[10px] text-[#94a3b8] font-black">Report</span>
                  </button>
                </div>

                {/* Mobile Admin Moderator controls block */}
                {isAdmin && (
                  <div className="flex md:hidden gap-2.5 border-b border-white/5 pb-3.5 mb-1.5">
                    <button
                      onClick={() => {
                        setEditTitle(video.title);
                        setEditThumbnailFile(null);
                        setEditThumbnailPreview(video.thumbnail);
                        setShowEditModal(true);
                      }}
                      className="flex-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Video</span>
                    </button>

                    <button
                      onClick={handleDeleteVideoActive}
                      className="flex-1 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Video</span>
                    </button>
                  </div>
                )}

                {/* Original Desktop/Tablet Actions Row */}
                <div className="hidden md:flex flex-wrap items-center gap-3 mt-1">
                  {/* File Size Badge */}
                  <span className="bg-[#272930] text-[#94a3b8] text-[10px] md:text-xs font-black px-4 py-2.5 rounded-full leading-none">
                    {formatSize(video.size) || '720P'}
                  </span>

                  {/* Speed Up Button for Premium / Admin */}
                  {user && (user.role === 'premium' || user.role === 'admin') && speedUpState.handleSpeedUp && (
                    <button
                      onClick={speedUpState.handleSpeedUp}
                      disabled={speedUpState.isSpeedingUp}
                      className="bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-400 text-[10px] md:text-xs font-black px-4 py-2.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer select-none disabled:opacity-50"
                      title="Switch server/cookie to speed up video streaming"
                    >
                      {speedUpState.isSpeedingUp ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                      ) : (
                        <span className="flex items-center gap-1">⚡ Speed Up</span>
                      )}
                    </button>
                  )}

                  {/* Share Button */}
                  <button
                    onClick={handleShareActive}
                    className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[10px] md:text-xs font-black px-4.5 py-2.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                  >
                    {isSharing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />)}
                    <span>{isSharing ? 'Sharing...' : (copied ? 'Copied!' : 'Share')}</span>
                  </button>

                  {/* Bookmark Button */}
                  <button
                    onClick={handleToggleFavoriteActive}
                    className={`text-[10px] md:text-xs font-black px-4.5 py-2.5 rounded-full flex items-center gap-1.5 border transition-all cursor-pointer select-none ${
                      isFavorited
                        ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                        : 'bg-transparent border-[#059669]/30 text-[#059669] hover:bg-[#059669]/5'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isFavorited ? 'fill-brand-primary' : ''}`} />
                    <span>Bookmark</span>
                  </button>

                  {/* Download Button */}
                  <button
                    onClick={handleDownloadActive}
                    disabled={downloadingActive}
                    className="bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-[10px] md:text-xs font-black px-4.5 py-2.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer select-none disabled:opacity-50"
                  >
                    {downloadingActive ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{downloadingActive ? 'Loading...' : 'Download'}</span>
                  </button>

                  {/* Report Button */}
                  <button
                    onClick={() => setShowReportModal(true)}
                    className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-500 text-[10px] md:text-xs font-black px-4.5 py-2.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>

                  {/* Admin Edit & Delete Options */}
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => {
                          setEditTitle(video.title);
                          setEditThumbnailFile(null);
                          setEditThumbnailPreview(video.thumbnail);
                          setShowEditModal(true);
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-black text-[10px] md:text-xs font-black px-4.5 py-2.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit Video</span>
                      </button>

                      <button
                        onClick={handleDeleteVideoActive}
                        className="bg-red-600 hover:bg-red-700 text-white text-[10px] md:text-xs font-black px-4.5 py-2.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Video</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* Daily Video Watch Limit Progress (Only shown to registered free users) */}
      {user && user.role === 'user' && (() => {
        const { watched, remaining, totalLimit } = getFreeUserStats(user, settings);
        const percent = Math.min(100, Math.round((watched / totalLimit) * 100));

        return (
          <div className="border border-white/10 bg-white/[0.02] backdrop-blur-md rounded-2xl p-5 flex flex-col gap-4 animate-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-primary/10 border border-brand-primary/30 rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/5">
                  <Play className="text-brand-primary fill-brand-primary/20 w-5 h-5 animate-pulse" />
                </div>
                <div className="flex flex-col text-left">
                  <h4 className="text-sm font-extrabold text-white">Daily Watch Limit</h4>
                  <p className="text-xs text-brand-muted font-bold mt-0.5">
                    You have watched {watched} of {totalLimit} free videos today
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <div className="bg-brand-primary/10 border border-brand-primary/20 text-brand-primary font-black text-xs px-3.5 py-1.5 rounded-lg select-none">
                  {remaining} Remaining
                </div>
                <button
                  onClick={() => navigate('/coins')}
                  className="bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-400 text-xs font-black py-1.5 px-3.5 rounded-lg transition-all cursor-pointer select-none active:scale-95 whitespace-nowrap"
                >
                  Get More Plays
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full">
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-brand-primary to-purple-600 transition-all duration-500 rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="flex justify-between items-center mt-1.5">
                <span className="text-[10px] text-brand-muted font-bold">{percent}% Used</span>
                <span className="text-[10px] text-brand-muted font-bold">{watched}/{totalLimit} Videos</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Account Protected Log Lists */}
      {(!user || isGuest) ? (
        <div className="glass-panel border border-white/5 rounded-3xl p-6 text-center max-w-xl mx-auto shadow-[0_12px_40px_rgba(0,0,0,0.4)] mt-4">
          <Bookmark className="w-10 h-10 text-[#94a3b8]/30 mx-auto animate-pulse" />
          <h4 className="text-sm font-black text-white mt-4">Save Your Video Log</h4>
          <p className="text-xs text-brand-muted mt-2 font-semibold leading-relaxed">
            Watch history and bookmarks are reserved for logged-in accounts. Create a free account or sign in to start tracking your plays.
          </p>
          <button 
            onClick={() => navigate('/login')} 
            className="btn-primary py-2.5 px-6 rounded-xl text-xs font-extrabold mt-4.5 mx-auto cursor-pointer"
          >
            Login or Sign Up
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-8 mt-2">
          
          {/* Recent Bookmarks (Favorites) — Futuristic UI */}
          <div className="flex flex-col gap-4 animate-fade-up">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-1 h-5 rounded-full bg-gradient-to-b from-[#06b6d4] to-[#2563eb] shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Recent Bookmarks</h3>
                <span className="text-[9px] font-black text-[#06b6d4] bg-[#06b6d4]/10 border border-[#06b6d4]/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{favorites.length} Saved</span>
              </div>
              <button onClick={() => navigate('/favorites')} className="flex items-center gap-1 text-[10px] font-black text-[#06b6d4] bg-[#06b6d4]/8 hover:bg-[#06b6d4]/15 border border-[#06b6d4]/20 px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer select-none">
                View All
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {loadingFavorites ? (
              <div className="flex gap-3 overflow-hidden">
                {[1,2,3].map(i => (
                  <div key={i} className="w-[152px] shrink-0 flex flex-col gap-2">
                    <div className="aspect-[3/4] rounded-2xl animate-shimmer" />
                    <div className="h-3 rounded-lg w-4/5 animate-shimmer" />
                    <div className="h-3 rounded-lg w-3/5 animate-shimmer" />
                  </div>
                ))}
              </div>
            ) : favorites.length === 0 ? (
              <div className="relative border border-dashed border-[#06b6d4]/20 bg-[#06b6d4]/3 rounded-3xl py-10 px-6 flex flex-col items-center justify-center text-center overflow-hidden select-none">
                <div className="absolute inset-0 bg-gradient-to-br from-[#06b6d4]/5 to-transparent" />
                <div className="relative w-12 h-12 rounded-2xl bg-[#06b6d4]/10 border border-[#06b6d4]/20 flex items-center justify-center">
                  <Bookmark className="w-5 h-5 text-[#06b6d4]" />
                </div>
                <h4 className="relative text-sm font-extrabold text-white mt-3.5">No bookmarks yet</h4>
                <p className="relative text-xs text-[#94a3b8] font-semibold mt-2 max-w-sm leading-relaxed">
                  Paste a link and click play to save your first video.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {favorites.slice(0, favoritesLimit).map((vid) => (
                    <div 
                      key={vid.id} 
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                      className="bg-[#10131a] border border-white/5 rounded-2xl p-3 flex flex-col justify-between hover:border-zinc-800 transition-all duration-300 group card-interactive card-shine"
                    >
                      <div 
                        onClick={() => playVideo(vid.id)}
                        className="cursor-pointer flex flex-col gap-0"
                      >
                        {/* Thumbnail Container */}
                        <div className="aspect-[3/4] rounded-xl overflow-hidden relative border border-white/5 select-none bg-[#090b0f]">
                          <LazyThumbnail
                            src={vid.thumbnail || 'https://picsum.photos/300/400'}
                            alt={vid.title}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                          
                          {/* Quality Badge (Top-Right for Bookmarks) */}
                          <div className="absolute top-2 right-2 bg-black/65 border border-white/10 text-white font-mono text-[9px] font-black px-2 py-0.5 rounded shadow select-none">
                            {getQualityBadge(vid.size)}
                          </div>

                          {/* Duration Badge (Bottom-Left) */}
                          <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white select-none">
                            {getDurationBadge(vid)}
                          </div>

                          {/* Size Badge (Bottom-Right) */}
                          {vid.size && (
                            <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white select-none">
                              {formatSize(vid.size)}
                            </div>
                          )}

                          {/* Play overlay */}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/40 transition-colors duration-300">
                            <div className="p-2.5 rounded-full bg-white/20 border border-white/30 backdrop-blur-sm text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-115">
                              <Play className="w-4 h-4 fill-white text-white translate-x-0.5" />
                            </div>
                          </div>
                        </div>

                        {/* Info */}
                        <h4 className="text-xs font-bold text-white leading-snug line-clamp-2 mt-3 mb-1 min-h-[32px] text-left group-hover:text-[#06b6d4] transition-colors">
                          {vid.title}
                        </h4>
                        <div className="text-[10px] text-slate-400 font-semibold mb-3 text-left">
                          {formatDateWithTime(vid.savedAt || vid.createdAt)}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 mt-auto">
                        <button
                          onClick={(e) => handleDownloadHistoryVideo(e, vid)}
                          className="bg-[#10b981] hover:bg-emerald-600 text-white text-[11px] font-extrabold py-2 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer select-none btn-tactile"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                        <button
                          onClick={(e) => handleRemoveFavorite(e, vid.id)}
                          className="bg-[#f43f5e] hover:bg-rose-600 text-white text-[11px] font-extrabold py-2 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer select-none btn-tactile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Load More Bookmarks Button */}
                {favorites.length > favoritesLimit && (
                  <button
                    onClick={() => setFavoritesLimit(prev => prev + (window.innerWidth < 768 ? 2 : 4))}
                    className="border border-white/10 hover:border-white/20 bg-[#16181d] px-6 py-2.5 rounded-full text-xs text-[#94a3b8] hover:text-white font-semibold transition-colors flex items-center justify-center gap-1.5 mx-auto mt-6 shadow-md cursor-pointer select-none active:scale-95 btn-tactile"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Load More Bookmarks</span>
                  </button>
                )}
              </div>
            )}
          </div>
 
          {/* Recent History — Futuristic UI */}
          <div className="flex flex-col gap-4 animate-fade-up">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-1 h-5 rounded-full bg-gradient-to-b from-[#a855f7] to-[#ec4899] shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Recent History</h3>
                <span className="text-[9px] font-black text-[#a855f7] bg-[#a855f7]/10 border border-[#a855f7]/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{history.length} Played</span>
              </div>
              <button onClick={() => navigate('/history')} className="flex items-center gap-1 text-[10px] font-black text-[#a855f7] bg-[#a855f7]/8 hover:bg-[#a855f7]/15 border border-[#a855f7]/20 px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer select-none">
                View All
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {loadingHistory ? (
              <div className="flex gap-3 overflow-hidden">
                {[1,2,3].map(i => (
                  <div key={i} className="w-[152px] shrink-0 flex flex-col gap-2">
                    <div className="aspect-[3/4] rounded-2xl animate-shimmer" />
                    <div className="h-3 rounded-lg w-4/5 animate-shimmer" />
                    <div className="h-2 rounded-lg w-full animate-shimmer" />
                  </div>
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="relative border border-dashed border-[#a855f7]/20 bg-[#a855f7]/3 rounded-3xl py-10 px-6 flex flex-col items-center justify-center text-center overflow-hidden select-none">
                <div className="absolute inset-0 bg-gradient-to-br from-[#a855f7]/5 to-transparent" />
                <div className="relative w-12 h-12 rounded-2xl bg-[#a855f7]/10 border border-[#a855f7]/20 flex items-center justify-center">
                  <History className="w-5 h-5 text-[#a855f7]" />
                </div>
                <h4 className="relative text-sm font-extrabold text-white mt-3.5">No history yet</h4>
                <p className="relative text-xs text-[#94a3b8] font-semibold mt-2 max-w-sm leading-relaxed">
                  Stream some shared links to start recording your watch history.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {history.slice(0, historyLimit).map((item) => (
                    <div 
                      key={item.id || item.videoId} 
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                      className="bg-[#10131a] border border-white/5 rounded-2xl p-3 flex flex-col justify-between hover:border-zinc-800 transition-all duration-300 group card-interactive card-shine"
                    >
                      <div 
                        onClick={() => playVideo(item.videoId || item.id)}
                        className="cursor-pointer flex flex-col gap-0"
                      >
                        {/* Thumbnail Container */}
                        <div className="aspect-[3/4] rounded-xl overflow-hidden relative border border-white/5 select-none bg-[#090b0f]">
                          <LazyThumbnail
                            src={item.thumbnail || 'https://picsum.photos/300/400'}
                            alt={item.title}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                          
                          {/* Quality Badge (Top-Left for History) */}
                          <div className="absolute top-2 left-2 bg-[#2563eb] text-white font-mono text-[9px] font-black px-2 py-0.5 rounded shadow select-none">
                            {getQualityBadge(item.size)}
                          </div>

                          {/* Duration Badge (Bottom-Left) */}
                          <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white select-none">
                            {getDurationBadge(item)}
                          </div>

                          {/* Size Badge (Bottom-Right) */}
                          {item.size && (
                            <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white select-none">
                              {formatSize(item.size)}
                            </div>
                          )}

                          {/* Play overlay */}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/40 transition-colors duration-300">
                            <div className="p-2.5 rounded-full bg-white/20 border border-white/30 backdrop-blur-sm text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-115">
                              <Play className="w-4 h-4 fill-white text-white translate-x-0.5" />
                            </div>
                          </div>
                        </div>

                        {/* Info */}
                        <h4 className="text-xs font-bold text-white leading-snug line-clamp-2 mt-3 mb-1 min-h-[32px] text-left group-hover:text-[#a855f7] transition-colors">
                          {item.title}
                        </h4>
                        <div className="text-[10px] text-slate-400 font-semibold mb-3 text-left">
                          {formatDateWithTime(item.watchedAt)}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 mt-auto">
                        <button
                          onClick={(e) => handleDownloadHistoryVideo(e, item)}
                          className="bg-[#10b981] hover:bg-emerald-600 text-white text-[11px] font-extrabold py-2 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer select-none btn-tactile"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                        <button
                          onClick={(e) => handleRemoveHistoryItem(e, item.id || item.videoId)}
                          className="bg-[#f43f5e] hover:bg-rose-600 text-white text-[11px] font-extrabold py-2 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer select-none btn-tactile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Load More Button */}
                {history.length > historyLimit && (
                  <button
                    onClick={() => setHistoryLimit(prev => prev + (window.innerWidth < 768 ? 2 : 4))}
                    className="border border-white/10 hover:border-white/20 bg-[#16181d] px-6 py-2.5 rounded-full text-xs text-[#94a3b8] hover:text-white font-semibold transition-colors flex items-center justify-center gap-1.5 mx-auto mt-6 shadow-md cursor-pointer select-none active:scale-95 btn-tactile"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Load More History</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
 
      {/* Latest Posts */}
      <div className="flex flex-col gap-4 mt-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2 border-l-3 border-[#2563eb] pl-2.5">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">Latest Posts</h3>
          </div>
        </div>
 
        {loadingPosts ? (
          <div className="text-center py-6 text-brand-muted text-xs font-semibold">Loading latest announcements...</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-6 text-brand-muted text-xs font-semibold border border-white/5 bg-[#16181d] rounded-2xl">
            No announcements found.
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-3.5 scrollbar-none snap-x snap-mandatory">
            {posts.map((post) => {
              const seed = encodeURIComponent(post.title || post.id || 'announcement');
              const image = post.image || `https://picsum.photos/400/220?seed=${seed}`;
              const dateStr = post.createdAt ? formatDateWithTime(post.createdAt).split(' • ')[0] : '';
              return (
                <div 
                  key={post.id} 
                  onClick={() => setSelectedPost(post)}
                  className="w-[200px] sm:w-[220px] md:w-[250px] shrink-0 snap-start flex flex-col gap-2 p-2.5 bg-[#16181d] border border-white/5 rounded-2xl hover:border-zinc-700 transition-all cursor-pointer select-none"
                >
                  <div className="aspect-video rounded-xl bg-black/30 overflow-hidden relative border border-white/5">
                    <img src={image} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-[11px] font-extrabold text-white leading-snug line-clamp-2 mt-1 px-1 text-left">
                    {post.title}
                  </h4>
                  <span className="text-[9px] text-[#94a3b8] font-bold px-1 text-left">{dateStr}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Announcement Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="absolute inset-0" onClick={() => setSelectedPost(null)}></div>
          <GlassCard className="border border-white/10 bg-[#16181d] p-6 rounded-3xl max-w-lg w-full flex flex-col gap-4 relative z-10" hover={false}>
            {/* Close Button */}
            <button 
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#94a3b8] hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col gap-1 text-left">
              <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded w-fit ${
                selectedPost.type === 'alert' ? 'bg-red-500/10 text-[#ef4444] border border-red-500/20' :
                selectedPost.type === 'news' ? 'bg-emerald-500/10 text-[#10b981] border border-emerald-500/20' :
                'bg-blue-500/10 text-[#3b82f6] border border-blue-500/20'
              }`}>
                {selectedPost.type || 'Announcement'}
              </span>
              
              <h3 className="text-base font-extrabold text-white mt-2 leading-snug break-all">
                {selectedPost.title}
              </h3>
              
              <span className="text-[9px] text-[#94a3b8] font-bold mt-1">
                {selectedPost.createdAt ? formatDateWithTime(selectedPost.createdAt) : ''}
              </span>
            </div>

            <hr className="border-white/5" />

            <div className="text-xs text-[#94a3b8] font-semibold leading-relaxed text-left max-h-60 overflow-y-auto pr-1 whitespace-pre-wrap">
              {selectedPost.message}
            </div>

            {isAdmin && (
              <div className="flex gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPost(null);
                    navigate('/admin', { state: { editPost: selectedPost } });
                  }}
                  className="flex-1 px-4 py-2.5 bg-brand-primary/10 border border-brand-primary/20 hover:bg-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
                >
                  Edit Post
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePost(selectedPost.id)}
                  className="flex-1 px-4 py-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-[#ef4444] text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
                >
                  Delete Post
                </button>
              </div>
            )}

            <button 
              onClick={() => setSelectedPost(null)}
              className="btn-primary py-2.5 px-6 text-xs font-black uppercase tracking-wider mt-2 cursor-pointer w-full"
            >
              Close
            </button>
          </GlassCard>
        </div>
      )}

      {/* Report Video Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="absolute inset-0" onClick={() => setShowReportModal(false)}></div>
          <GlassCard className="border border-white/10 bg-[#16181d] p-6 rounded-3xl max-w-md w-full flex flex-col gap-4 relative z-10" hover={false}>
            <button 
              onClick={() => setShowReportModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#94a3b8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col gap-1 text-left">
              <h3 className="text-base font-extrabold text-white">Report Video</h3>
              <p className="text-xs text-brand-muted mt-1">Please select the reason for reporting this video.</p>
            </div>

            <hr className="border-white/5" />

            <form onSubmit={handleReportSubmit} className="flex flex-col gap-4 text-left">
              <div className="flex flex-col gap-2.5">
                {[
                  { value: 'spam', label: 'Spam or misleading content' },
                  { value: 'copyright', label: 'Copyright violation (DMCA)' },
                  { value: 'explicit', label: 'Sexual or explicit content' },
                  { value: 'abuse', label: 'Hate speech or abusive content' },
                  { value: 'other', label: 'Other reason' }
                ].map((item) => (
                  <label key={item.value} className="flex items-center gap-2.5 text-xs text-white/80 font-semibold cursor-pointer">
                    <input 
                      type="radio" 
                      name="reportReason" 
                      value={item.value} 
                      checked={reportReason === item.value}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="accent-brand-primary"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>

              {reportReason === 'other' && (
                <div className="flex flex-col gap-1 mt-1">
                  <label className="text-[10px] font-bold text-white uppercase tracking-wider">Provide details</label>
                  <textarea
                    required
                    rows={3}
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Enter details of why this video should be removed..."
                    className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-xs text-white"
                  />
                </div>
              )}

              <button 
                type="submit"
                disabled={reportSubmitting}
                className="btn-primary bg-red-600 hover:bg-red-700 border-red-500/20 py-2.5 px-6 text-xs font-black uppercase tracking-wider mt-2 cursor-pointer w-full flex items-center justify-center gap-2"
              >
                {reportSubmitting ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : null}
                <span>Submit Report</span>
              </button>
            </form>
          </GlassCard>
        </div>
      )}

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

      {/* Daily Play Limit Exceeded Modal */}
      {showLimitModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
          <div className="relative w-full max-w-md p-6 md:p-8 border border-white/10 bg-[#090b0f]/90 backdrop-blur-2xl rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-center flex flex-col items-center gap-5">
            {/* Close Button */}
            <button 
              onClick={() => setShowLimitModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 border border-white/5 text-[#94a3b8] hover:text-white transition-colors cursor-pointer hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Glowing Crown Icon */}
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#fbbf24] to-yellow-600 flex items-center justify-center text-black shadow-lg shadow-yellow-500/10 animate-bounce">
              <Crown className="w-8 h-8 fill-current" />
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-wider">
                Daily Limit Reached
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed px-2">
                {isGuest 
                  ? `Guest users can watch up to ${settings?.guestVideoLimit ?? 5} free videos daily. Register a free account to get ${settings?.userVideoLimit ?? 100} free videos, or unlock unlimited access with VIP Premium!` 
                  : `You have reached your daily watch limit of ${settings?.userVideoLimit ?? 100} videos. Upgrade to VIP Premium or redeem your coins for free plans!`
                }
              </p>
            </div>

            {/* Buttons Grid */}
            <div className="flex flex-col gap-3 w-full mt-2">
              <button
                onClick={() => {
                  setShowLimitModal(false);
                  navigate('/buy-premium');
                }}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#fbbf24] to-yellow-600 hover:from-[#fcd34d] hover:to-amber-500 text-black font-black text-xs uppercase tracking-wider transition-all select-none active:scale-[0.98] cursor-pointer shadow-md shadow-amber-500/10 flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>Buy Premium Plan</span>
              </button>

              {!isGuest && (
                <button
                  onClick={() => {
                    setShowLimitModal(false);
                    navigate('/coins');
                  }}
                  className="w-full py-3.5 px-6 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs uppercase tracking-wider transition-all select-none active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  <Coins className="w-4 h-4 text-[#fbbf24] fill-[#fbbf24]/20" />
                  <span>Claim with Coins ({user?.coins || 0})</span>
                </button>
              )}

              {isGuest && (
                <button
                  onClick={() => {
                    setShowLimitModal(false);
                    navigate('/register');
                  }}
                  className="w-full py-3.5 px-6 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs uppercase tracking-wider transition-all select-none active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Register Free Account</span>
                </button>
              )}

              <button
                onClick={() => setShowLimitModal(false)}
                className="w-full py-3 text-slate-500 hover:text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1 cursor-pointer"
              >
                Close &amp; Go Back
              </button>
            </div>
          </div>
        </div>
      )}

      <CoinRewardAnimation 
        show={coinAlert} 
        onClose={() => setCoinAlert(false)} 
        totalCoins={user?.coins} 
      />

    </div>
  );
};

export default Home;
