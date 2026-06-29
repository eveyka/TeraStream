import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { Download, CheckCircle, Clock, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatSize } from '../utils/formatters';

const Downloads = () => {
  const { isLoggedIn, isGuest } = useAuth();
  const navigate = useNavigate();
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isGuest) return;

    const fetchDownloads = async () => {
      setLoading(true);
      try {
        const res = await api.get('/video/downloads');
        if (res.data.status === 'success') {
          setDownloads(res.data.data);
        }
      } catch (_) {
        setDownloads([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDownloads();
  }, [isGuest]);

  const handleClear = async (id) => {
    try {
      await api.delete(`/video/downloads/${id}`);
      setDownloads(prev => prev.filter(dl => dl.id !== id));
    } catch (_) {
      // Still update UI on error
      setDownloads(prev => prev.filter(dl => dl.id !== id));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:px-6 md:py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 glow-overlay-pink filter blur-3xl opacity-10"></div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-3xl font-black text-white">Downloads Tracking</h1>
          <p className="text-sm text-brand-muted">View your current download queue and historical tasks</p>
        </div>
        <Download className="w-8 h-8 text-brand-primary" />
      </div>

      {isGuest ? (
        <GlassCard className="text-center py-12 flex flex-col items-center gap-4 border-brand-warning/20 bg-brand-warning/5" hover={false}>
          <Clock className="w-12 h-12 text-brand-warning" />
          <h2 className="text-lg font-bold text-white">Guest Account Limit</h2>
          <p className="text-sm text-brand-muted max-w-sm">
            Guest users cannot save or track downloads history. Log in to monitor parallel cloud downloads.
          </p>
          <button onClick={() => navigate('/login')} className="btn-primary py-2 px-5 text-sm mt-2">
            Login Now
          </button>
        </GlassCard>
      ) : (
        <div className="flex flex-col gap-4">
          {downloads.length === 0 ? (
            <GlassCard className="text-center py-16 text-brand-muted" hover={false}>
              No downloads recorded. Paste a link on the dashboard to generate direct links.
            </GlassCard>
          ) : (
            downloads.map((dl) => (
              <GlassCard key={dl.id} className="flex items-center justify-between gap-3 border border-white/5 p-3 md:p-5" hover={false}>
                <div className="flex items-center gap-2.5 md:gap-4 min-w-0 flex-1">
                  <div className={`p-2 md:p-3 rounded-xl flex-shrink-0 ${
                    dl.status === 'completed' 
                      ? 'bg-brand-success/10 text-brand-success' 
                      : 'bg-brand-primary/10 text-brand-primary animate-pulse'
                  }`}>
                    <Download className="w-5 h-5 md:w-6 h-6" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="text-xs md:text-sm font-bold text-white truncate max-w-[140px] sm:max-w-[400px]">{dl.title}</h3>
                    <div className="flex items-center gap-2 mt-1 text-[10px] md:text-xs text-brand-muted">
                      <span>{formatSize(dl.size)}</span>
                      <span>&bull;</span>
                      <span>{new Date(dl.downloadedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 md:gap-6 flex-shrink-0">
                  {dl.status === 'completed' ? (
                    <div className="flex items-center gap-1.5 text-brand-success text-[10px] md:text-xs font-bold bg-brand-success/10 border border-brand-success/20 px-2 py-1 md:px-3 md:py-1.5 rounded-lg">
                      <CheckCircle className="w-3.5 h-3.5 md:w-4 h-4" />
                      <span className="hidden sm:inline">Completed</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-end gap-1 w-20 sm:w-32">
                      <div className="flex justify-between w-full text-[9px] md:text-[10px] font-bold text-brand-primary">
                        <span>Active</span>
                        <span>{dl.progress}%</span>
                      </div>
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-primary" style={{ width: `${dl.progress}%` }}></div>
                      </div>
                    </div>
                  )}

                  <button 
                    onClick={() => handleClear(dl.id)}
                    className="p-2 rounded-lg md:rounded-xl bg-white/5 hover:bg-white/10 text-brand-muted hover:text-brand-error transition-colors"
                  >
                    <Trash2 className="w-4 h-4 md:w-4.5 md:h-4.5" />
                  </button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Downloads;
