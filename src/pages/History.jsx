import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { History as HistoryIcon, Play, Trash2, RotateCcw, Loader2 } from 'lucide-react';

const History = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/history');
      if (res.data.status === 'success') {
        setHistory(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch watch history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handlePlay = (id) => {
    navigate(`/home?id=${id}&autoplay=true`);
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear your entire watch history?')) {
      try {
        await api.delete('/history/clear');
        setHistory([]);
      } catch (_) {}
    }
  };

  const getProgressPercent = (item) => {
    if (!item.duration || !item.progress) return 0;
    return Math.min(100, Math.floor((item.progress / item.duration) * 100));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 glow-overlay-pink filter blur-3xl opacity-10"></div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-3xl font-black text-white">Watch History</h1>
          <p className="text-sm text-brand-muted">Resume watching your recently parsed and played links</p>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="btn-secondary py-2.5 px-4 text-xs font-semibold text-brand-error border-brand-error/20 bg-brand-error/5 hover:bg-brand-error/15"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        )}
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
          {history.length === 0 ? (
            <GlassCard className="text-center py-20 text-brand-muted" hover={false}>
              No watch history found. Parse and play some videos to start logging details.
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
              {history.map((item) => {
                const percent = getProgressPercent(item);
                return (
                  <GlassCard
                    key={item.id}
                    onClick={() => handlePlay(item.id)}
                    className="flex gap-3 md:gap-4 border border-white/5 p-2.5 md:p-4 group cursor-pointer"
                  >
                    {/* Thumbnail with progress indicator */}
                    <div className="w-28 md:w-40 aspect-video rounded-lg md:rounded-xl bg-black/30 overflow-hidden relative border border-white/5 flex-shrink-0">
                      <img
                        src={item.thumbnail || 'https://picsum.photos/300/180'}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="p-2 bg-brand-primary rounded-full shadow-lg text-white">
                          <Play className="fill-white w-4 h-4 translate-x-0.5" />
                        </div>
                      </div>
                    </div>
 
                    {/* Meta */}
                    <div className="flex flex-col justify-between flex-1 py-0.5 min-w-0">
                      <div className="flex flex-col gap-0.5">
                        <h4 className="text-xs md:text-sm font-bold text-white truncate leading-snug group-hover:text-brand-primary transition-colors">
                          {item.title}
                        </h4>
                        <span className="text-[8px] md:text-[10px] text-brand-muted font-bold uppercase tracking-wider">{item.size}</span>
                      </div>
 
                      {/* Progress resume bar */}
                      <div className="flex flex-col gap-1 mt-2 md:mt-0">
                        <div className="flex justify-between items-center text-[8px] md:text-[10px] font-bold">
                          <span className="text-brand-primary flex items-center gap-1">
                            <RotateCcw className="w-2.5 h-2.5" />
                            <span>Resume</span>
                          </span>
                          <span className="text-white">{percent}% watched</span>
                        </div>
                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-primary" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    </div>
 
                  </GlassCard>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default History;
