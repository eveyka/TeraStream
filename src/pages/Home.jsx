import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Play, Link2, ShieldAlert, Sparkles, TrendingUp, 
  History, Compass, Heart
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

  const handleParse = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        
        // Track the video play status to save it in history list asynchronously (non-awaited)
        api.post('/video/play', { videoId: video.id }).catch(() => {});
        
        // Navigate to player page with newly resolved ID, passing the parsed details in state
        navigate(`/player?id=${video.id}`, { state: { video } });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to parse TeraBox link. Please check the URL.');
    } finally {
      setLoading(false);
    }
  };

  const playVideo = (video) => {
    // Track the video play status asynchronously (no await, so navigation is instant)
    api.post('/video/play', { videoId: video.id }).catch(() => {});
    navigate(`/player?id=${video.id}`, { state: { video } });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 md:gap-10 relative">
      <div className="absolute top-20 left-10 w-80 h-80 rounded-full glow-overlay-pink filter blur-3xl opacity-10"></div>

      {/* Guest Mode Alert Banner */}
      {isGuest && (
        <div className="p-4.5 rounded-2xl bg-brand-warning/15 border border-brand-warning/30 text-brand-warning text-sm flex items-center justify-between gap-4">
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

      {/* Header welcome banner */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl md:text-3xl font-black text-white">
          Hello, <span className="text-brand-primary">{user?.username || 'Guest'}</span>!
        </h1>
        <p className="text-sm text-brand-muted">Ready to stream? Paste your public TeraBox share link below.</p>
      </div>

      {/* Parser Box */}
      <GlassCard className="border border-white/10" hover={false}>
        <form onSubmit={handleParse} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-white uppercase tracking-wider">TeraBox Link URL</label>
            <div className="relative flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-5 h-5" />
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste shared URL e.g. https://terabox.com/s/1abcdef..."
                  className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary py-4 px-8 text-sm md:w-48 whitespace-nowrap"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                    <span>Stream Video</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-5 p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}
      </GlassCard>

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
