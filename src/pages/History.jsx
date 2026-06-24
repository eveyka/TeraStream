import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { History as HistoryIcon, Play, Trash2, Download, RotateCcw, Loader2 } from 'lucide-react';

const LazyThumbnail = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="w-full h-full relative">
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        loading="lazy"
        className={`w-full h-full object-cover transition-all duration-700 ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      />
      {!loaded && (
        <div className="absolute inset-0 bg-white/[0.03] animate-shimmer" />
      )}
    </div>
  );
};

const History = () => {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    if (!user || isGuest) {
      setLoading(false);
      return;
    }
    const cacheKey = `history_cache_${user.uid}`;
    
    let hasCache = false;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setHistory(JSON.parse(cached) || []);
        setLoading(false);
        hasCache = true;
      }
    } catch (_) {}

    if (!hasCache) {
      setLoading(true);
    }

    try {
      const res = await api.get('/history');
      if (res.data.status === 'success') {
        const freshData = res.data.data || [];
        setHistory(freshData);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(freshData));
        } catch (_) {}
      }
    } catch (err) {
      if (!hasCache) {
        setError('Failed to fetch watch history.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user, isGuest]);

  const handlePlay = (id) => {
    navigate(`/home?id=${id}&autoplay=true`);
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear your entire watch history?')) {
      try {
        await api.delete('/history/clear');
        setHistory([]);
        if (user) {
          localStorage.removeItem(`history_cache_${user.uid}`);
        }
      } catch (_) {}
    }
  };

  const handleRemoveHistoryItem = async (e, videoId) => {
    e.stopPropagation();
    try {
      await api.delete(`/history/${videoId}`);
      setHistory(prev => {
        const updated = prev.filter(item => item.id !== videoId);
        if (user) {
          try {
            localStorage.setItem(`history_cache_${user.uid}`, JSON.stringify(updated));
          } catch (_) {}
        }
        return updated;
      });
    } catch (err) {
      console.error('Failed to remove history item:', err.message);
    }
  };

  const handleDownloadHistoryVideo = async (e, video) => {
    e.stopPropagation();
    const newTab = window.open('about:blank', '_blank');
    if (newTab) {
      newTab.document.write(`
        <div style="background:#0d0f12; color:#f8fafc; font-family:sans-serif; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; margin:0; text-align:center; padding:20px;">
          <h2 style="font-weight:900; font-size:20px; color:#2563eb;">TeraStream Downloader</h2>
          <p style="color:#94a3b8; font-size:14px; margin-top:8px;">Resolving your direct high-speed download link... Please wait.</p>
          <div style="width:36px; height:36px; border:4px solid rgba(255,255,255,0.08); border-top-color:#2563eb; border-radius:50%; margin-top:20px; animation:spin 1s linear infinite;"></div>
          <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
        </div>
      `);
      newTab.document.title = "TeraStream - Downloading...";
    }

    try {
      const res = await api.post('/video/download', { videoId: video.videoId || video.id });
      if (res.data.status === 'success' && res.data.dlink) {
        if (newTab) {
          newTab.location.href = res.data.dlink;
        } else {
          window.location.href = res.data.dlink;
        }
      } else {
        if (newTab) newTab.close();
      }
    } catch (err) {
      console.error('Download failed:', err.message);
      if (newTab) newTab.close();
    }
  };

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const angleX = (yc - y) / 16;
    const angleY = (x - xc) / 16;
    card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
  };

  const handleMouseLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  const getQualityBadge = (size) => {
    if (!size) return '720P';
    if (size.toLowerCase().includes('gb')) return '1080P';
    const mb = parseFloat(size);
    if (isNaN(mb)) return '720P';
    if (mb > 150) return '1080P';
    if (mb > 50) return '720P';
    if (mb > 15) return '480P';
    return '360P';
  };

  const getDurationBadge = (item) => {
    if (item.duration) return item.duration;
    const hash = item.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 360) + 20;
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const formatDateWithTime = (dateStr) => {
    if (!dateStr) return '';
    const date = dateStr._seconds ? new Date(dateStr._seconds * 1000) : new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + ' • ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-8 relative min-h-screen">
      {/* Background glow effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-primary/10 rounded-full filter blur-[120px] opacity-40 pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full filter blur-[120px] opacity-40 pointer-events-none"></div>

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
            className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-error/5 border border-brand-error/20 hover:bg-brand-error/10 hover:border-brand-error/40 transition-all duration-300 btn-tactile cursor-pointer"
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                  className="bg-[#10131a] border border-white/5 rounded-2xl p-3 flex flex-col justify-between hover:border-zinc-800 transition-all duration-300 group card-interactive card-shine"
                >
                  <div 
                    onClick={() => handlePlay(item.id)}
                    className="cursor-pointer flex flex-col gap-0"
                  >
                    {/* Thumbnail Container */}
                    <div className="aspect-[3/4] rounded-xl overflow-hidden relative border border-white/5 select-none bg-[#090b0f]">
                      <LazyThumbnail
                        src={item.thumbnail || 'https://picsum.photos/300/400'}
                        alt={item.title}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                      
                      {/* Quality Badge (Top-Left for History) */}
                      <div className="absolute top-2 left-2 bg-[#2563eb] text-white font-mono text-[9px] font-black px-2 py-0.5 rounded shadow select-none">
                        {getQualityBadge(item.size)}
                      </div>

                      {/* Duration Badge (Bottom-Left) */}
                      <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white select-none">
                        {getDurationBadge(item)}
                      </div>

                      {/* Size Badge (Bottom-Right) */}
                      {item.size && (
                        <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white select-none">
                          {item.size}
                        </div>
                      )}

                      {/* Play overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/40 transition-colors duration-300">
                        <div className="p-2.5 rounded-full bg-white/20 border border-white/30 backdrop-blur-sm text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-115">
                          <Play className="w-4 h-4 fill-white text-white translate-x-0.5" />
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <h4 className="text-xs font-bold text-white leading-snug line-clamp-2 mt-3 mb-1 min-h-[32px] text-left group-hover:text-brand-primary transition-colors">
                      {item.title}
                    </h4>
                    <div className="text-[10px] text-slate-400 font-semibold mb-3 text-left">
                      {formatDateWithTime(item.watchedAt)}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 mt-auto">
                    <button
                      onClick={(e) => handleDownloadHistoryVideo(e, item)}
                      className="bg-[#10b981] hover:bg-emerald-600 text-white text-[11px] font-extrabold py-2 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer select-none btn-tactile"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                    <button
                      onClick={(e) => handleRemoveHistoryItem(e, item.id || item.videoId)}
                      className="bg-[#f43f5e] hover:bg-rose-600 text-white text-[11px] font-extrabold py-2 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer select-none btn-tactile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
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

export default History;

