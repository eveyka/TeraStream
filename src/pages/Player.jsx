import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoPlayer from '../components/VideoPlayer';
import GlassCard from '../components/GlassCard';
import api, { API_BASE_URL } from '../services/api';
import { ShieldAlert, Play, ArrowLeft, Loader2 } from 'lucide-react';

const Player = () => {
  const { isLoggedIn, isGuest } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const videoId = searchParams.get('id');
  const stateVideo = location.state?.video;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [video, setVideo] = useState(null);
  const [resumeProgress, setResumeProgress] = useState(0);

  const [anotherUrl, setAnotherUrl] = useState('');
  const [parseLoading, setParseLoading] = useState(false);
  const [parseError, setParseError] = useState(null);

  const handlePlayAnother = async () => {
    const url = anotherUrl.trim();
    if (!url) return;

    setParseLoading(true);
    setParseError(null);

    try {
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const newVideo = res.data.data;
        // Track play count
        await api.post('/video/play', { videoId: newVideo.id }).catch(() => {});
        setAnotherUrl('');
        // Navigate/reload page with new video ID
        navigate(`/player?id=${newVideo.id}`);
      } else {
        throw new Error('Parsing failed.');
      }
    } catch (err) {
      setParseError(err.response?.data?.message || err.message || 'Failed to parse TeraBox link.');
    } finally {
      setParseLoading(false);
    }
  };

  useEffect(() => {
    if (!videoId) {
      setError('Invalid video ID. Please check the link.');
      setLoading(false);
      return;
    }

    const loadHistoryOnly = async () => {
      try {
        const resHistory = await api.get('/history');
        if (resHistory.data.status === 'success') {
          const matchedItem = resHistory.data.data.find(item => item.id === videoId);
          if (matchedItem && matchedItem.progress > 0) {
            setResumeProgress(matchedItem.progress);
          }
        }
      } catch (_) {}
    };

    const loadVideoAndHistory = async () => {
      setError(null);

      // Instant Play: Use pre-resolved streamUrl if passed from HomeView/HistoryView and marked isFresh
      if (stateVideo && stateVideo.id === videoId && stateVideo.isFresh && (stateVideo.streamUrl || stateVideo.dlink)) {
        setVideo({
          ...stateVideo,
          streamUrl: stateVideo.streamUrl || stateVideo.dlink,
          proxyUrl: stateVideo.dlink || stateVideo.streamUrl
        });
        setLoading(false);
        if (isLoggedIn && !isGuest) {
          loadHistoryOnly();
        }
        return;
      }

      setLoading(true);
      try {
        // Fetch Video details
        const resDetail = await api.get(`/video/details?id=${videoId}`);
        if (resDetail.data.status === 'success') {
          const data = resDetail.data.data;
          // Use proxy URL as primary (Vercel/Cloudflare Worker), direct dlink as fallback
          setVideo({ 
            ...data, 
            streamUrl: data.streamUrl || data.dlink,
            proxyUrl: data.dlink || data.streamUrl
          });
        } else {
          throw new Error('Video details not found.');
        }

        // Fetch user resume progress if logged in
        if (isLoggedIn && !isGuest) {
          await loadHistoryOnly();
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch video details.');
      } finally {
        setLoading(false);
      }
    };

    loadVideoAndHistory();
  }, [videoId, isLoggedIn, isGuest, stateVideo]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full glow-overlay-purple filter blur-3xl opacity-10"></div>

      {/* Back button */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-sm font-semibold text-brand-muted hover:text-white transition-colors duration-200 w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Go Back</span>
      </button>

      {loading && (
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
          <span className="text-sm text-brand-muted font-semibold">Resolving stream URL...</span>
        </div>
      )}

      {error && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-12 flex flex-col items-center text-center gap-4" hover={false}>
          <ShieldAlert className="w-12 h-12 text-brand-error animate-bounce" />
          <h2 className="text-xl font-bold text-white">Playback Error</h2>
          <p className="text-sm text-brand-muted max-w-md">{error}</p>
          <button onClick={() => navigate('/home')} className="btn-primary py-2.5 px-6 text-sm mt-4">
            Go to Dashboard
          </button>
        </GlassCard>
      )}

      {!loading && !error && video && (
        <div className="flex flex-col gap-6">
          {/* Custom Video Player integration */}
          <VideoPlayer
            videoId={video.id}
            src={video.streamUrl}
            proxyUrl={video.proxyUrl}
            title={video.title}
            dlink={video.dlink}
            initialProgress={resumeProgress}
            hlsMasterUrl={video.hlsMasterUrl}
            size={video.size}
          />

          {/* Play Another Video Card */}
          <GlassCard className="flex flex-col gap-4 border-white/5 bg-white/5" hover={false}>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Play Another Video</h3>
              <p className="text-xs text-brand-muted">Paste another TeraBox share link to stream instantly on this page.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="https://terabox.com/s/..."
                value={anotherUrl}
                onChange={(e) => setAnotherUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handlePlayAnother()}
                className="flex-1 bg-black/40 text-sm text-white px-4 py-3 rounded-xl border border-white/10 focus:border-brand-primary/50 focus:outline-none transition-all duration-200"
              />
              <button
                onClick={handlePlayAnother}
                disabled={parseLoading}
                className="btn-primary py-3 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-sm min-w-[130px] disabled:opacity-50"
              >
                {parseLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Parsing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Stream</span>
                  </>
                )}
              </button>
            </div>
            {parseError && (
              <span className="text-xs text-brand-error font-semibold mt-1 bg-brand-error/10 border border-brand-error/20 p-3 rounded-lg">{parseError}</span>
            )}
          </GlassCard>

          {/* Guest Restrictions Info Banner */}
          {isGuest && (
            <div className="p-4 rounded-xl bg-brand-warning/10 border border-brand-warning/20 text-brand-warning text-xs flex items-center gap-2.5 mt-2">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>
                Registering saves your progress so you can resume watching. Guests cannot book playlists or track histories.
              </span>
            </div>
          )}

          {/* Extra Video Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
            <GlassCard className="md:col-span-2 flex flex-col gap-4" hover={false}>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">File Metadata</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col">
                  <span className="text-brand-muted text-xs">File Size</span>
                  <span className="text-white font-bold mt-1">{video.size}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-brand-muted text-xs">Views Count</span>
                  <span className="text-white font-bold mt-1">{video.viewsCount || 1} streams</span>
                </div>
                <div className="flex flex-col col-span-2">
                  <span className="text-brand-muted text-xs">Share Code</span>
                  <span className="text-white font-mono text-xs break-all mt-1 bg-black/30 p-2 rounded border border-white/5">{video.shortUrl}</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col gap-4 items-center justify-center text-center" hover={false}>
              <div className="p-3 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-brand-primary">
                <Play className="fill-brand-primary text-brand-primary w-8 h-8 translate-x-0.5" />
              </div>
              <h4 className="text-sm font-bold text-white">Proxy Buffer Active</h4>
              <p className="text-xs text-brand-muted leading-relaxed">
                Your connection is routed through a secure backend proxy to prevent caching issues.
              </p>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};

export default Player;
