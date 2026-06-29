import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { generateAndShareVideo } from '../utils/shareUtils';
import { formatViews, formatSize } from '../utils/formatters';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { 
  ShieldAlert, Play, ArrowLeft, Loader2, 
  Bookmark, Download, Share2, Flag, Eye, Tv, Sparkles
} from 'lucide-react';
import { writePremiumLoader } from '../utils/downloadUtils';
import ReportModal from '../components/ui/ReportModal';

const Player = () => {
  const { isLoggedIn, isGuest, user } = useAuth();
  const [searchParams] = useSearchParams();
  const { id: pathId } = useParams();
  const navigate = useNavigate();
  
  const videoId = pathId || searchParams.get('id');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [video, setVideo] = useState(null);

  const [isFavorited, setIsFavorited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Recommendations State
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('For You'); // 'For You' | 'Trending' | 'Popular' | 'Recent'

  const checkFavoriteStatus = async () => {
    if (isLoggedIn && !isGuest && videoId) {
      try {
        const favCache = localStorage.getItem(`favorites_cache_${user?.uid}`);
        if (favCache) {
          const favs = JSON.parse(favCache);
          if (Array.isArray(favs)) {
            setIsFavorited(favs.some(f => (f.id || f._id) === videoId));
            return;
          }
        }
      } catch (_) {}

      try {
        const res = await api.get(`/favorites/check/${videoId}`);
        if (res.data.status === 'success') {
          setIsFavorited(res.data.isFavorited);
        }
      } catch (_) {}
    }
  };

  const fetchRecommendations = async () => {
    const CACHE_KEY = 'player_recommendations_cache';
    const CACHE_TTL = 30 * 60 * 1000; // 30 minutes cache
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.ts < CACHE_TTL && Array.isArray(parsed.data) && parsed.data.length > 0) {
          const filtered = parsed.data.filter(item => (item.id || item._id) !== videoId);
          setRecommendations(filtered);
          return;
        }
      }
    } catch (_) {}

    setRecLoading(true);
    try {
      const res = await api.get('/video/search?order=parsedAt');
      if (res.data.status === 'success') {
        const rawData = res.data.data || [];
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: rawData })); } catch (_) {}
        const filtered = rawData.filter(item => (item.id || item._id) !== videoId);
        setRecommendations(filtered);
      }
    } catch (err) {
      console.error('Failed to fetch recommendations:', err.message);
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    if (!videoId) {
      setError('Invalid video ID. Please check the link.');
      setLoading(false);
      return;
    }

    setImgLoaded(false);

    const loadVideoDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const resDetail = await api.get(`/video/details?id=${videoId}&preview=true`);
        if (resDetail.data.status === 'success') {
          setVideo(resDetail.data.data);
        } else {
          throw new Error('Video details not found.');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch video details.');
      } finally {
        setLoading(false);
      }
    };

    loadVideoDetails();
    checkFavoriteStatus();
    fetchRecommendations();
  }, [videoId, isLoggedIn, isGuest]);

  const handlePlayFullVideo = () => {
    // Navigate to homepage parser with autoPlay trigger
    navigate(`/home?id=${videoId}&autoplay=true`);
  };

  const handleToggleFavorite = async () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    try {
      if (isFavorited) {
        await api.delete('/favorites/remove', { data: { videoId } });
        setIsFavorited(false);
      } else {
        await api.post('/favorites/add', { videoId });
        setIsFavorited(true);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err.message);
    }
  };

  const handleDownload = async () => {
    // Open a blank tab immediately to satisfy browser user gesture rules and avoid popup blocking
    const newTab = window.open('about:blank', '_blank');
    if (newTab) {
      writePremiumLoader(newTab, video?.title || "");
    }

    try {
      const res = await api.post('/video/download', { videoId });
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
      alert('Could not resolve direct download link.');
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/player?id=${videoId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error('Copy to clipboard failed:', err.message);
    });
  };

  const handleReport = () => {
    setShowReportModal(true);
  };

  const handleReportSubmit = async (reason) => {
    await api.post('/video/report', {
      videoId,
      reason: reason.trim() || "No reason specified"
    });
    setTimeout(() => {
      navigate('/home');
    }, 2000);
  };

  const playVideo = (recVideo) => {
    navigate(`/home?id=${recVideo.id}&autoplay=true`);
  };

  // Helper metadata formatters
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

  const getDurationBadge = (v) => {
    if (!v) return '00:00';
    if (v.duration) return v.duration;
    const idStr = String(v.id || v._id || v.title || '0');
    const hash = idStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 240) + 15;
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };



  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = dateStr._seconds ? new Date(dateStr._seconds * 1000) : new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getProcessedRecommendations = () => {
    let list = [...recommendations];

    if (activeTab === 'Trending') {
      // Filter videos parsed within the last 7 days
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      let trendingList = list.filter(video => {
        const parsedTime = video.parsedAt?._seconds 
          ? video.parsedAt._seconds * 1000 
          : video.parsedAt?.seconds 
            ? video.parsedAt.seconds * 1000 
            : new Date(video.parsedAt).getTime();
        return parsedTime >= sevenDaysAgo;
      });

      // Fallback: If less than 4 trending videos in last 7 days, extend to 30 days
      if (trendingList.length < 4) {
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        trendingList = list.filter(video => {
          const parsedTime = video.parsedAt?._seconds 
            ? video.parsedAt._seconds * 1000 
            : video.parsedAt?.seconds 
              ? video.parsedAt.seconds * 1000 
              : new Date(video.parsedAt).getTime();
          return parsedTime >= thirtyDaysAgo;
        });
      }

      return trendingList.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (activeTab === 'Popular') {
      return list.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (activeTab === 'Recent') {
      return list.sort((a, b) => {
        const dateA = a.parsedAt?._seconds 
          ? a.parsedAt._seconds * 1000 
          : a.parsedAt?.seconds 
            ? a.parsedAt.seconds * 1000 
            : new Date(a.parsedAt).getTime();
        const dateB = b.parsedAt?._seconds 
          ? b.parsedAt._seconds * 1000 
          : b.parsedAt?.seconds 
            ? b.parsedAt.seconds * 1000 
            : new Date(b.parsedAt).getTime();
        return dateB - dateA;
      });
    } else if (activeTab === 'For You') {
      return list.sort((a, b) => {
        const scoreA = (a.viewsCount || 0) * 0.4 + (a.title?.length || 0) * 0.6;
        const scoreB = (b.viewsCount || 0) * 0.4 + (b.title?.length || 0) * 0.6;
        return scoreB - scoreA;
      });
    }
    return list;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-6 relative overflow-x-hidden md:overflow-x-visible">
      {/* Ambient glow orbs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full pointer-events-none animate-float-drift blur-3xl z-0" style={{background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)'}} />
      <div className="absolute top-1/2 -right-20 w-80 h-80 rounded-full pointer-events-none animate-orb-delay blur-3xl z-0" style={{background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)'}} />

      {/* Animated drifting cyber elements */}
      <div className="absolute top-20 left-10 w-16 h-16 rounded-full border border-cyan-500/10 pointer-events-none animate-float-shape blur-[1px] hidden md:block" />
      <div className="absolute bottom-40 right-20 w-28 h-28 rounded-full border border-purple-500/10 pointer-events-none animate-float-shape blur-[1px] hidden md:block" style={{animationDelay: '-4s'}} />

      {/* Back button */}
      <button 
        onClick={() => navigate('/home')} 
        className="flex items-center gap-2 text-sm font-semibold text-brand-muted hover:text-white transition-colors duration-250 w-fit cursor-pointer z-10"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Go Back</span>
      </button>

      {error && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-12 flex flex-col items-center text-center gap-4 z-10" hover={false}>
          <ShieldAlert className="w-12 h-12 text-brand-error animate-bounce" />
          <h2 className="text-xl font-bold text-white">Playback Error</h2>
          <p className="text-sm text-brand-muted max-w-md">{error}</p>
          <button onClick={() => navigate('/home')} className="btn-primary py-2.5 px-6 text-sm mt-4 cursor-pointer">
            Go to Dashboard
          </button>
        </GlassCard>
      )}

      {!error && (
        <div className="flex flex-col gap-8 z-10">
          
          {/* Split Screen Container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 cyber-card-glow border border-purple-500/15 p-4 sm:p-6 md:p-8 rounded-2xl md:rounded-[32px] shadow-2xl relative overflow-hidden bg-cyber-grid animate-fade-up">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-purple-500 opacity-50" />
            <div className="absolute inset-0 rounded-3xl glow-overlay-purple opacity-10 pointer-events-none"></div>

            {/* Left Column: Thumbnail Placeholder Container */}
            <div className="lg:col-span-7 flex flex-col gap-4 relative">
              {loading ? (
                /* Thumbnail Skeleton Loader - instantly loaded */
                <div className="relative rounded-2xl overflow-hidden border border-white/5 bg-black/60 aspect-video flex flex-col items-center justify-center text-center select-none animate-pulse">
                  <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                  <span className="text-[#94a3b8] text-[10px] font-bold mt-2">Loading preview thumbnail...</span>
                </div>
              ) : video ? (
                /* Resolved Thumbnail View */
                <div 
                  onClick={handlePlayFullVideo}
                  className="relative rounded-2xl overflow-hidden border border-purple-500/10 hover:border-cyan-500/40 bg-black aspect-video flex items-center justify-center cursor-pointer group shadow-inner transition-colors duration-300"
                >
                  <img 
                    src={video.thumbnail || 'https://picsum.photos/600/400'} 
                    alt={video.title} 
                    onLoad={() => setImgLoaded(true)}
                    className={`w-full h-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105 ${imgLoaded ? 'block' : 'hidden'}`}
                  />
                  {/* Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

                  {/* Big play button icon overlay */}
                  {imgLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/60 transition-all duration-300 backdrop-blur-0 group-hover:backdrop-blur-[2px]">
                      <div className="p-4.5 rounded-full bg-cyan-500/80 hover:bg-cyan-500 text-white scale-100 group-hover:scale-110 transition-all duration-500 shadow-lg shadow-cyan-500/30 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.6)]">
                        <Play className="fill-white w-6 h-6 translate-x-0.5" />
                      </div>
                    </div>
                  )}

                  {/* Loader spinner inside the container while image is downloading in background */}
                  {!imgLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
                      <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                      <span className="text-[#94a3b8] text-[10px] font-bold mt-2">Loading preview thumbnail...</span>
                    </div>
                  )}
                  
                  {/* Quality Badge Overlay */}
                  <div className="absolute top-4 left-4 cyber-badge-neon select-none">
                    {getQualityBadge(video.size)}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Right Column: Metadata & Actions Panel */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 min-w-0">
              <div className="flex flex-col gap-4 min-w-0">
                
                {/* Subtitle */}
                <span className="text-[10px] font-black text-cyan-400/85 uppercase tracking-wider select-none">
                  TERASTREAM • SYSTEM PLAYER ENGINE
                </span>

                {/* Video Title */}
                {loading ? (
                  /* Title Skeleton */
                  <div className="flex flex-col gap-2 animate-pulse mt-1">
                    <div className="h-5 bg-white/10 rounded-full w-full"></div>
                    <div className="h-5 bg-white/10 rounded-full w-3/4"></div>
                  </div>
                ) : (
                  <h1 className="text-lg md:text-xl font-black text-white leading-snug break-all hover:text-cyan-400 transition-colors duration-300">
                    {video?.title || 'Video details loaded'}
                  </h1>
                )}

                {/* 2x2 Grid of details boxes */}
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 bg-slate-950/40 border border-white/5 hover:border-cyan-500/25 hover:bg-cyan-500/[0.02] rounded-2xl text-center min-h-[64px] sm:min-h-[76px] transition-all duration-300 group cursor-default">
                    <Download className="w-3.5 h-3.5 text-cyan-400 mb-0.5 sm:mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[7.5px] sm:text-[8px] font-black text-[#94a3b8] uppercase tracking-wider">File Size</span>
                    {loading ? (
                      <div className="h-3.5 bg-white/10 rounded w-10 mt-1 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-[11px] sm:text-xs mt-0.5">{formatSize(video?.size) || '1.16 MB'}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 bg-slate-950/40 border border-white/5 hover:border-purple-500/25 hover:bg-purple-500/[0.02] rounded-2xl text-center min-h-[64px] sm:min-h-[76px] transition-all duration-300 group cursor-default">
                    <Tv className="w-3.5 h-3.5 text-purple-400 mb-0.5 sm:mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[7.5px] sm:text-[8px] font-black text-[#94a3b8] uppercase tracking-wider">Duration</span>
                    {loading ? (
                      <div className="h-3.5 bg-white/10 rounded w-10 mt-1 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-[11px] sm:text-xs mt-0.5">{getDurationBadge(video)}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 bg-slate-950/40 border border-white/5 hover:border-emerald-500/25 hover:bg-emerald-500/[0.02] rounded-2xl text-center min-h-[64px] sm:min-h-[76px] transition-all duration-300 group cursor-default">
                    <Eye className="w-3.5 h-3.5 text-emerald-400 mb-0.5 sm:mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[7.5px] sm:text-[8px] font-black text-[#94a3b8] uppercase tracking-wider">Views</span>
                    {loading ? (
                      <div className="h-3.5 bg-white/10 rounded w-10 mt-1 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-[11px] sm:text-xs mt-0.5">{formatViews(video?.viewsCount, video?.id)}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 bg-slate-950/40 border border-white/5 hover:border-[#fbbf24]/25 hover:bg-[#fbbf24]/[0.02] rounded-2xl text-center min-h-[64px] sm:min-h-[76px] transition-all duration-300 group cursor-default">
                    <Sparkles className="w-3.5 h-3.5 text-[#fbbf24] mb-0.5 sm:mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[7.5px] sm:text-[8px] font-black text-[#94a3b8] uppercase tracking-wider">Parsed On</span>
                    {loading ? (
                      <div className="h-3.5 bg-white/10 rounded w-14 mt-1 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-[11px] sm:text-xs mt-0.5">{formatDate(video?.parsedAt)}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2.5 mt-2">
                {/* PLAY FULL VIDEO button */}
                <button
                  onClick={handlePlayFullVideo}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-white py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/10 hover:shadow-[0_0_25px_rgba(6,182,212,0.35)] flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 active:scale-95 disabled:opacity-50"
                >
                  <Play className="fill-white w-4 h-4 translate-x-0.5" />
                  <span>Play Full Video</span>
                </button>

                {/* Compact Premium Action Bar */}
                <div className="flex items-center justify-between gap-1 sm:gap-2 bg-slate-950/40 border border-white/5 rounded-2xl p-2.5 mt-1 relative z-10 shadow-inner">
                  {/* Bookmark */}
                  <button
                    onClick={handleToggleFavorite}
                    disabled={loading}
                    className="flex flex-col items-center justify-center gap-1.5 flex-1 py-1 px-0.5 rounded-xl hover:bg-white/5 transition-all duration-200 cursor-pointer select-none active:scale-90 text-center min-w-0"
                  >
                    <Bookmark className={`w-4.5 h-4.5 transition-transform duration-300 active:scale-110 ${isFavorited ? 'fill-cyan-400 text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : 'text-[#94a3b8]'}`} />
                    <span className={`text-[10px] font-bold tracking-wide ${isFavorited ? 'text-cyan-400' : 'text-zinc-400'}`}>Bookmark</span>
                  </button>

                  <div className="w-[1px] h-6 bg-white/5 shrink-0" />

                  {/* Download */}
                  <button
                    onClick={handleDownload}
                    disabled={loading}
                    className="flex flex-col items-center justify-center gap-1.5 flex-1 py-1 px-0.5 rounded-xl hover:bg-white/5 transition-all duration-200 cursor-pointer select-none active:scale-90 text-center min-w-0"
                  >
                    <Download className="w-4.5 h-4.5 text-emerald-400" />
                    <span className="text-[10px] font-bold text-zinc-400 tracking-wide">Download</span>
                  </button>

                  <div className="w-[1px] h-6 bg-white/5 shrink-0" />

                  {/* Share */}
                  <button
                    onClick={handleShare}
                    disabled={loading}
                    className="flex flex-col items-center justify-center gap-1.5 flex-1 py-1 px-0.5 rounded-xl hover:bg-white/5 transition-all duration-200 cursor-pointer select-none active:scale-90 text-center min-w-0"
                  >
                    <Share2 className="w-4.5 h-4.5 text-blue-400" />
                    <span className="text-[10px] font-bold text-zinc-400 tracking-wide truncate max-w-full">{copied ? 'Copied!' : 'Share'}</span>
                  </button>

                  <div className="w-[1px] h-6 bg-white/5 shrink-0" />

                  {/* Report */}
                  <button
                    onClick={handleReport}
                    disabled={loading}
                    className="flex flex-col items-center justify-center gap-1.5 flex-1 py-1 px-0.5 rounded-xl hover:bg-white/5 transition-all duration-200 cursor-pointer select-none active:scale-90 text-center min-w-0"
                  >
                    <Flag className="w-4.5 h-4.5 text-red-400" />
                    <span className="text-[10px] font-bold text-zinc-400 tracking-wide">Report</span>
                  </button>
                </div>
              </div>
            </div>
          </div>


          {/* Recommended Videos Panel */}
          <div className="flex flex-col gap-6 mt-4">
            
            {/* Tabs Capsule Bar */}
            <div className="flex items-center gap-2 bg-black/30 border border-white/5 rounded-full p-1 shadow-inner w-full sm:w-fit overflow-x-auto whitespace-nowrap flex-nowrap scrollbar-none">
              {['For You', 'Trending', 'Popular', 'Recent'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all duration-200 cursor-pointer shrink-0 ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white shadow-md shadow-[#06b6d4]/20'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{tab}</span>
                </button>
              ))}
            </div>

            {/* Section Header with Orange Line */}
            <div className="flex items-center gap-2 border-l-3 border-[#06b6d4] pl-2.5">
              <h2 className="text-base font-black text-white uppercase tracking-wider">
                Recommended For You
              </h2>
            </div>

            {/* Grid of recommended videos */}
            {recLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                <span className="text-[#94a3b8] text-xs font-bold">Loading recommendations...</span>
              </div>
            ) : getProcessedRecommendations().length === 0 ? (
              <div className="text-center py-10 bg-[#16181d] border border-white/5 rounded-3xl text-[#94a3b8] text-xs font-bold">
                No recommendations found.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5.5">
                {getProcessedRecommendations().slice(0, 8).map((recVideo, index) => (
                  <GlassCard
                    key={recVideo.id}
                    onClick={() => playVideo(recVideo)}
                    className="scale-card-hover animate-fade-up flex flex-col gap-2.5 border border-purple-500/10 hover:border-cyan-500/35 bg-[#10131a]/60 p-2 md:p-3 cursor-pointer group hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] rounded-3xl"
                    hover={false}
                    style={{
                      animationDelay: `${index * 60}ms`,
                      animationFillMode: 'both'
                    }}
                  >
                    {/* Portrait Aspect Thumbnail */}
                    <div className="aspect-[3/4] rounded-2xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-[#2563eb]/20 select-none">
                      <img
                        src={recVideo.thumbnail || 'https://picsum.photos/300/400'}
                        alt={recVideo.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      
                      {/* Badge overlays */}
                      {/* Top-Left Quality */}
                      <div className="absolute top-2.5 left-2.5 bg-[#06b6d4] px-1.5 py-0.5 rounded text-[8px] font-black text-white leading-none shadow-[0_2px_8px_rgba(6,182,212,0.4)] select-none">
                        {getQualityBadge(recVideo.size)}
                      </div>

                      {/* Bottom-Right Duration */}
                      <div className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-md px-1.5 py-0.5 rounded text-[8px] font-mono font-bold text-slate-300 shadow select-none">
                        {getDurationBadge(recVideo)}
                      </div>

                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300 backdrop-blur-[1px]">
                        <div className="p-3.5 rounded-full bg-gradient-to-tr from-[#06b6d4] to-[#3b82f6] text-white scale-90 group-hover:scale-100 transition-all duration-300 shadow-lg shadow-[#06b6d4]/30">
                          <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                        </div>
                      </div>
                    </div>

                    {/* Title and Metadata below thumbnail */}
                    <div className="flex flex-col gap-1 px-1 min-w-0 mt-1">
                      <h4 className="text-[11.5px] font-black text-white line-clamp-2 leading-snug group-hover:text-cyan-400 transition-colors text-left font-sans">
                        👑 {recVideo.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[9.5px] text-zinc-400 font-extrabold mt-0.5 text-left select-none leading-none">
                        <span>{formatViews(recVideo.viewsCount, recVideo.id)} views</span>
                        <span>•</span>
                        <span>{formatSize(recVideo.size) || 'N/A'}</span>
                        {recVideo.parsedAt && (
                          <>
                            <span>•</span>
                            <span>{formatDate(recVideo.parsedAt)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
      
      <ReportModal 
        isOpen={showReportModal} 
        onClose={() => setShowReportModal(false)} 
        onSubmit={handleReportSubmit} 
        videoTitle={video?.title} 
      />
    </div>
  );
};

export default Player;
