import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { Heart, Play, Trash2, Loader2 } from 'lucide-react';

const Favorites = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await api.get('/favorites');
      if (res.data.status === 'success') {
        setFavorites(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch favorite videos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handlePlay = (id) => {
    navigate(`/home?id=${id}&autoplay=true`);
  };

  const handleRemove = async (e, videoId) => {
    e.stopPropagation(); // Avoid triggering card click navigate
    try {
      await api.delete('/favorites/remove', { data: { videoId } });
      setFavorites(prev => prev.filter(v => v.id !== videoId));
    } catch (_) {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 glow-overlay-pink filter blur-3xl opacity-10"></div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-3xl font-black text-white">Favorites</h1>
          <p className="text-sm text-brand-muted">Quickly access and stream your bookmarked video links</p>
        </div>
        <Heart className="w-8 h-8 text-brand-primary fill-brand-primary" />
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-12 text-brand-error font-semibold">{error}</div>
      )}

      {!loading && !error && (
        <>
          {favorites.length === 0 ? (
            <GlassCard className="text-center py-20 text-brand-muted" hover={false}>
              No bookmarked videos found. Click the heart icon on any player to add videos to this list.
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {favorites.map((vid) => (
                <GlassCard
                  key={vid.id}
                  onClick={() => handlePlay(vid.id)}
                  className="flex flex-col gap-2 md:gap-4 border border-white/5 p-2.5 md:p-4 group relative cursor-pointer"
                >
                  {/* Remove Button Overlay */}
                  <button
                    onClick={(e) => handleRemove(e, vid.id)}
                    className="absolute top-4 right-4 md:top-6 md:right-6 z-10 p-1.5 md:p-2 rounded-lg md:rounded-xl bg-black/60 border border-white/5 text-brand-muted hover:text-brand-error hover:bg-black/90 transition-all duration-200"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  </button>

                  {/* Thumbnail */}
                  <div className="aspect-video rounded-lg md:rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-brand-primary/20">
                    <img
                      src={vid.thumbnail || 'https://picsum.photos/300/180'}
                      alt={vid.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-2 left-2 bg-black/60 px-1.5 py-0.5 rounded text-[8px] md:text-[10px] font-bold text-white border border-white/10">
                      {vid.size}
                    </div>
                    {/* Hover play button */}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="p-2 md:p-3 bg-brand-primary rounded-full shadow-lg text-white">
                        <Play className="fill-white w-4.5 h-4.5 md:w-5 md:h-5 translate-x-0.5" />
                      </div>
                    </div>
                  </div>

                  {/* Title & Stats */}
                  <div className="flex flex-col gap-1 min-w-0">
                    <h4 className="text-xs md:text-sm font-bold text-white truncate group-hover:text-brand-primary transition-colors leading-tight">
                      {vid.title}
                    </h4>
                    <span className="text-[9px] md:text-[10px] text-brand-muted font-semibold uppercase tracking-wider truncate">
                      {formatViews(vid.viewsCount)} Streams
                    </span>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Favorites;
