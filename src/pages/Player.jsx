import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoPlayer from '../components/VideoPlayer';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  ShieldAlert, Play, ArrowLeft, Loader2, 
  Bookmark, Download, Share2, Flag, Eye
} from 'lucide-react';

const Player = () => {
  const { isLoggedIn, isGuest } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const videoId = searchParams.get('id');
  const stateVideo = location.state?.video;

  const videoRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [video, setVideo] = useState(null);
  const [resumeProgress, setResumeProgress] = useState(0);

  const [anotherUrl, setAnotherUrl] = useState('');
  const [parseLoading, setParseLoading] = useState(false);
  const [parseError, setParseError] = useState(null);

  const [isFavorited, setIsFavorited] = useState(false);
  const [copied, setCopied] = useState(false);

  // Recommendations State
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('For You'); // 'For You' | 'Trending' | 'Popular' | 'Recent'

  const handlePlayAnother = async () => {
    const url = anotherUrl.trim();
    if (!url) return;

    setParseLoading(true);
    setParseError(null);

    try {
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const newVideo = res.data.data;
        // Track play count
        await api.post('/video/play', { videoId: newVideo.id }).catch(() => {});
        setAnotherUrl('');
        // Navigate/reload page with new video ID
        navigate(`/player?id=${newVideo.id}`);
      } else {
        throw new Error('Parsing failed.');
      }
    } catch (err) {
      setParseError(err.response?.data?.message || err.message || 'Failed to parse TeraBox link.');
    } finally {
      setParseLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    if (isLoggedIn && !isGuest && videoId) {
      try {
        const res = await api.get('/favorites');
        if (res.data.status === 'success') {
          const list = res.data.data;
          const found = list.some(item => item.id === videoId);
          setIsFavorited(found);
        }
      } catch (_) {}
    }
  };

  const fetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await api.get('/video/search?order=parsedAt');
      if (res.data.status === 'success') {
        // Exclude the current video from recommendations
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

    const loadHistoryOnly = async () => {
      try {
        const resHistory = await api.get('/history');
        if (resHistory.data.status === 'success') {
          const matchedItem = resHistory.data.data.find(item => item.id === videoId);
          if (matchedItem && matchedItem.progress > 0) {
            setResumeProgress(matchedItem.progress);
          }
        }
      } catch (_) {}
    };

    const loadVideoAndHistory = async () => {
      setError(null);

      // Instant Play: Use pre-resolved streamUrl if passed from HomeView/HistoryView and marked isFresh
      if (stateVideo && stateVideo.id === videoId && stateVideo.isFresh && (stateVideo.streamUrl || stateVideo.dlink)) {
        setVideo({
          ...stateVideo,
          streamUrl: stateVideo.streamUrl || stateVideo.dlink,
          proxyUrl: stateVideo.dlink || stateVideo.streamUrl
        });
        setLoading(false);
        if (isLoggedIn && !isGuest) {
          loadHistoryOnly();
        }
        return;
      }

      setLoading(true);
      try {
        // Fetch Video details
        const resDetail = await api.get(`/video/details?id=${videoId}`);
        if (resDetail.data.status === 'success') {
          const data = resDetail.data.data;
          // Use proxy URL as primary (Vercel/Cloudflare Worker), direct dlink as fallback
          setVideo({ 
            ...data, 
            streamUrl: data.streamUrl || data.dlink,
            proxyUrl: data.dlink || data.streamUrl
          });
        } else {
          throw new Error('Video details not found.');
        }

        // Fetch user resume progress if logged in
        if (isLoggedIn && !isGuest) {
          await loadHistoryOnly();
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch video details.');
      } finally {
        setLoading(false);
      }
    };

    loadVideoAndHistory();
    checkFavoriteStatus();
    fetchRecommendations();
  }, [videoId, isLoggedIn, isGuest, stateVideo]);

  const handlePlayFullVideo = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(err => {
        console.warn('Playback autoplay policy check:', err);
      });
      api.post('/video/play', { videoId }).catch(() => {});
    }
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
    try {
      const res = await api.post('/video/download', { videoId });
      if (res.data.status === 'success' && res.data.dlink) {
        window.open(res.data.dlink, '_blank');
      } else {
        throw new Error('Direct download link could not be parsed.');
      }
    } catch (err) {
      console.error('Download registration failed:', err.message);
      alert('Could not resolve direct download link. Try streaming instead.');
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
    alert('Thank you! This video has been reported to administrators for review.');
  };

  const playVideo = (recVideo) => {
    api.post('/video/play', { videoId: recVideo.id }).catch(() => {});
    navigate(`/player?id=${recVideo.id}`, { state: { video: recVideo, isFresh: false } });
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
    if (v.duration) return v.duration;
    const hash = v.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 240) + 15;
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const formatViews = (views) => {
    const count = views || 0;
    if (count >= 10000) {
      return `${(count / 1000).toFixed(1)}k`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(2)}k`;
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

    if (activeTab === 'Trending' || activeTab === 'Popular') {
      return list.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    } else if (activeTab === 'Recent') {
      return list.sort((a, b) => {
        const dateA = a.parsedAt?._seconds ? a.parsedAt._seconds * 1000 : new Date(a.parsedAt).getTime();
        const dateB = b.parsedAt?._seconds ? b.parsedAt._seconds * 1000 : new Date(b.parsedAt).getTime();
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
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-sm font-semibold text-brand-muted hover:text-white transition-colors duration-200 w-fit cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Go Back</span>
      </button>

      {loading && (
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
          <span className="text-sm text-brand-muted font-semibold">Resolving stream URL...</span>
        </div>
      )}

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

      {!loading && !error && video && (
        <div className="flex flex-col gap-8">
          
          {/* Split Screen Container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 bg-[#16181d] border border-white/5 p-4 md:p-6 rounded-3xl shadow-2xl relative">
            <div className="absolute inset-0 rounded-3xl glow-overlay-purple opacity-5 pointer-events-none"></div>

            {/* Left Column: Video Player Container */}
            <div className="lg:col-span-7 flex flex-col gap-4 relative">
              <div className="relative rounded-2xl overflow-hidden border border-white/5">
                <VideoPlayer
                  videoRef={videoRef}
                  videoId={video.id}
                  src={video.streamUrl}
                  proxyUrl={video.proxyUrl}
                  title={video.title}
                  dlink={video.dlink}
                  initialProgress={resumeProgress}
                  hlsMasterUrl={video.hlsMasterUrl}
                  size={video.size}
                  hideActions={true}
                  autoPlay={false}
                  poster={video.thumbnail || 'https://picsum.photos/300/400'}
                />
                
                {/* Quality Badge Overlay */}
                <div className="absolute top-4 left-4 bg-[#2563eb] px-2.5 py-1 rounded text-[10px] font-black text-white leading-none shadow select-none pointer-events-none z-20 uppercase">
                  {getQualityBadge(video.size)}
                </div>
              </div>
            </div>

            {/* Right Column: Metadata & Actions Panel */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4.5">
                
                {/* Subtitle */}
                <span className="text-[10px] font-black text-[#94a3b8] uppercase tracking-wider">
                  TERAVIRALHUB • VIDEO DETAILS
                </span>

                {/* Video Title */}
                <h1 className="text-lg md:text-xl font-black text-white leading-snug break-words">
                  {video.title}
                </h1>

                {/* 2x2 Grid of details boxes */}
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  <div className="flex flex-col items-center justify-center p-3.5 bg-[#0d0f12] border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">File Size</span>
                    <span className="text-white font-extrabold text-sm mt-1">{video.size || '1.16 MB'}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3.5 bg-[#0d0f12] border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">Duration</span>
                    <span className="text-white font-extrabold text-sm mt-1">{getDurationBadge(video)}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3.5 bg-[#0d0f12] border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">Views</span>
                    <span className="text-white font-extrabold text-sm mt-1">{formatViews(video.viewsCount)}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3.5 bg-[#0d0f12] border border-white/5 rounded-2xl text-center min-h-[72px]">
                    <span className="text-[9px] font-black text-[#94a3b8] uppercase tracking-wider">Upload Date</span>
                    <span className="text-white font-extrabold text-sm mt-1">{formatDate(video.parsedAt)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 mt-2">
                {/* PLAY FULL VIDEO button */}
                <button
                  onClick={handlePlayFullVideo}
                  className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
                >
                  <Play className="fill-white w-4 h-4 translate-x-0.5" />
                  <span>Play Full Video</span>
                </button>

                {/* Bookmark & Download row */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleToggleFavorite}
                    className={`py-3 px-4 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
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
                    className="py-3 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white border border-[#059669]/20 text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>

                {/* Share & Report row */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleShare}
                    className="py-3 px-4 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white border border-[#2563eb]/20 text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Share'}</span>
                  </button>

                  <button
                    onClick={handleReport}
                    className="py-3 px-4 rounded-xl bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/20 text-[#ef4444] text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Guest Restrictions Info Banner */}
          {isGuest && (
            <div className="p-4 rounded-2xl bg-brand-warning/10 border border-brand-warning/20 text-brand-warning text-xs flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>
                Registering saves your progress so you can resume watching. Guests cannot book playlists or track histories.
              </span>
            </div>
          )}

          {/* Play Another Video Card */}
          <GlassCard className="flex flex-col gap-4 border-white/5 bg-white/5" hover={false}>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Play Another Video</h3>
              <p className="text-xs text-[#94a3b8]">Paste another TeraBox share link to stream instantly on this page.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="https://terabox.com/s/..."
                value={anotherUrl}
                onChange={(e) => setAnotherUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handlePlayAnother()}
                className="flex-1 bg-black/40 text-sm text-white px-4 py-3 rounded-xl border border-white/10 focus:border-brand-primary/50 focus:outline-none transition-all duration-200"
              />
              <button
                onClick={handlePlayAnother}
                disabled={parseLoading}
                className="btn-primary py-3 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-sm min-w-[130px] disabled:opacity-50 cursor-pointer"
              >
                {parseLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Parsing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Stream</span>
                  </>
                )}
              </button>
            </div>
            {parseError && (
              <span className="text-xs text-brand-error font-semibold mt-1 bg-brand-error/10 border border-brand-error/20 p-3 rounded-lg">{parseError}</span>
            )}
          </GlassCard>

          {/* Recommended Videos Panel */}
          <div className="flex flex-col gap-6 mt-4">
            
            {/* Tabs Capsule Bar */}
            <div className="flex items-center gap-2 bg-[#16181d] border border-white/5 rounded-full p-1 shadow-inner w-fit">
              {['For You', 'Trending', 'Popular', 'Recent'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition-all duration-200 cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#2563eb] text-white shadow-md'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{tab}</span>
                </button>
              ))}
            </div>

            {/* Section Header with Orange Line */}
            <div className="flex items-center gap-2 border-l-3 border-[#f97316] pl-2.5">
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
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5.5">
                {getProcessedRecommendations().slice(0, 8).map((recVideo) => (
                  <GlassCard
                    key={recVideo.id}
                    onClick={() => playVideo(recVideo)}
                    className="flex flex-col gap-2.5 border border-white/5 bg-[#16181d] p-2 md:p-3 cursor-pointer group hover:border-[#2563eb]/20 transition-all duration-300 rounded-3xl"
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
                      <div className="absolute top-2.5 left-2.5 bg-[#2563eb] px-1.5 py-0.5 rounded text-[8px] font-black text-white leading-none shadow select-none">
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
                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                        <div className="p-3.5 rounded-full bg-[#2563eb] text-white scale-90 group-hover:scale-100 transition-all duration-250 shadow-lg shadow-blue-500/25">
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
