import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import VideoCard from '@/features/video/VideoCard';
import api from '../services/api';
import { Heart, Loader2 } from 'lucide-react';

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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {favorites.map((vid) => (
                <VideoCard
                  key={vid.id}
                  video={{
                    id: vid.id,
                    title: vid.title,
                    size: vid.size,
                    thumbnail: vid.thumbnail,
                    size_formatted: vid.size
                  }}
                  onPlay={handlePlay}
                  onRemove={(e) => handleRemove(e, vid.id)}
                  showRemoveButton={true}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Favorites;
