import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { Play, Search, ArrowLeft, Tv, RefreshCw } from 'lucide-react';

const ViralVideos = () => {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/video/search?order=parsedAt');
      if (res.data.status === 'success') {
        setVideos(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch viral videos:', err.message);
      setError('Failed to load viral videos. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const playVideo = (video) => {
    api.post('/video/play', { videoId: video.id }).catch(() => {});
    navigate(`/player?id=${video.id}`, { state: { video } });
  };

  // Filter videos based on search input
  const filteredVideos = videos.filter(video => 
    (video.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 md:gap-10 relative">
      {/* Dynamic Background Glows */}
      <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full glow-overlay-pink filter blur-3xl opacity-10 pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full glow-overlay-purple filter blur-3xl opacity-10 pointer-events-none"></div>

      {/* Header View */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/home')}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-muted hover:text-white transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-2.5">
              <Tv className="w-6.5 h-6.5 text-brand-primary" />
              <span>Instagram Viral Videos</span>
            </h1>
            <p className="text-xs md:text-sm text-brand-muted">Browsing all resolved and cached videos in the system</p>
          </div>
        </div>

        {/* Refresh Button */}
        <button 
          onClick={fetchVideos}
          disabled={loading}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-brand-muted hover:text-white self-start md:self-auto flex items-center gap-2 text-xs font-bold transition-all duration-200"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-primary' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <GlassCard className="border border-white/5 relative z-10 py-3" hover={false}>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search parsed videos by title..."
            className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl focus:border-brand-primary/50 focus:outline-none text-sm text-white"
          />
        </div>
      </GlassCard>

      {/* Error display */}
      {error && (
        <div className="p-4.5 rounded-2xl bg-brand-error/15 border border-brand-error/30 text-brand-error text-sm flex items-center gap-3 relative z-10">
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid View */}
      <div className="relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-3 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
            <span className="text-brand-muted text-sm font-semibold">Loading resolved streams...</span>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-white/5 bg-white/5 rounded-2xl text-center gap-3">
            <Tv className="w-12 h-12 text-brand-muted/50" />
            <span className="text-brand-muted text-sm font-semibold">
              {searchQuery ? 'No videos match your search query.' : 'No resolved videos found in database.'}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredVideos.map((video) => (
              <GlassCard 
                key={video.id} 
                onClick={() => playVideo(video)}
                className="flex flex-col gap-3 md:gap-4 border border-white/5 p-2.5 md:p-4 cursor-pointer group hover:border-brand-primary/20 transition-all duration-300"
              >
                <div className="aspect-video rounded-lg md:rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-brand-primary/25">
                  {/* Shimmer skeleton shown while image loads */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-white/10 to-white/5 animate-pulse" />
                  <img 
                    src={video.thumbnail || 'https://picsum.photos/300/180'} 
                    alt={video.title} 
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { e.currentTarget.src = 'https://picsum.photos/300/180'; }}
                    onLoad={(e) => { e.currentTarget.previousSibling.style.display = 'none'; }}
                    className="relative w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                  />
                  {video.size && (
                    <div className="absolute top-2 right-2 bg-black/70 px-1.5 py-0.5 rounded text-[8px] md:text-[10px] font-bold text-white border border-white/10">
                      {video.size}
                    </div>
                  )}
                  {/* Hover play button overlay */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                    <div className="p-3 rounded-full bg-brand-primary text-white scale-90 group-hover:scale-100 transition-all duration-200 shadow-lg shadow-brand-primary/30">
                      <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 min-w-0">
                  <h4 className="text-xs md:text-sm font-bold text-white truncate leading-tight group-hover:text-brand-primary transition-colors">
                    {video.title}
                  </h4>
                  <div className="flex items-center justify-between text-[8px] md:text-[10px] text-brand-muted font-bold">
                    <span>{video.viewsCount || 0} streams</span>
                    {video.parsedAt && (
                      <span>
                        {new Date(video.parsedAt?._seconds ? video.parsedAt._seconds * 1000 : video.parsedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViralVideos;
