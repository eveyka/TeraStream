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
        navigate(`/player?id=${video.id}`, { state: { video, isFresh: true } });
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
    navigate(`/player?id=${video.id}`, { state: { video, isFresh: false } });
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

      {/* Instagram Viral Videos CTA Section */}
      <GlassCard 
        className="mt-6 border border-brand-primary/10 relative overflow-hidden group hover:border-brand-primary/25 transition-all duration-300" 
        hover={false}
      >
        {/* Background decorative glow */}
        <div className="absolute -right-24 -bottom-24 w-80 h-80 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary opacity-15 filter blur-3xl group-hover:opacity-20 transition-all duration-300"></div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 py-4 px-2">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-brand-primary/20 to-brand-secondary/20 border border-brand-primary/20 flex items-center justify-center text-brand-primary shadow-lg shadow-brand-primary/5 group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-black text-white leading-snug tracking-tight">Instagram Viral Videos</h3>
              <p className="text-sm text-brand-muted max-w-xl leading-relaxed">
                Watch all the trending and viral videos saved and parsed via shared URLs. Accessible instantly across all devices.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/viral-videos')}
            className="btn-primary py-3.5 px-8 text-sm md:w-56 shadow-lg shadow-brand-primary/15 whitespace-nowrap active:scale-95 transition-all duration-200"
          >
            <span>View Viral Videos</span>
            <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
          </button>
        </div>
      </GlassCard>

      {/* Tabs & Video Feed Section */}
      <div className="flex flex-col gap-6 mt-8">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none py-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-250 shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-lg shadow-brand-primary/20'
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
          <GlassCard className="text-center py-16 text-brand-muted border border-white/5" hover={false}>
            No videos found in this category. Parse and play some TeraBox links to populate this section.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {getActiveTabVideos().map((vid) => (
              <GlassCard
                key={vid.id}
                onClick={() => playVideo(vid)}
                className="flex flex-col gap-3 border border-white/5 p-3 group relative cursor-pointer hover:border-brand-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-brand-primary/5"
              >
                {/* Thumbnail */}
                <div className="aspect-video rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-brand-primary/25">
                  <img
                    src={vid.thumbnail || 'https://picsum.photos/300/180'}
                    alt={vid.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {vid.size && (
                    <div className="absolute top-2.5 left-2.5 bg-black/60 px-2 py-0.5 rounded-md text-[9px] font-extrabold text-white border border-white/10">
                      {vid.size}
                    </div>
                  )}
                  {/* Hover play button */}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="p-3 bg-brand-primary rounded-full shadow-lg text-white transform scale-90 group-hover:scale-100 transition-all duration-300">
                      <Play className="fill-white w-5 h-5 translate-x-0.5" />
                    </div>
                  </div>
                </div>

                {/* Title & Stats */}
                <div className="flex flex-col gap-1 min-w-0">
                  <h4 className="text-xs md:text-sm font-bold text-white truncate group-hover:text-brand-primary transition-colors leading-tight">
                    {vid.title}
                  </h4>
                  <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">
                    {vid.viewsCount || 0} Streams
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

