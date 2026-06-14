import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Play, Link2, ShieldAlert, Sparkles, TrendingUp, 
  History, Compass, Heart, Clipboard, X, ArrowRight, Crown, Download
} from 'lucide-react';

const Home = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null); // 'play' or 'download'
  const [error, setError] = useState(null);
  
  const [recentVideos, setRecentVideos] = useState([]);
  const [trendingVideos, setTrendingVideos] = useState([]);
  const [favoriteVideos, setFavoriteVideos] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Trending');

  const [showPromo, setShowPromo] = useState(() => {
    return localStorage.getItem('hide_promo') !== 'true';
  });

  // Tabs config
  const tabs = [
    { id: 'Trending', name: 'Trending', icon: TrendingUp },
    { id: 'For You', name: 'For You', icon: Compass },
    { id: 'Recent', name: 'Recent', icon: History },
    { id: 'Favorite', name: 'Favorite', icon: Heart }
  ];

  // Load dashboard lists from cache
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const resTrend = await api.get('/video/search?order=viewsCount');
        const resRecent = await api.get('/video/search?order=parsedAt');
        
        if (resTrend.data.status === 'success') {
          setTrendingVideos(resTrend.data.data);
        }
        if (resRecent.data.status === 'success') {
          setRecentVideos(resRecent.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch videos:', err.message);
        setTrendingVideos([]);
        setRecentVideos([]);
      }
    };
    fetchVideos();
  }, []);

  // Load favorites when auth status resolves
  useEffect(() => {
    const fetchFavorites = async () => {
      if (user && !isGuest) {
        try {
          const resFavs = await api.get('/favorites');
          if (resFavs.data.status === 'success') {
            setFavoriteVideos(resFavs.data.data);
          }
        } catch (err) {
          console.error('Failed to fetch favorites:', err.message);
        }
      }
    };
    fetchFavorites();
  }, [user, isGuest]);

  // A pseudo-randomized recommendation mix for "For You" section
  const getForYouVideos = () => {
    const combined = [...trendingVideos, ...recentVideos];
    const uniqueMap = new Map();
    combined.forEach(v => uniqueMap.set(v.id, v));
    const unique = Array.from(uniqueMap.values());
    
    // Sort based on title length and engagement score to create a personal feel
    return unique.sort((a, b) => {
      const scoreA = (a.viewsCount || 0) * 0.4 + (a.title?.length || 0) * 0.6;
      const scoreB = (b.viewsCount || 0) * 0.4 + (b.title?.length || 0) * 0.6;
      return scoreB - scoreA;
    });
  };

  const getActiveTabVideos = () => {
    switch (selectedCategory) {
      case 'Trending':
        return trendingVideos;
      case 'For You':
        return getForYouVideos();
      case 'Recent':
        return recentVideos;
      case 'Favorite':
        return favoriteVideos;
      default:
        return trendingVideos;
    }
  };

  const handleAction = async (e, actionType) => {
    e?.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setLoading(true);
    setActiveAction(actionType);

    try {
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        
        // Track the video play status asynchronously (non-awaited)
        api.post('/video/play', { videoId: video.id }).catch(() => {});
        
        if (actionType === 'play') {
          // Navigate to player page with resolved ID
          navigate(`/player?id=${video.id}`, { state: { video, isFresh: true } });
        } else {
          // Download action: open direct link in a new window/tab
          const dlink = video.dlink || video.streamUrl;
          if (dlink) {
            window.open(dlink, '_blank');
          } else {
            throw new Error('Direct download link not found.');
          }
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to parse TeraBox link. Please check the URL.');
    } finally {
      setLoading(false);
      setActiveAction(null);
    }
  };

  const playVideo = (video) => {
    api.post('/video/play', { videoId: video.id }).catch(() => {});
    navigate(`/player?id=${video.id}`, { state: { video, isFresh: false } });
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

  const handleClosePromo = (e) => {
    e.stopPropagation();
    setShowPromo(false);
    localStorage.setItem('hide_promo', 'true');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 flex flex-col gap-6 md:gap-8 relative">
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full glow-overlay-pink filter blur-3xl opacity-10 pointer-events-none"></div>

      {/* Guest Mode Alert Banner */}
      {isGuest && (
        <div className="p-4 rounded-xl bg-brand-warning/10 border border-brand-warning/20 text-brand-warning text-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <p className="font-semibold leading-relaxed">
              You are browsing in Guest Mode. Watch history and bookmarks will not be saved.
            </p>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="flex-shrink-0 text-[10px] font-black bg-brand-warning text-black py-1 px-3 rounded-lg hover:opacity-90 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      )}

      {/* Header welcome banner */}
      <div className="flex flex-col gap-2.5 text-center mt-2">
        <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 tracking-tight leading-tight">
          TeraBox Video Player & Downloader Online
        </h1>
        <p className="text-xs md:text-sm text-brand-muted font-bold tracking-wide">
          <span className="text-[#fbbf24] hover:underline cursor-pointer" onClick={() => navigate('/profile')}>Upgrade</span> to premium for unlimited features - Plans starting from just ₹49!
        </p>
      </div>

      {/* Parser Box */}
      <GlassCard className="border border-white/5 bg-[#16181d] p-5.5 md:p-7 rounded-3xl" hover={false}>
        <form onSubmit={(e) => handleAction(e, 'play')} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            
            {/* Input wrapper with embedded PASTE button */}
            <div className="relative">
              <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8] w-4.5 h-4.5" />
              <input
                type="text"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your TeraBox link here..."
                className="w-full pl-11 pr-24 py-4 bg-[#0d0f12] border border-zinc-800 rounded-xl focus:border-[#2563eb] focus:outline-none text-xs text-white placeholder-brand-muted font-semibold"
              />
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[10px] font-black px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer select-none"
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span>PASTE</span>
              </button>
            </div>

            {/* Action buttons below */}
            <div className="flex flex-col sm:flex-row gap-3 mt-1.5">
              <button
                type="button"
                onClick={(e) => handleAction(e, 'play')}
                disabled={loading}
                className="flex-1 btn-play py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold select-none disabled:opacity-50"
              >
                {loading && activeAction === 'play' ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Play className="fill-white w-4 h-4 translate-x-0.5" />
                    <span>Play</span>
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={(e) => handleAction(e, 'download')}
                disabled={loading}
                className="flex-1 btn-download py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold select-none disabled:opacity-50"
              >
                {loading && activeAction === 'download' ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </form>

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs flex items-center gap-2.5">
            <ShieldAlert className="w-4.5 h-4.5 flex-shrink-0" />
            <p className="leading-relaxed font-semibold">{error}</p>
          </div>
        )}
      </GlassCard>

      {/* Promo Banner Card */}
      {showPromo && (
        <div className="relative border border-[#059669]/30 bg-[#059669]/5 rounded-2xl py-3 px-4 flex items-center justify-between text-xs text-white">
          <div className="absolute left-3 top-0 bg-[#059669] text-white text-[8px] font-black px-1.5 py-0.5 rounded-b-md uppercase tracking-wider scale-90 select-none">
            PROMO
          </div>
          <div 
            onClick={() => navigate('/viral-videos')}
            className="flex items-center gap-1.5 pl-12 pr-4 font-bold text-[#34d399] hover:underline cursor-pointer select-none text-left"
          >
            <span>Watch Insta Viral Trending Videos Click Here 👉</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button 
              onClick={() => navigate('/viral-videos')}
              className="w-6 h-6 rounded-full bg-[#059669] hover:bg-[#047857] flex items-center justify-center text-white cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={handleClosePromo}
              className="text-[#94a3b8] hover:text-white p-1 cursor-pointer"
              aria-label="Dismiss promo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Premium Trial Banner Card */}
      <div className="border border-[#fbbf24]/30 bg-[#fbbf24]/5 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-[#fbbf24] rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/10">
            <Crown className="text-black fill-black w-5.5 h-5.5" />
          </div>
          <div className="flex flex-col text-left">
            <h4 className="text-sm font-extrabold text-white">Free Premium Trial</h4>
            <p className="text-xs text-[#94a3b8] font-bold mt-1">Get 10 min free everyday!</p>
          </div>
        </div>
        
        <button
          onClick={() => navigate('/profile')}
          className="bg-[#fbbf24] hover:bg-[#d97706] text-black text-xs font-black py-2.5 px-5 rounded-xl transition-all duration-200 cursor-pointer shadow-md active:scale-95 whitespace-nowrap"
        >
          Claim 10 Min Free
        </button>
      </div>

      {/* Tabs & Video Feed Section */}
      <div className="flex flex-col gap-6 mt-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all duration-200 shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#2563eb] text-white shadow-md shadow-blue-500/10'
                      : 'border border-white/5 text-brand-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Video Grid Feed */}
        {getActiveTabVideos().length === 0 ? (
          <GlassCard className="text-center py-12 text-brand-muted border border-white/5 bg-[#16181d] rounded-2xl text-xs font-semibold" hover={false}>
            No videos found in this category. Parse and play some TeraBox links to populate this section.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {getActiveTabVideos().map((vid) => (
              <GlassCard
                key={vid.id}
                onClick={() => playVideo(vid)}
                className="flex flex-col gap-2.5 border border-white/5 bg-[#16181d] p-2.5 group relative cursor-pointer hover:border-brand-primary/20 transition-all duration-300 hover:shadow-lg rounded-2xl"
              >
                {/* Thumbnail */}
                <div className="aspect-video rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-[#2563eb]/30">
                  <img
                    src={vid.thumbnail || 'https://picsum.photos/300/180'}
                    alt={vid.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {vid.size && (
                    <div className="absolute top-2 left-2 bg-black/75 px-1.5 py-0.5 rounded text-[8px] font-extrabold text-white border border-white/10">
                      {vid.size}
                    </div>
                  )}
                  {/* Hover play button */}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="p-2.5 bg-[#2563eb] rounded-full shadow-lg text-white transform scale-90 group-hover:scale-100 transition-all duration-300">
                      <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                    </div>
                  </div>
                </div>

                {/* Title & Stats */}
                <div className="flex flex-col gap-1 px-1 min-w-0">
                  <h4 className="text-[11px] font-bold text-white truncate group-hover:text-[#2563eb] transition-colors leading-tight">
                    {vid.title}
                  </h4>
                  <span className="text-[9px] text-brand-muted font-extrabold tracking-wider">
                    {vid.viewsCount || 0} streams
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
