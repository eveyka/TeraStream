import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { formatViews } from '../utils/formatters';
import { Heart, Play, Trash2, Loader2 } from 'lucide-react';

const Favorites = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);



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
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-8 relative min-h-screen">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-primary/20 rounded-full filter blur-[120px] opacity-40 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full filter blur-[120px] opacity-40 pointer-events-none"></div>

      <div className="flex items-center justify-between relative z-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/40 tracking-tight">
            Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-brand-primary">Favorites</span>
          </h1>
          <p className="text-xs md:text-sm text-brand-muted/80 font-medium tracking-wide uppercase mt-2">
            Quickly access and stream your bookmarked links
          </p>
        </div>
        <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(236,72,153,0.15)]">
          <Heart className="w-6 h-6 md:w-8 md:h-8 text-pink-500 fill-pink-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]" />
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-32">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-white/5 border-t-brand-primary animate-spin"></div>
            <div className="w-16 h-16 rounded-full border-4 border-white/5 border-b-pink-500 animate-spin absolute inset-0 animation-delay-150"></div>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-16 px-4 bg-brand-error/5 border border-brand-error/20 rounded-3xl relative z-10 backdrop-blur-sm">
          <p className="text-brand-error font-bold text-lg">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="relative z-10">
          {favorites.length === 0 ? (
            <div className="text-center py-32 px-6 border border-dashed border-white/10 rounded-3xl bg-black/20 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <Heart className="w-12 h-12 text-white/10 mb-2" />
              <p className="text-brand-muted font-medium text-lg">No bookmarked videos found</p>
              <p className="text-white/40 text-sm max-w-md">Click the heart icon on any player to add videos to your personal futuristic vault.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
              {favorites.map((vid) => (
                <div
                  key={vid.id}
                  onClick={() => handlePlay(vid.id)}
                  className="group relative rounded-3xl bg-white/[0.02] border border-white/5 p-4 cursor-pointer transition-all duration-500 hover:bg-white/[0.04] hover:border-brand-primary/30 hover:shadow-[0_0_40px_rgba(37,99,235,0.15)]"
                >
                  {/* Remove Button Overlay */}
                  <button
                    onClick={(e) => handleRemove(e, vid.id)}
                    className="absolute top-6 right-6 z-20 p-2.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white/50 hover:text-pink-500 hover:border-pink-500/50 hover:bg-black/80 transition-all duration-300 shadow-xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Thumbnail Container */}
                  <div className="aspect-video rounded-2xl bg-black/50 overflow-hidden relative border border-white/5 group-hover:border-white/10 transition-colors">
                    <img
                      src={vid.thumbnail || 'https://picsum.photos/300/180'}
                      alt={vid.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                    
                    {/* Dark gradient overlay at bottom of thumbnail */}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
                    
                    {/* Floating Size Badge */}
                    <div className="absolute bottom-3 left-3 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-black text-white border border-white/10 flex items-center gap-1.5 shadow-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-success animate-pulse"></span>
                      {vid.size}
                    </div>

                    {/* Futuristic Play Button Overlay */}
                    <div className="absolute inset-0 bg-brand-primary/10 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <div className="relative">
                        {/* Glow ring */}
                        <div className="absolute -inset-4 bg-brand-primary/30 rounded-full blur-xl scale-0 group-hover:scale-100 transition-transform duration-500 delay-100"></div>
                        <div className="p-4 bg-white text-black rounded-full shadow-[0_0_30px_rgba(255,255,255,0.3)] transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 relative z-10">
                          <Play className="fill-black w-5 h-5 translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Info Section */}
                  <div className="flex flex-col gap-2 mt-5 px-1">
                    <h4 className="text-sm md:text-base font-bold text-white/90 line-clamp-2 group-hover:text-brand-primary transition-colors leading-snug">
                      {vid.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1.5 bg-brand-primary/10 border border-brand-primary/20 px-2.5 py-1 rounded-md text-brand-primary font-bold text-[10px] uppercase tracking-widest">
                        <Play className="w-3 h-3" />
                        {formatViews(vid.viewsCount, vid.id)} Streams
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Favorites;
