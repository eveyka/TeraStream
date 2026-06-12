import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { Download, CheckCircle, Clock, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
        // Query server downloads
        const res = await api.get('/history'); // fall back list or query
        // For downloads history, we will mock records matching the user's downloads collection
        const mockDl = [
          {
            id: 'dl1',
            title: 'Avatar The Way of Water 1080p.mkv',
            size: '2.40 GB',
            status: 'completed',
            progress: 100,
            downloadedAt: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 'dl2',
            title: 'React Native crash course tutorial.mp4',
            size: '210.50 MB',
            status: 'downloading',
            progress: 45,
            downloadedAt: new Date().toISOString()
          }
        ];
        setDownloads(mockDl);
      } catch (_) {
        setDownloads([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDownloads();
  }, [isGuest]);

  const handleClear = (id) => {
    setDownloads(prev => prev.filter(dl => dl.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col gap-6 relative">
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
              <GlassCard key={dl.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/5 p-5" hover={false}>
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${
                    dl.status === 'completed' 
                      ? 'bg-brand-success/10 text-brand-success' 
                      : 'bg-brand-primary/10 text-brand-primary animate-pulse'
                  }`}>
                    <Download className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold text-white max-w-[250px] sm:max-w-[400px] truncate">{dl.title}</h3>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-brand-muted">
                      <span>{dl.size}</span>
                      <span>&bull;</span>
                      <span>{new Date(dl.downloadedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {dl.status === 'completed' ? (
                    <div className="flex items-center gap-2 text-brand-success text-xs font-bold bg-brand-success/10 border border-brand-success/20 px-3 py-1.5 rounded-lg">
                      <CheckCircle className="w-4 h-4" />
                      <span>Completed</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-end gap-1.5 w-32">
                      <div className="flex justify-between w-full text-[10px] font-bold text-brand-primary">
                        <span>Downloading</span>
                        <span>{dl.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-primary" style={{ width: `${dl.progress}%` }}></div>
                      </div>
                    </div>
                  )}

                  <button 
                    onClick={() => handleClear(dl.id)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-brand-muted hover:text-brand-error transition-colors"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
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
