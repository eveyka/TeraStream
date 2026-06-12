import React, { useRef, useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, 
  Settings, Download, Share2, Heart, HeartOff, CheckCircle2 
} from 'lucide-react';

const VideoPlayer = ({ videoId, src, title, dlink, initialProgress = 0 }) => {
  const { isLoggedIn, isGuest } = useAuth();
  const videoRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Set initial seek if resume progress exists
  useEffect(() => {
    if (videoRef.current && initialProgress > 0) {
      videoRef.current.currentTime = initialProgress;
    }
  }, [initialProgress]);

  // Sync volume with HTML5 video node
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Verify if video is in favorites
  useEffect(() => {
    const checkFavoriteStatus = async () => {
      if (isLoggedIn && !isGuest && videoId) {
        try {
          const res = await api.get('/favorites');
          if (res.data.status === 'success') {
            const list = res.data.data;
            const found = list.some(item => item.id === videoId);
            setIsFavorited(found);
          }
        } catch (_) {}
      }
    };
    checkFavoriteStatus();
  }, [videoId, isLoggedIn, isGuest]);

  // Periodically send watch progress to history API (every 5 seconds)
  useEffect(() => {
    if (!isLoggedIn || isGuest || !videoId || !isPlaying) return;

    const interval = setInterval(async () => {
      if (videoRef.current) {
        const time = Math.floor(videoRef.current.currentTime);
        const dur = Math.floor(videoRef.current.duration);
        if (time > 0 && dur > 0) {
          try {
            await api.post('/history/add', {
              videoId,
              progress: time,
              duration: dur
            });
          } catch (_) {}
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isPlaying, videoId, isLoggedIn, isGuest]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(e => console.warn(e));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      } else if (videoRef.current.webkitRequestFullscreen) { /* Safari */
        videoRef.current.webkitRequestFullscreen();
      } else if (videoRef.current.msRequestFullscreen) { /* IE11 */
        videoRef.current.msRequestFullscreen();
      }
    }
  };

  const toggleFavorite = async () => {
    if (!isLoggedIn || isGuest) return;
    try {
      if (isFavorited) {
        await api.delete('/favorites/remove', { data: { videoId } });
        setIsFavorited(false);
      } else {
        await api.post('/favorites/add', { videoId });
        setIsFavorited(true);
      }
    } catch (_) {}
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      // Registers download task on backend and returns link
      const res = await api.post('/video/download', { videoId });
      if (res.data.status === 'success') {
        // Open proxy stream URL as download link to bypass cookie restriction
        const downloadUrl = src;
        const linkNode = document.createElement('a');
        linkNode.href = downloadUrl;
        linkNode.setAttribute('download', title);
        linkNode.setAttribute('target', '_blank');
        document.body.appendChild(linkNode);
        linkNode.click();
        document.body.removeChild(linkNode);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = () => {
    const playUrl = `${window.location.origin}/player?id=${videoId}`;
    navigator.clipboard.writeText(playUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Premium custom player container */}
      <div className="relative group rounded-2xl overflow-hidden glass-panel border border-white/10 bg-black aspect-video flex items-center justify-center">
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-contain cursor-pointer"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onClick={togglePlay}
          preload="auto"
          playsInline
        />

        {/* Video Overlay controls */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 flex flex-col gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          
          {/* Progress bar */}
          <div className="flex items-center gap-3 w-full">
            <span className="text-xs font-semibold text-white/80">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer bg-white/20 accent-brand-primary focus:outline-none"
            />
            <span className="text-xs font-semibold text-white/80">{formatTime(duration)}</span>
          </div>

          {/* Lower controls bar */}
          <div className="flex items-center justify-between w-full">
            
            <div className="flex items-center gap-4">
              {/* Play / Pause */}
              <button onClick={togglePlay} className="text-white hover:text-brand-primary transition-colors">
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
              </button>

              {/* Volume */}
              <div className="flex items-center gap-2 group/volume">
                <button onClick={toggleMute} className="text-white hover:text-brand-primary transition-colors">
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1 rounded bg-white/20 accent-white transition-all duration-300"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 relative">
              {/* Speed Controller */}
              <button 
                onClick={() => setShowSpeedMenu(!showSpeedMenu)} 
                className="text-white hover:text-brand-primary transition-colors flex items-center gap-1 text-xs font-bold bg-white/10 px-2 py-1 rounded-md"
              >
                <Settings className="w-4 h-4" />
                <span>{playbackSpeed}x</span>
              </button>

              {/* Speed Menu */}
              {showSpeedMenu && (
                <div className="absolute bottom-10 right-10 bg-slate-900/90 border border-white/10 rounded-xl p-2 flex flex-col gap-1 w-24 backdrop-blur-md">
                  {[0.5, 1, 1.25, 1.5, 2].map(speed => (
                    <button
                      key={speed}
                      onClick={() => handleSpeedChange(speed)}
                      className={`text-xs text-left px-2 py-1 rounded-md hover:bg-brand-primary hover:text-white transition-colors ${
                        playbackSpeed === speed ? 'bg-brand-primary/20 text-brand-primary' : 'text-white/80'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              )}

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="text-white hover:text-brand-primary transition-colors">
                <Maximize className="w-5 h-5" />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Under-player Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 glass-panel rounded-2xl border border-white/5">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-white line-clamp-1">{title || 'Resolving video file...'}</h2>
          <span className="text-xs text-brand-muted">TeraStream Secure Proxy Playback</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Favorites Button */}
          {isLoggedIn && !isGuest && (
            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-xl border transition-all duration-200 ${
                isFavorited 
                  ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary hover:bg-brand-primary/20' 
                  : 'bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10'
              }`}
              title={isFavorited ? "Remove from Favorites" : "Add to Favorites"}
            >
              {isFavorited ? <Heart className="w-5 h-5 fill-brand-primary" /> : <Heart className="w-5 h-5" />}
            </button>
          )}

          {/* Share Button */}
          <button
            onClick={handleShare}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 ${
              copiedLink 
                ? 'bg-brand-success/15 border-brand-success/30 text-brand-success' 
                : 'bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10'
            }`}
          >
            {copiedLink ? <CheckCircle2 className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
            <span>{copiedLink ? 'Copied!' : 'Share'}</span>
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="btn-primary py-3 px-5 text-sm font-semibold shadow-brand-primary/10 flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            <span>{downloading ? 'Downloading...' : 'Download'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
