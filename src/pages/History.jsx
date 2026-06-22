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
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-8 relative min-h-screen">
      {/* Background glow effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-primary/20 rounded-full filter blur-[120px] opacity-40 pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full filter blur-[120px] opacity-40 pointer-events-none"></div>

      <div className="flex items-center justify-between relative z-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/40 tracking-tight">
            Watch <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-indigo-500">History</span>
          </h1>
          <p className="text-xs md:text-sm text-brand-muted/80 font-medium tracking-wide uppercase mt-2">
            Resume watching your recently parsed links
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-error/5 border border-brand-error/20 hover:bg-brand-error/10 hover:border-brand-error/40 transition-all duration-300"
          >
            <Trash2 className="w-4 h-4 text-brand-error group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-brand-error uppercase tracking-wider hidden sm:block">Clear History</span>
          </button>
        )}
      </div>

      {loading && (
        <div className="flex justify-center py-32">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-white/5 border-t-brand-primary animate-spin"></div>
            <div className="w-16 h-16 rounded-full border-4 border-white/5 border-b-indigo-500 animate-spin absolute inset-0 animation-delay-150"></div>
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
          {history.length === 0 ? (
            <div className="text-center py-32 px-6 border border-dashed border-white/10 rounded-3xl bg-black/20 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <HistoryIcon className="w-12 h-12 text-white/10 mb-2" />
              <p className="text-brand-muted font-medium text-lg">No watch history found</p>
              <p className="text-white/40 text-sm max-w-md">Parse and play some videos to start logging your activity in the neural net.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {history.map((item) => {
                const percent = getProgressPercent(item);
                return (
                  <div
                    key={item.id}
                    onClick={() => handlePlay(item.id)}
                    className="group flex flex-col sm:flex-row gap-4 sm:gap-6 bg-white/[0.02] border border-white/5 p-3 sm:p-4 rounded-3xl cursor-pointer transition-all duration-500 hover:bg-white/[0.04] hover:border-brand-primary/30 hover:shadow-[0_0_40px_rgba(37,99,235,0.1)] relative overflow-hidden"
                  >
                    {/* Hover Glow Behind Card */}
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                    {/* Thumbnail with progress indicator */}
                    <div className="w-full sm:w-48 md:w-56 aspect-video rounded-2xl bg-black/50 overflow-hidden relative border border-white/5 flex-shrink-0 group-hover:border-white/10 transition-colors">
                      <img
                        src={item.thumbnail || 'https://picsum.photos/300/180'}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                      />
                      
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none"></div>

                      <div className="absolute inset-0 bg-brand-primary/10 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="p-3 bg-white text-black rounded-full shadow-[0_0_30px_rgba(255,255,255,0.3)] transform scale-75 group-hover:scale-100 transition-all duration-300">
                          <Play className="fill-black w-4 h-4 translate-x-0.5" />
                        </div>
                      </div>
                    </div>
 
                    {/* Meta Info */}
                    <div className="flex flex-col justify-between flex-1 py-1 min-w-0 z-10">
                      <div className="flex flex-col gap-2">
                        <h4 className="text-sm md:text-base font-bold text-white/90 truncate leading-snug group-hover:text-brand-primary transition-colors">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-3">
                          <span className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-brand-muted font-bold uppercase tracking-wider">
                            {item.size}
                          </span>
                        </div>
                      </div>
 
                      {/* Progress resume bar */}
                      <div className="flex flex-col gap-2 mt-4 sm:mt-0">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-brand-primary flex items-center gap-1.5 uppercase tracking-widest">
                            <RotateCcw className="w-3 h-3 animate-spin-slow" />
                            <span>Resume</span>
                          </span>
                          <span className="text-white/60">{percent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5 shadow-inner">
                          <div 
                            className="h-full bg-gradient-to-r from-brand-primary to-indigo-400 relative" 
                            style={{ width: `${percent}%` }}
                          >
                            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default History;
