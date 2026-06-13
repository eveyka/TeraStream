import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Play, Link2, ShieldAlert, Sparkles, TrendingUp, 
  History, Compass, Heart, Clipboard, Clock, Download, HardDrive, Send
} from 'lucide-react';

const Home = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [recentVideos, setRecentVideos] = useState([]);
  const [trendingVideos, setTrendingVideos] = useState([]);
  const [favoriteVideos, setFavoriteVideos] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Trending');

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

  const handleAction = async (type) => {
    if (!url.trim()) return;
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        
        if (isGuest) {
          const currentCount = parseInt(localStorage.getItem('guest_plays_count') || '0');
          localStorage.setItem('guest_plays_count', String(currentCount + 1));
        }

        if (type === 'play') {
          api.post('/video/play', { videoId: video.id }).catch(() => {});
          navigate(`/player?id=${video.id}`, { state: { video } });
        } else {
          await api.post('/video/download', { videoId: video.id });
          const downloadUrl = `${video.streamUrl}&download=true`;
          
          const linkNode = document.createElement('a');
          linkNode.href = downloadUrl;
          linkNode.setAttribute('download', video.title);
          document.body.appendChild(linkNode);
          linkNode.click();
          document.body.removeChild(linkNode);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to parse link. Please check the URL.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.warn("Failed to read clipboard:", err);
    }
  };

  const playVideo = (video) => {
    api.post('/video/play', { videoId: video.id }).catch(() => {});
    navigate(`/player?id=${video.id}`, { state: { video } });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 md:gap-10 relative pb-24">
      <div className="absolute top-20 left-10 w-80 h-80 rounded-full glow-overlay-pink filter blur-3xl opacity-10"></div>

      {/* Guest Mode Alert Banner */}
      {isGuest && (
        <div className="p-4 rounded-2xl bg-brand-warning/15 border border-brand-warning/30 text-brand-warning text-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <p className="font-semibold leading-relaxed">
              You are browsing in **Guest Mode**. Your watch history, favorite bookmarks, and custom playlists won't be saved.
            </p>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="flex-shrink-0 text-xs font-extrabold bg-brand-warning text-black py-1.5 px-4 rounded-lg hover:opacity-90 active:scale-95 transition-all duration-200"
          >
            Create Account
          </button>
        </div>
      )}

      {/* Centered header welcome banner */}
      <div className="text-center flex flex-col items-center gap-3 max-w-2xl mx-auto mt-4">
        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          TeraBox Video Player & <span className="text-gradient-pink-purple">Downloader Online</span>
        </h1>
        <p className="text-sm text-brand-muted leading-relaxed flex flex-wrap items-center justify-center gap-1.5">
          <span>Login to enjoy unlimited features and video plays - Free registration available!</span>
          <span className="inline-flex items-center gap-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
            <HardDrive className="w-3 h-3" />
            <span>Cloud Storage</span>
          </span>
        </p>
      </div>

      {/* Parser Box Overhauled */}
      <div className="w-full max-w-3xl mx-auto bg-brand-card/50 border border-white/5 p-5 md:p-6 rounded-2xl flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          {/* Paste Input Container with blue highlight border */}
          <div className="relative flex items-center border border-blue-500/80 rounded-xl bg-black/50 p-1">
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste your TeraBox link here..."
              className="flex-1 bg-transparent px-4 py-3 text-sm text-white focus:outline-none placeholder-brand-muted min-w-0"
            />
            <button
              type="button"
              onClick={handlePaste}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <Clipboard className="w-4 h-4" />
              <span>PASTE</span>
            </button>
          </div>

          {/* Action buttons (Play and Download side-by-side) */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleAction('play')}
              disabled={loading}
              className="py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              onClick={() => handleAction('download')}
              disabled={loading}
              className="py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Download className="w-4.5 h-4.5" />
                  <span>Download</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}
      </div>

      {/* Guest Limit Status Bar */}
      {isGuest && (
        <div className="max-w-3xl mx-auto w-full p-4 bg-brand-card/30 border border-white/5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-brand-secondary/15 border border-brand-secondary/30 text-brand-secondary rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-sm text-white font-semibold">
              Guest Limit: {localStorage.getItem('guest_plays_count') || 0}/5 plays or downloads
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Login for Unlimited
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Free Alternative
            </button>
          </div>
        </div>
      )}

      {/* Floating Telegram Support Icon */}
      <a 
        href="https://t.me/your_telegram_channel"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 p-4 bg-sky-500 hover:bg-sky-600 text-white rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 shadow-sky-500/20"
        title="Join our Telegram Channel"
      >
        <Send className="w-6 h-6 fill-white text-sky-500 -translate-x-0.5 translate-y-0.5 rotate-[15deg]" />
      </a>

      {/* Tabs Horizontal Selector */}
      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-primary" />
          <span>Discover</span>
        </h3>
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                  isSelected 
                    ? 'bg-gradient-to-r from-brand-primary to-brand-secondary border-transparent text-white shadow-lg shadow-brand-primary/15' 
                    : 'bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Discover Tab Streams Grid */}
      <div className="flex flex-col gap-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          {selectedCategory === 'Trending' && <TrendingUp className="w-4.5 h-4.5 text-brand-accent" />}
          {selectedCategory === 'For You' && <Compass className="w-4.5 h-4.5 text-brand-primary" />}
          {selectedCategory === 'Recent' && <History className="w-4.5 h-4.5 text-brand-secondary" />}
          {selectedCategory === 'Favorite' && <Heart className="w-4.5 h-4.5 text-brand-primary fill-brand-primary" />}
          <span>{selectedCategory} Streams</span>
        </h3>

        {selectedCategory === 'Favorite' && isGuest ? (
          <div className="flex flex-col items-center justify-center p-12 border border-white/5 bg-white/5 rounded-2xl text-center gap-4">
            <Heart className="w-10 h-10 text-brand-muted" />
            <div>
              <h4 className="text-sm font-bold text-white">Create an Account to Save Favorites</h4>
              <p className="text-xs text-brand-muted mt-1 max-w-sm leading-relaxed">
                Watch history, favorite bookmarks, and custom API usage stats are only available for registered accounts.
              </p>
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="btn-primary py-2.5 px-6 text-xs font-bold"
            >
              Sign In / Register
            </button>
          </div>
        ) : getActiveTabVideos().length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 border border-white/5 bg-white/5 rounded-2xl text-center">
            <span className="text-brand-muted text-sm font-semibold">
              {selectedCategory === 'Favorite' 
                ? 'No favorite videos bookmarked yet.' 
                : `No videos found in ${selectedCategory}.`}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {getActiveTabVideos().map((video) => (
              <GlassCard 
                key={video.id} 
                onClick={() => playVideo(video)}
                className="flex flex-col gap-2 md:gap-4 border border-white/5 p-2.5 md:p-4 cursor-pointer group"
              >
                <div className="aspect-video rounded-lg md:rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-brand-primary/20">
                  <img 
                    src={video.thumbnail || 'https://picsum.photos/300/180'} 
                    alt={video.title} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                  />
                  {video.size && (
                    <div className="absolute top-2 right-2 bg-black/60 px-1.5 py-0.5 rounded text-[8px] md:text-[10px] font-bold text-white border border-white/10">
                      {video.size}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1 min-w-0">
                  <h4 className="text-xs md:text-sm font-bold text-white truncate leading-tight group-hover:text-brand-primary transition-colors">{video.title}</h4>
                  <span className="text-[9px] md:text-[10px] font-semibold text-brand-muted truncate">
                    {selectedCategory === 'Trending' && `${video.viewsCount || 0} Streams`}
                    {selectedCategory === 'For You' && 'Recommended for you'}
                    {selectedCategory === 'Recent' && 'Recently resolved'}
                    {selectedCategory === 'Favorite' && 'Bookmarked'}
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
