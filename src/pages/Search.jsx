import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { Search as SearchIcon, Filter, Play, Trash2, Loader2 } from 'lucide-react';

const Search = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState('viewsCount');
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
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

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/video/search?query=${encodeURIComponent(query)}&order=${order}`);
      if (res.data.status === 'success') {
        setVideos(res.data.data);
      }
    } catch (err) {
      setError('Failed to load public videos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce/fetch initial
    const delayDebounce = setTimeout(() => {
      fetchVideos();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query, order]);

  const handlePlay = (id) => {
    navigate(`/home?id=${id}&autoplay=true`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 md:gap-8 relative">
      <div className="absolute top-1/4 right-10 w-96 h-96 glow-overlay-pink filter blur-3xl opacity-10"></div>

      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl md:text-3xl font-black text-white">Search Public Videos</h1>
        <p className="text-sm text-brand-muted">Explore previously parsed public files cached in our systems</p>
      </div>

      {/* Search and Filter controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="md:col-span-3 relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-5 h-5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by video title..."
            className="w-full pl-12 pr-4 py-3.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white appearance-none cursor-pointer"
          >
            <option value="viewsCount" className="bg-brand-bg text-white">Popularity</option>
            <option value="parsedAt" className="bg-brand-bg text-white">Date Added</option>
          </select>
        </div>
      </div>

      {/* Loader */}
      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="text-center py-12 text-brand-error font-semibold">{error}</div>
      )}

      {/* Results */}
      {!loading && !error && (
        <>
          {videos.length === 0 ? (
            <GlassCard className="text-center py-20 text-brand-muted" hover={false}>
              No videos matching your query were found. Try searching for different keywords or paste a link.
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {videos.map((vid) => (
                <GlassCard
                  key={vid.id}
                  onClick={() => handlePlay(vid.id)}
                  className="flex flex-col gap-2 md:gap-4 border border-white/5 p-2.5 md:p-4 group cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="aspect-video rounded-lg md:rounded-xl bg-black/30 overflow-hidden relative border border-white/5 group-hover:border-brand-primary/20">
                    <img
                      src={vid.thumbnail || 'https://picsum.photos/300/180'}
                      alt={vid.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-2 right-2 bg-black/60 px-1.5 py-0.5 rounded text-[8px] md:text-[10px] font-bold text-white border border-white/10">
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

export default Search;
