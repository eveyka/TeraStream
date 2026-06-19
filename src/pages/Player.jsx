import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { 
  ShieldAlert, Play, ArrowLeft, Loader2, 
  Bookmark, Download, Share2, Flag, Eye
} from 'lucide-react';

const Player = () => {
  const { isLoggedIn, isGuest } = useAuth();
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

  // Recommendations State
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('For You'); // 'For You' | 'Trending' | 'Popular' | 'Recent'

  const checkFavoriteStatus = async () => {
    if (isLoggedIn && !isGuest && videoId) {
      try {
        const res = await api.get(`/favorites/check/${videoId}`);
        if (res.data.status === 'success') {
          setIsFavorited(res.data.isFavorited);
        }
      } catch (_) {}
    }
  };

  const fetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await api.get('/video/search?order=parsedAt');
      if (res.data.status === 'success') {
        const filtered = res.data.data.filter(item => item.id !== videoId);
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

  const handleReport = async () => {
    const reason = window.prompt("Why are you reporting this video? (e.g. Spam, Copyright, Explicit)");
    if (reason === null) return; // cancelled
    
    try {
      const res = await api.post('/video/report', {
        videoId,
        reason: reason.trim() || "No reason specified"
      });
      if (res.data.status === 'success') {
        alert('Thank you! This video has been reported and hidden from public view.');
        navigate('/home');
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to submit report.');
    }
  };

  const playVideo = (recVideo) => {
    navigate(`/home?id=${recVideo.id}&autoplay=true`);
  };

  // Helper metadata formatters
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

  const getDurationBadge = (v) => {
    if (!v) return '00:00';
    if (v.duration) return v.duration;
    const hash = v.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 240) + 15;
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const formatViews = (views) => {
    const count = (views || 0) * 1000;
    if (count >= 1000000) {
      const val = count / 1000000;
      return val % 1 === 0 ? `${val.toFixed(0)}M` : `${val.toFixed(1)}M`;
    }
    if (count >= 1000) {
      const val = count / 1000;
      return val % 1 === 0 ? `${val.toFixed(0)}k` : `${val.toFixed(1)}k`;
    }
    return String(count);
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
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full glow-overlay-purple filter blur-3xl opacity-10"></div>

      {/* Back button */}
      <button 
        onClick={() => navigate('/home')} 
        className="flex items-center gap-2 text-sm font-semibold text-brand-muted hover:text-white transition-colors duration-200 w-fit cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Go Back</span>
      </button>

      {error && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-12 flex flex-col items-center text-center gap-4" hover={false}>
          <ShieldAlert className="w-12 h-12 text-brand-error animate-bounce" />
          <h2 className="text-xl font-bold text-white">Playback Error</h2>
          <p className="text-sm text-brand-muted max-w-md">{error}</p>
          <button onClick={() => navigate('/home')} className="btn-primary py-2.5 px-6 text-sm mt-4 cursor-pointer">
            Go to Dashboard
          </button>
        </GlassCard>
      )}

      {!error && (
        <div className="flex flex-col gap-8">
          
          {/* Split Screen Container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 glass-panel border border-white/5 p-4 md:p-6 rounded-3xl shadow-2xl relative">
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
                  className="relative rounded-2xl overflow-hidden border border-white/5 hover:border-[#06b6d4]/40 bg-black aspect-video flex items-center justify-center cursor-pointer group shadow-inner transition-colors duration-300"
                >
                  <img 
                    src={video.thumbnail || 'https://picsum.photos/600/400'} 
                    alt={video.title} 
                    onLoad={() => setImgLoaded(true)}
                    className={`w-full h-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-102 ${imgLoaded ? 'block' : 'hidden'}`}
                  />

                  {/* Big play button icon overlay */}
                  {imgLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/50 transition-colors">
                      <div className="p-5 rounded-full bg-[#2563eb] text-white scale-100 group-hover:scale-105 transition-all duration-300 shadow-xl shadow-blue-500/30">
                        <Play className="fill-white w-8 h-8 translate-x-0.5" />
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
                  <div className="absolute top-4 left-4 bg-[#2563eb] px-2.5 py-1 rounded text-[10px] font-black text-white leading-none shadow select-none uppercase">
                    {getQualityBadge(video.size)}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Right Column: Metadata & Actions Panel */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 min-w-0">
              <div className="flex flex-col gap-4.5 min-w-0">
                
                {/* Subtitle */}
                <span className="text-[10px] font-black text-[#94a3b8] uppercase tracking-wider">
                  TERAVIRALHUB • VIDEO DETAILS
                </span>

                {/* Video Title */}
                {loading ? (
                  /* Title Skeleton */
                  <div className="flex flex-col gap-2 animate-pulse mt-1">
                    <div className="h-5 bg-white/10 rounded-full w-full"></div>
                    <div className="h-5 bg-white/10 rounded-full w-3/4"></div>
                  </div>
                ) : (
                  <h1 className="text-lg md:text-xl font-black text-white leading-snug break-all">
                    {video?.title || 'Video details loaded'}
                  </h1>
                )}

                {/* 2x2 Grid of details boxes */}
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  <div className="flex flex-col items-center justify-center p-3.5 bg-black/40 border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">File Size</span>
                    {loading ? (
                      <div className="h-4 bg-white/10 rounded w-12 mt-2 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-sm mt-1">{video?.size || '1.16 MB'}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center p-3.5 bg-black/40 border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">Duration</span>
                    {loading ? (
                      <div className="h-4 bg-white/10 rounded w-12 mt-2 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-sm mt-1">{getDurationBadge(video)}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center p-3.5 bg-black/40 border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">Views</span>
                    {loading ? (
                      <div className="h-4 bg-white/10 rounded w-12 mt-2 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-sm mt-1">{formatViews(video?.viewsCount)}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center p-3.5 bg-black/40 border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">Upload Date</span>
                    {loading ? (
                      <div className="h-4 bg-white/10 rounded w-18 mt-2 animate-pulse"></div>
                    ) : (
                      <span className="text-white font-extrabold text-sm mt-1">{formatDate(video?.parsedAt)}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 mt-2">
                {/* PLAY FULL VIDEO button */}
                <button
                  onClick={handlePlayFullVideo}
                  disabled={loading}
                  className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 disabled:opacity-50"
                >
                  <Play className="fill-white w-4 h-4 translate-x-0.5" />
                  <span>Play Full Video</span>
                </button>

                {/* Bookmark & Download row */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleToggleFavorite}
                    disabled={loading}
                    className={`py-3 px-4 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
                      isFavorited
                        ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                        : 'bg-[#0d0f12] border-zinc-800 text-[#94a3b8] hover:text-white hover:border-zinc-700'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isFavorited ? 'fill-brand-primary' : ''}`} />
                    <span>Bookmark</span>
                  </button>

                  <button
                    onClick={handleDownload}
                    disabled={loading}
                    className="py-3 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white border border-[#059669]/20 text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>

                {/* Share & Report row */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleShare}
                    disabled={loading}
                    className="py-3 px-4 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white border border-[#2563eb]/20 text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Share'}</span>
                  </button>

                  <button
                    onClick={handleReport}
                    disabled={loading}
                    className="py-3 px-4 rounded-xl bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/20 text-[#ef4444] text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recommended Videos Panel */}
          <div className="flex flex-col gap-6 mt-4">
            
            {/* Tabs Capsule Bar */}
            <div className="flex items-center gap-2 bg-black/30 border border-white/5 rounded-full p-1 shadow-inner w-fit">
              {['For You', 'Trending', 'Popular', 'Recent'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all duration-200 cursor-pointer ${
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
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5.5">
                {getProcessedRecommendations().slice(0, 8).map((recVideo) => (
                  <GlassCard
                    key={recVideo.id}
                    onClick={() => playVideo(recVideo)}
                    className="flex flex-col gap-2.5 border border-white/5 bg-[#10131a]/60 p-2 md:p-3 cursor-pointer group hover:border-[#06b6d4]/35 transition-all duration-300 rounded-3xl card-glow-hover"
                    hover={false}
                  >
                    {/* Portrait Aspect Thumbnail */}
                    <div className="aspect-[3/4] rounded-2xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-[#2563eb]/20">
                      <img
                        src={recVideo.thumbnail || 'https://picsum.photos/300/400'}
                        alt={recVideo.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                      />
                      
                      {/* Badge overlays */}
                      <div className="absolute top-2.5 left-2.5 bg-[#06b6d4] px-1.5 py-0.5 rounded text-[8px] font-black text-white leading-none shadow-[0_2px_8px_rgba(6,182,212,0.4)] select-none">
                        {getQualityBadge(recVideo.size)}
                      </div>
                      
                      <div className="absolute top-2.5 right-2.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white flex items-center gap-1 shadow select-none">
                        <Eye className="w-2.5 h-2.5 text-white" />
                        <span>{formatViews(recVideo.viewsCount)}</span>
                      </div>

                      <div className="absolute bottom-2.5 left-2.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white shadow select-none">
                        {getDurationBadge(recVideo)}
                      </div>

                      {recVideo.size && (
                        <div className="absolute bottom-2.5 right-2.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white shadow select-none">
                          {recVideo.size}
                        </div>
                      )}

                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                        <div className="p-3.5 rounded-full bg-gradient-to-tr from-[#06b6d4] to-[#3b82f6] text-white scale-90 group-hover:scale-100 transition-all duration-250 shadow-lg shadow-[#06b6d4]/30">
                          <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <div className="flex flex-col gap-1 px-1 min-w-0">
                      <h4 className="text-[11px] font-extrabold text-white line-clamp-2 leading-snug group-hover:text-[#2563eb] transition-colors">
                        👑 {recVideo.title}
                      </h4>
                      {recVideo.parsedAt && (
                        <span className="text-[9px] text-[#94a3b8] font-bold">
                          {formatDate(recVideo.parsedAt)}
                        </span>
                      )}
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default Player;
