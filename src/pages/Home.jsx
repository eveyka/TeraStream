import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Play, Link2, ShieldAlert, Sparkles, TrendingUp, 
  History, Film, FileText, Music, Monitor, HelpCircle, Compass
} from 'lucide-react';

const Home = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [recentVideos, setRecentVideos] = useState([]);
  const [trendingVideos, setTrendingVideos] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Categories config
  const categories = [
    { name: 'All', icon: Film },
    { name: 'Movies', icon: Film },
    { name: 'Music', icon: Music },
    { name: 'Tutorials', icon: FileText },
    { name: 'Shows', icon: Monitor },
    { name: 'Documentaries', icon: Compass },
    { name: 'Others', icon: Sparkles }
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

  // Function to classify video category based on filename & size
  const classifyVideo = (video) => {
    const title = (video.title || '').toLowerCase();
    const sizeText = video.size || '';
    const isLargeFile = sizeText.includes('GB') || (sizeText.includes('MB') && parseFloat(sizeText) > 600);
    
    if (title.endsWith('.mp3') || title.endsWith('.wav') || title.endsWith('.m4a') || title.includes('lofi') || title.includes('song') || title.includes('music') || title.includes('soundtrack') || title.includes('audio') || title.includes('remix') || title.includes('instrumental')) {
      return 'Music';
    }
    if (title.includes('course') || title.includes('tutorial') || title.includes('learn') || title.includes('how to') || title.includes('class') || title.includes('masterclass') || title.includes('guide') || title.includes('lecture') || title.includes('programming') || title.includes('coding') || title.includes('workshop') || title.includes('bootcamp') || title.includes('webinar')) {
      return 'Tutorials';
    }
    if (title.includes('season') || title.includes('episode') || /s\d+e\d+/i.test(title) || /ep\s*\d+/i.test(title) || title.includes('series')) {
      return 'Shows';
    }
    if (title.includes('documentary') || title.includes('docu') || title.includes('docuseries') || title.includes('natgeo') || title.includes('national geographic') || title.includes('bbc earth') || title.includes('biography') || title.includes('history channel')) {
      return 'Documentaries';
    }
    if (title.includes('movie') || title.includes('film') || title.includes('complete') || title.includes('hdrip') || title.includes('webrip') || title.includes('bluray') || title.includes('yts') || title.includes('1080p') || title.includes('720p') || title.includes('4k') || title.includes('uhd') || isLargeFile) {
      return 'Movies';
    }
    return 'Others';
  };

  const getFilteredVideos = (videosList) => {
    if (selectedCategory === 'All') return videosList;
    return videosList.filter(video => classifyVideo(video) === selectedCategory);
  };

  const displayedTrending = getFilteredVideos(trendingVideos).slice(0, 4);
  const displayedRecent = getFilteredVideos(recentVideos).slice(0, 3);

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
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col gap-10 relative">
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

      {/* Categories Horizontal Selector */}
      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-primary" />
          <span>Categories</span>
        </h3>
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                  isSelected 
                    ? 'bg-gradient-to-r from-brand-primary to-brand-secondary border-transparent text-white shadow-lg shadow-brand-primary/15' 
                    : 'bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trending & Recent Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Trending Column */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4.5 h-4.5 text-brand-accent" />
            <span>Trending Streams</span>
          </h3>

          {displayedTrending.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 border border-white/5 bg-white/5 rounded-2xl text-center">
              <span className="text-brand-muted text-sm font-semibold">No streams found in this category.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {displayedTrending.map((video) => (
                <GlassCard 
                  key={video.id} 
                  onClick={() => playVideo(video)}
                  className="flex flex-col gap-4 border border-white/5 p-4"
                >
                  <div className="aspect-video rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-brand-primary/20">
                    <img 
                      src={video.thumbnail || 'https://picsum.photos/300/180'} 
                      alt={video.title} 
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                    />
                    <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-[10px] font-bold text-white border border-white/10">
                      {video.size}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h4 className="text-sm font-bold text-white truncate">{video.title}</h4>
                    <span className="text-[10px] font-semibold text-brand-muted">{video.viewsCount || 0} Streams</span>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>

        {/* Recent Parsed Column */}
        <div className="flex flex-col gap-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <History className="w-4.5 h-4.5 text-brand-secondary" />
            <span>Recently Resolved</span>
          </h3>

          {displayedRecent.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 border border-white/5 bg-white/5 rounded-2xl text-center">
              <span className="text-brand-muted text-sm font-semibold">No videos found.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {displayedRecent.map((video) => (
                <GlassCard 
                  key={video.id} 
                  onClick={() => playVideo(video)}
                  className="flex items-center gap-4 border border-white/5 p-3"
                >
                  <img 
                    src={video.thumbnail || 'https://picsum.photos/80/80'} 
                    alt={video.title} 
                    className="w-16 h-12 rounded-lg object-cover bg-black/20 flex-shrink-0" 
                  />
                  <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate leading-snug">{video.title}</h4>
                    <span className="text-[10px] text-brand-muted font-medium">{video.size}</span>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Home;
