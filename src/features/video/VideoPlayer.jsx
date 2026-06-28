import React, { useRef, useState, useEffect } from 'react';
import Hls from 'hls.js';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, 
  Settings, Download, Share2, Heart, HeartOff, CheckCircle2, Loader2, X, ExternalLink, Crown, Crop
} from 'lucide-react';

const VideoPlayer = ({ videoId, src, proxyUrl, title, dlink, initialProgress = 0, hlsMasterUrl, size, videoRef: externalVideoRef, hideActions = false, autoPlay = false, poster = "", rawUrl, shortUrl, fs_id, thumbnail, onPlayTracked, isMini = false, activeCookie = "", activeCookieServerName = "" }) => {
  const { isLoggedIn, isGuest, user, settings } = useAuth();
  const defaultVideoRef = useRef(null);
  const videoRef = externalVideoRef || defaultVideoRef;
  const abortControllerRef = useRef(null);
  const hasTrackedPlay = useRef(false);
  const hasRefreshedRef = useRef(false);
  const refreshRetryCount = useRef(0);

  // Reset tracking flag when video changes
  useEffect(() => {
    hasTrackedPlay.current = false;
    hasRefreshedRef.current = false;
    refreshRetryCount.current = 0;
  }, [videoId]);

  // Playback control states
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
  
  // Parallel downloader state variables
  const [showDlMenu, setShowDlMenu] = useState(false);
  const [showPlayerMenu, setShowPlayerMenu] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [dlProgress, setDlProgress] = useState(0);
  const [bufferedProgress, setBufferedProgress] = useState(0);
  const [isParallelActive, setIsParallelActive] = useState(false);
  const [dlError, setDlError] = useState(null);
  const [downloadSpeedText, setDownloadSpeedText] = useState('0 MB/s');

  // Video playback status
  const [videoError, setVideoError] = useState(null);
  const [videoLoading, setVideoLoading] = useState(true);
  // Fallback chain: directCdnSrc (final TeraBox CDN) → currentSrc (Worker proxy) → error
  const [currentSrc, setCurrentSrc] = useState(src);
  const [triedProxy, setTriedProxy] = useState(false);
  const [directCdnSrc, setDirectCdnSrc] = useState(null);  // Final CDN URL for bypass mode
  const [triedDirectCdn, setTriedDirectCdn] = useState(false); // true after direct CDN fails
  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hlsRef = useRef(null);
  const [hlsQualities, setHlsQualities] = useState([]);
  const [currentQuality, setCurrentQuality] = useState('auto');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [isHlsActive, setIsHlsActive] = useState(false);

  const [streamMode, setStreamMode] = useState('progressive');
  const [showPreviewWarning, setShowPreviewWarning] = useState(false);
  const [isRefreshingStream, setIsRefreshingStream] = useState(false);
  const [isZoomToFill, setIsZoomToFill] = useState(false);
  const [isHolding2x, setIsHolding2x] = useState(false);
  const holdTimerRef = useRef(null);
  
  const [currentActiveCookie, setCurrentActiveCookie] = useState(activeCookie || '');
  const [currentServerName, setCurrentServerName] = useState(activeCookieServerName || 'Server 01');
  const [isSpeedingUp, setIsSpeedingUp] = useState(false);

  useEffect(() => {
    setCurrentActiveCookie(activeCookie || '');
    setCurrentServerName(activeCookieServerName || 'Server 01');
  }, [activeCookie, activeCookieServerName, videoId]);

  // 10-Minute Premium Daily Trial & Guest Limits States
  const [trialExceeded, setTrialExceeded] = useState(false);
  const [trialTimeRemaining, setTrialTimeRemaining] = useState(600);
  const [trialClaimed, setTrialClaimed] = useState(false);
  const [guestLimitExceeded, setGuestLimitExceeded] = useState(false);

  // Enforced limits from system configuration settings
  const guestLimit = settings?.guestVideoLimit ?? 5;
  const userLimit = settings?.userVideoLimit ?? 100;
  const freeAccessActive = settings?.freeAccessActive ?? true;

  // Custom limit exceeded states
  const [userLimitExceeded, setUserLimitExceeded] = useState(false);
  const [guestLimitExceededVal, setGuestLimitExceededVal] = useState(false);
  const [guestWatchCount, setGuestWatchCount] = useState(0);

  const isFreeUser = user && user.role === 'user';
  const isGuestUser = !user || user.role === 'guest';
  const isPremiumOrAdmin = user && (user.role === 'premium' || user.role === 'admin');

  // If freeAccessActive is true, use counts limit, else use old trial limit
  const isBlocked = freeAccessActive
    ? (!isPremiumOrAdmin && (userLimitExceeded || guestLimitExceededVal))
    : (!isPremiumOrAdmin && (trialExceeded || (isFreeUser && !trialClaimed) || guestLimitExceeded));

  // Helper to get local date key (YYYY-MM-DD)
  const getLocalDateKey = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Check limits on load or when user/video changes
  useEffect(() => {
    const dateKey = getLocalDateKey();

    if (isPremiumOrAdmin) {
      setTrialExceeded(false);
      setTrialClaimed(true);
      setGuestLimitExceeded(false);
      setUserLimitExceeded(false);
      setGuestLimitExceededVal(false);
      return;
    }

    if (freeAccessActive) {
      setTrialExceeded(false);
      setGuestLimitExceeded(false);

      if (isFreeUser) {
        setGuestLimitExceededVal(false);
        let currentCount = user?.limitUsage?.count || 0;
        const lastReset = user?.limitUsage?.lastReset;
        const watchedIds = user?.limitUsage?.watchedVideoIds || [];
        const limitResetDays = settings?.limitResetDays || 1;

        if (lastReset) {
          const now = new Date();
          const lastResetDate = new Date(lastReset);
          const diffTime = Math.abs(now - lastResetDate);
          const diffDays = diffTime / (1000 * 60 * 60 * 24);
          if (diffDays >= limitResetDays) {
            currentCount = 0;
          }
        }

        const alreadyWatched = currentCount === 0 ? false : watchedIds.includes(videoId);

        if (currentCount >= userLimit && !alreadyWatched) {
          setUserLimitExceeded(true);
          if (videoRef.current) {
            videoRef.current.pause();
          }
          setIsPlaying(false);
        } else {
          setUserLimitExceeded(false);
        }
      }

      if (isGuestUser) {
        setUserLimitExceeded(false);
        if (videoId) {
          const guestWatchKey = `guest_played_videos_${dateKey}`;
          let watchedVideos = [];
          try {
            watchedVideos = JSON.parse(localStorage.getItem(guestWatchKey) || '[]');
          } catch (_) {}
          setGuestWatchCount(watchedVideos.length);

          const alreadyWatched = watchedVideos.includes(videoId);
          if (watchedVideos.length >= guestLimit && !alreadyWatched) {
            setGuestLimitExceededVal(true);
            if (videoRef.current) {
              videoRef.current.pause();
            }
            setIsPlaying(false);
          } else {
            setGuestLimitExceededVal(false);
            if (!alreadyWatched) {
              const updatedVideos = [...watchedVideos, videoId];
              localStorage.setItem(guestWatchKey, JSON.stringify(updatedVideos));
              setGuestWatchCount(updatedVideos.length);
            }
          }
        }
      }
    } else {
      // Wall-clock expiry based trial logic
      setUserLimitExceeded(false);
      setGuestLimitExceededVal(false);

      if (isFreeUser) {
        setGuestLimitExceeded(false);

        const expiresAt = parseInt(localStorage.getItem('trial_expires_at') || '0', 10);
        const claimed = expiresAt > 0;
        setTrialClaimed(claimed);

        if (!claimed) {
          setTrialExceeded(false);
          setTrialTimeRemaining(600);
        } else {
          const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
          setTrialTimeRemaining(remaining);
          if (remaining <= 0) {
            setTrialExceeded(true);
            if (videoRef.current) videoRef.current.pause();
            setIsPlaying(false);
          } else {
            setTrialExceeded(false);
          }
        }
      }

      if (isGuestUser) {
        setTrialExceeded(false);
        setTrialClaimed(false);

        if (videoId) {
          const guestWatchKey = `guest_played_videos_${dateKey}`;
          let watchedVideos = [];
          try {
            watchedVideos = JSON.parse(localStorage.getItem(guestWatchKey) || '[]');
          } catch (_) {}
          setGuestWatchCount(watchedVideos.length);

          if (watchedVideos.includes(videoId)) {
            setGuestLimitExceeded(false);
          } else {
            if (watchedVideos.length >= 5) {
              setGuestLimitExceeded(true);
              if (videoRef.current) videoRef.current.pause();
              setIsPlaying(false);
            } else {
              setGuestLimitExceeded(false);
              const updatedVideos = [...watchedVideos, videoId];
              localStorage.setItem(guestWatchKey, JSON.stringify(updatedVideos));
              setGuestWatchCount(updatedVideos.length);
            }
          }
        }
      }
    }
  }, [user, videoId, isPremiumOrAdmin, isFreeUser, isGuestUser, freeAccessActive, userLimit, guestLimit]);

  // Real-time wall-clock countdown ticker for trial (runs every second, does NOT require video playback)
  useEffect(() => {
    if (!isFreeUser || freeAccessActive) return;

    const tick = setInterval(() => {
      const expiresAt = parseInt(localStorage.getItem('trial_expires_at') || '0', 10);
      const claimed = expiresAt > 0;

      setTrialClaimed(claimed);

      if (!claimed) {
        setTrialTimeRemaining(600);
        setTrialExceeded(false);
        return;
      }

      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setTrialTimeRemaining(remaining);

      if (remaining <= 0) {
        if (!trialExceeded) {
          setTrialExceeded(true);
          if (videoRef.current) videoRef.current.pause();
          setIsPlaying(false);
        }
      } else {
        setTrialExceeded(false);
      }
    }, 1000);

    return () => clearInterval(tick);
  }, [isFreeUser, freeAccessActive, trialExceeded]);

  // Reset player when blocked to prevent buffering or background playback
  useEffect(() => {
    if (isBlocked) {
      setIsPlaying(false);
      setVideoLoading(false);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.removeAttribute('src');
        try {
          videoRef.current.load();
        } catch (err) {
          console.warn("Failed to load video element after clearing src:", err);
        }
      }
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      setIsHlsActive(false);
    }
  }, [isBlocked]);

  const handleClaimTrial = () => {
    // First claim: 10 min from now. Subsequent claims: add 24 hours to existing expiry.
    const existing = parseInt(localStorage.getItem('trial_expires_at') || '0', 10);
    const base = existing > Date.now() ? existing : Date.now();
    const newExpiry = existing > 0
      ? base + 24 * 60 * 60 * 1000   // add 24 h on re-claim
      : Date.now() + 10 * 60 * 1000; // first claim: 10 min
    localStorage.setItem('trial_expires_at', String(newExpiry));
    const remaining = Math.max(0, Math.floor((newExpiry - Date.now()) / 1000));
    setTrialClaimed(true);
    setTrialTimeRemaining(remaining);
    setTrialExceeded(false);
  };


  const startControlsTimer = () => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (!showSpeedMenu && !showQualityMenu && !showDlMenu && !showPlayerMenu) {
        setShowControls(false);
      }
    }, 5000); // 5 seconds minimum
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    if (isPlaying) {
      startControlsTimer();
    } else {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = null;
      }
    }
  };

  // Fullscreen change listeners to sync state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      ));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);
  useEffect(() => {
    if (videoRef.current && initialProgress > 0) {
      videoRef.current.currentTime = initialProgress;
    }
  }, [initialProgress]);

  // Sync currentSrc when src prop changes.
  // 1. Check localStorage for cached final CDN URL → instant replay for returning users.
  // 2. If not cached, fetch via ?mode=geturl → Worker resolves redirect chain.
  // 3. Save resolved URL to localStorage with expiry for future instant playback.
  useEffect(() => {
    if (src && src !== currentSrc) {
      setCurrentSrc(src);
      setDirectCdnSrc(null);
      setTriedDirectCdn(false);
      setVideoError(null);
      setVideoLoading(true);
      setTriedProxy(false);

      if (typeof src === 'string' && (src.includes('workers.dev') || src.includes('cloudflare'))) {
        // ── Step 1: Check localStorage cache ──────────────────────────────────
        // Key by videoId or fs_id (stable across sessions, unlike the signed token URL)
        const cacheKey = `ts_cdn_${fs_id || videoId || ''}`;
        try {
          const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
          if (cached?.finalUrl && cached?.expiresAt > Date.now() + 120_000) { // 2-min safety buffer
            console.log('[VideoPlayer] ⚡ Instant CDN URL from localStorage cache!');
            setDirectCdnSrc(cached.finalUrl);
            return; // No network call needed!
          }
        } catch {}

        // ── Step 2: Fetch final CDN URL from Worker ────────────────────────────
        const geturlEndpoint = src
          .replace(/&file_name=[^&]*/g, '')
          .replace(/\?token=/, '?mode=geturl&token=');
        
        fetch(geturlEndpoint, { cache: 'no-store' })
          .then(r => r.json())
          .then(data => {
            if (!data.error && data.finalUrl) {
              console.log('[VideoPlayer] Direct CDN URL resolved:', data.finalUrl.substring(0, 60) + '...', data.cached ? '(cached)' : '(fresh)');

              // ── Step 3: Save to localStorage with expiry ─────────────────────
              // Parse expires= timestamp from the CDN URL (TeraBox embeds it in query params)
              try {
                const expiresMatch = data.finalUrl.match(/[?&]expires=(\d+)/);
                const expiresAt = expiresMatch
                  ? parseInt(expiresMatch[1]) * 1000          // Unix seconds → ms
                  : Date.now() + 6 * 3600 * 1000;            // fallback: 6h
                if (cacheKey !== 'ts_cdn_') {
                  localStorage.setItem(cacheKey, JSON.stringify({ finalUrl: data.finalUrl, expiresAt }));
                }
              } catch {}

              setDirectCdnSrc(data.finalUrl);
            }
          })
          .catch(() => {
            // geturl failed — fall back to worker proxy (already set as currentSrc)
          });
      }
    }
  }, [src]);


  const handleRetryStream = async () => {
    setVideoError(null);
    setVideoLoading(true);
    setTriedProxy(false);
    hasRefreshedRef.current = true; // prevent infinite reload loops if details API itself fails continuously
    setIsRefreshingStream(true);

    try {
      console.log('[VideoPlayer] Retrying stream. Fetching fresh details from backend...');
      const resDetail = await api.get(`/video/details?id=${videoId}&forceRefresh=true`);
      if (resDetail.data.status === 'success' && resDetail.data.data) {
        const freshData = resDetail.data.data;
        const newSrc = freshData.streamUrl || freshData.dlink;
        console.log('[VideoPlayer] Retry: Successfully resolved fresh stream URL:', newSrc);
        setCurrentSrc(newSrc);
        setCurrentActiveCookie(freshData.activeCookie || '');
        setCurrentServerName(freshData.activeCookieServerName || 'Server 01');
        
        // Reset tracking flags so next error (if any) can auto-refresh once
        hasRefreshedRef.current = false;
        
        // Reload video element and play
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.load();
            videoRef.current.play()
              .then(() => {
                setIsPlaying(true);
                setIsRefreshingStream(false);
              })
              .catch(err => {
                console.warn('[VideoPlayer] Retry play failed:', err.message);
                setVideoError('Stream failed to load. Please try again.');
                setVideoLoading(false);
                setIsRefreshingStream(false);
              });
          }
        }, 100);
      } else {
        throw new Error('Failed to fetch details');
      }
    } catch (err) {
      console.error('[VideoPlayer] Retry failed:', err.message);
      setVideoError('Stream failed to load. The link may have expired. Please try again.');
      setVideoLoading(false);
      setIsPlaying(false);
      setIsRefreshingStream(false);
    }
  };

  const handleSpeedUp = async () => {
    if (isSpeedingUp || isBlocked || !videoId) return;
    setIsSpeedingUp(true);
    setIsRefreshingStream(true);

    try {
      console.log('[VideoPlayer] User requested speed-up. Requesting different cookie...');
      const currentTime = videoRef.current ? videoRef.current.currentTime : 0;
      
      const res = await api.get(`/video/details?id=${videoId}&forceRefresh=true&skipCookie=${currentActiveCookie}`);
      if (res.data.status === 'success' && res.data.data) {
        const freshData = res.data.data;
        const newSrc = freshData.streamUrl || freshData.dlink;
        console.log('[VideoPlayer] Speed Up: New stream URL resolved:', newSrc);
        
        setCurrentSrc(newSrc);
        setCurrentActiveCookie(freshData.activeCookie || '');
        setCurrentServerName(freshData.activeCookieServerName || 'Server 01');
        
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.load();
            videoRef.current.currentTime = currentTime;
            videoRef.current.play()
              .then(() => setIsPlaying(true))
              .catch(e => console.warn('[VideoPlayer] Play post speedup failed:', e));
          }
        }, 150);
      }
    } catch (err) {
      console.error('[VideoPlayer] Speed up request failed:', err.message);
    } finally {
      setIsSpeedingUp(false);
      setIsRefreshingStream(false);
    }
  };

  // Sync stream mode and reset warnings when HLS URL changes
  useEffect(() => {
    setStreamMode('progressive');
    setShowPreviewWarning(false);
  }, [hlsMasterUrl]);

  // Autoplay video as soon as the source URL loads (if autoPlay prop is true)
  // Use canplay event to avoid AbortError from interrupted load() calls
  useEffect(() => {
    if (isBlocked || !currentSrc || streamMode !== 'progressive') return;
    if (!autoPlay) {
      setVideoLoading(false);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const onCanPlay = () => {
      video.play()
        .then(() => {
          setIsPlaying(true);
          setVideoLoading(false);
        })
        .catch(e => {
          console.warn("Autoplay prevented, attempting muted fallback:", e.message);
          video.muted = true;
          setIsMuted(true);
          video.play()
            .then(() => { setIsPlaying(true); setVideoLoading(false); })
            .catch(err => {
              console.warn("Muted autoplay also prevented:", err.message);
              setIsPlaying(false);
              setVideoLoading(false);
            });
        });
    };

    video.addEventListener('canplay', onCanPlay, { once: true });
    return () => video.removeEventListener('canplay', onCanPlay);
  }, [currentSrc, streamMode, autoPlay, isBlocked]);

  // Auto-hide controls after 5s of playing inactivity (helps on mobile)
  useEffect(() => {
    if (isPlaying && showControls) {
      startControlsTimer();
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, showControls, showSpeedMenu, showQualityMenu, showDlMenu, showPlayerMenu]);

  // Sync volume with HTML5 video node
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Keyboard Shortcuts for desktop/laptop users
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in inputs, textareas or editable containers
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.isContentEditable
      ) {
        return;
      }

      if (!videoRef.current || isBlocked) return;

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'arrowleft':
          e.preventDefault();
          const prevTime = Math.max(0, videoRef.current.currentTime - 5);
          videoRef.current.currentTime = prevTime;
          setCurrentTime(prevTime);
          setDoubleTapFlash('backward');
          setTimeout(() => setDoubleTapFlash(null), 500);
          showControlsTemporarily();
          break;
        case 'arrowright':
          e.preventDefault();
          const nextTime = Math.min(videoRef.current.duration || 0, videoRef.current.currentTime + 5);
          videoRef.current.currentTime = nextTime;
          setCurrentTime(nextTime);
          setDoubleTapFlash('forward');
          setTimeout(() => setDoubleTapFlash(null), 500);
          showControlsTemporarily();
          break;
        case 'arrowup':
          e.preventDefault();
          setVolume(prev => {
            const nextVol = Math.min(1, prev + 0.1);
            setIsMuted(nextVol === 0);
            return nextVol;
          });
          showControlsTemporarily();
          break;
        case 'arrowdown':
          e.preventDefault();
          setVolume(prev => {
            const nextVol = Math.max(0, prev - 0.1);
            setIsMuted(nextVol === 0);
            return nextVol;
          });
          showControlsTemporarily();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          showControlsTemporarily();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isBlocked, isMuted, volume]);

  // Hook HLS.js for Multi-Quality HLS playlists
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isBlocked) {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      setIsHlsActive(false);
      return;
    }

    if (!hlsMasterUrl || streamMode === 'progressive') {
      setIsHlsActive(false);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      return;
    }

    // Destroy existing Hls instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      console.log("[VideoPlayer] Initializing HLS.js for:", hlsMasterUrl);
      setIsHlsActive(true);
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,           // VOD content — low latency mode causes more stalls on slow CDN
        backBufferLength: 120,           // Keep 2 min of back-buffer for smooth seeking
        maxBufferLength: 90,             // Pre-buffer up to 90s ahead
        maxMaxBufferLength: 180,         // Allow up to 180s buffer when bandwidth is available
        maxBufferSize: 120 * 1024 * 1024, // 120 MB max buffer in memory
        maxBufferHole: 0.5,              // Allow up to 0.5s holes before stalling
        startLevel: -1,                  // Auto start quality selection
        abrEwmaDefaultEstimate: 1500000, // Assume at least 1.5 Mbps
        progressive: true,               // Progressive loading for faster start
        levelLoadingMaxRetry: 4,         // Retry level loads
        manifestLoadingMaxRetry: 4,
        fragLoadingMaxRetry: 6           // Retry segment loads
      });
      hlsRef.current = hls;

      hls.loadSource(hlsMasterUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        console.log("[VideoPlayer] Manifest parsed. Levels:", data.levels);
        const qualities = data.levels.map((level, idx) => ({
          index: idx,
          name: level.name || `${level.height}p` || `Quality ${idx}`,
          height: level.height
        }));
        setHlsQualities(qualities);
        setVideoLoading(false);

        // Autoplay HLS once manifest is ready
        if (autoPlay) {
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                setIsPlaying(true);
              })
              .catch(e => {
                console.warn("HLS Autoplay prevented, attempting muted fallback:", e);
                video.muted = true;
                setIsMuted(true);
                video.play()
                  .then(() => {
                    setIsPlaying(true);
                  })
                  .catch(err => {
                    console.error("HLS muted autoplay also prevented:", err);
                    setIsPlaying(false);
                  });
              });
          }
        } else {
          setIsPlaying(false);
        }
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.log("[VideoPlayer] HLS network error. Retrying...");
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.log("[VideoPlayer] HLS media error. Recovering...");
              hls.recoverMediaError();
              break;
            default:
              console.warn("[VideoPlayer] HLS fatal error, falling back to progressive stream...");
              setIsHlsActive(false);
              setStreamMode('progressive');
              hls.destroy();
              hlsRef.current = null;
              break;
          }
        }
      });

      return () => {
        if (hlsRef.current) {
          hlsRef.current.destroy();
          hlsRef.current = null;
        }
      };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      console.log("[VideoPlayer] Loading HLS natively (Safari)...");
      setIsHlsActive(true);
      video.src = hlsMasterUrl;
      setVideoLoading(false);

      if (autoPlay) {
        video.play().then(() => {
          setIsPlaying(true);
        }).catch(e => {
          console.warn("Native HLS Autoplay prevented, attempting muted fallback:", e);
          video.muted = true;
          setIsMuted(true);
          video.play().then(() => {
            setIsPlaying(true);
          }).catch(err => {
            console.error("Native HLS muted autoplay also prevented:", err);
            setIsPlaying(false);
          });
        });
      } else {
        setIsPlaying(false);
      }
    } else {
      console.log("[VideoPlayer] HLS not supported. Loading progressive stream...");
      setIsHlsActive(false);
      setStreamMode('progressive');
    }
  }, [hlsMasterUrl, src, streamMode, isBlocked]);

  const handleQualityChange = (qualityIndex) => {
    if (!hlsRef.current) return;
    
    if (qualityIndex === 'auto') {
      hlsRef.current.currentLevel = -1; // -1 = Auto
      setCurrentQuality('auto');
    } else {
      hlsRef.current.currentLevel = parseInt(qualityIndex);
      const level = hlsRef.current.levels[qualityIndex];
      setCurrentQuality(level.name || `${level.height}p`);
    }
    setShowQualityMenu(false);
  };

  // Verify if video is in favorites — uses isFavorited prop passed from Home (no extra API call)
  useEffect(() => {
    // isFavorited is already set by the parent (Home.jsx) from cached favorites
    // No API call needed here
  }, [videoId, isLoggedIn, isGuest]);

  // Periodically send watch progress to history API
  // Throttled to every 30 seconds to minimize Firestore writes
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
    }, 30000); // Every 30s instead of 5s = 6x fewer Firestore writes

    return () => clearInterval(interval);
  }, [isPlaying, videoId, isLoggedIn, isGuest]);


  const togglePlay = () => {
    if (isBlocked) return;
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(e => console.warn(e));
    }
    setIsPlaying(!isPlaying);
  };

  // Single/Double click detection
  // Single click  → toggle controls (show/hide)
  // Double click  → toggle play/pause + flash ripple
  const clickTimerRef = useRef(null);
  const [doubleTapFlash, setDoubleTapFlash] = useState(null); // null | 'forward' | 'backward'

  const handlePlayerClick = (e) => {
    if (isBlocked || !videoRef.current) return;

    // Get click position relative to player container
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const isRightSide = clickX > rect.width / 2;

    if (clickTimerRef.current) {
      // ── Double click detected ──────────────────────────────────────────
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;

      // Skip 5 seconds
      const current = videoRef.current.currentTime;
      if (isRightSide) {
        // Skip forward
        videoRef.current.currentTime = Math.min(videoRef.current.duration || 0, current + 5);
        setDoubleTapFlash('forward');
      } else {
        // Skip backward
        videoRef.current.currentTime = Math.max(0, current - 5);
        setDoubleTapFlash('backward');
      }

      setTimeout(() => setDoubleTapFlash(null), 500);
    } else {
      // ── Single click: wait 220ms to see if another click comes ─────────
      clickTimerRef.current = setTimeout(() => {
        clickTimerRef.current = null;
        setShowControls(prev => {
          if (prev) {
            // Hide instantly
            setShowSpeedMenu(false);
            setShowQualityMenu(false);
            if (controlsTimeoutRef.current) {
              clearTimeout(controlsTimeoutRef.current);
              controlsTimeoutRef.current = null;
            }
            return false;
          } else {
            // Show and start auto-hide timer if playing
            if (videoRef.current && !videoRef.current.paused) {
              startControlsTimer();
            }
            return true;
          }
        });
      }, 220);
    }
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    showControlsTemporarily();
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 || isBlocked || !videoRef.current) return;
    // Don't trigger speed-up if tapping interactive child elements (like buttons, range inputs, etc.)
    if (e.target.closest('.bottom-controls') || e.target.closest('button') || e.target.closest('input')) return;

    holdTimerRef.current = setTimeout(() => {
      if (videoRef.current && isPlaying) {
        videoRef.current.playbackRate = 2;
        setIsHolding2x(true);
        showControlsTemporarily();
      }
    }, 450);
  };

  const handlePointerUp = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (isHolding2x) {
      if (videoRef.current) {
        videoRef.current.playbackRate = playbackSpeed;
      }
      setIsHolding2x(false);
      showControlsTemporarily();
    }
  };

  const handleProgress = () => {
    const video = videoRef.current;
    if (video && video.duration > 0) {
      const buffered = video.buffered;
      if (buffered.length > 0) {
        const time = video.currentTime;
        let activeBufferedEnd = 0;
        for (let i = 0; i < buffered.length; i++) {
          if (buffered.start(i) <= time && time <= buffered.end(i)) {
            activeBufferedEnd = buffered.end(i);
            break;
          }
        }
        if (activeBufferedEnd === 0) {
          activeBufferedEnd = buffered.end(buffered.length - 1);
        }
        setBufferedProgress((activeBufferedEnd / video.duration) * 100);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
      handleProgress();

      if (time >= 2 && !hasTrackedPlay.current) {
        hasTrackedPlay.current = true;
        api.post('/video/play', {
          videoId,
          title,
          size,
          rawUrl,
          shortUrl,
          fs_id,
          thumbnail
        }).then((res) => {
          if (res.data.status === 'success' && onPlayTracked) {
            onPlayTracked(res.data.earnedCoin, res.data.coins, res.data.limitUsage);
          }
        }).catch((err) => {
          console.error("Failed to track play after 2s:", err);
        });
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      setDuration(dur);
      
      // If HLS duration is <= 35s preview on a large file, show preview warning
      const isLargeFile = size && typeof size === 'string' && (size.includes('MB') || size.includes('GB'));
      if (isHlsActive && dur > 0 && dur <= 35 && isLargeFile) {
        setShowPreviewWarning(true);
      } else {
        setShowPreviewWarning(false);
      }
    }
  };

  const handleStreamModeChange = (mode) => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setStreamMode(mode);
      setShowPreviewWarning(false);
      
      // Auto-seek and resume play on next canplay event
      const onSeekReady = () => {
        if (videoRef.current) {
          videoRef.current.currentTime = time;
          videoRef.current.play().catch(e => console.warn(e));
          videoRef.current.removeEventListener('canplay', onSeekReady);
        }
      };
      
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.addEventListener('canplay', onSeekReady);
        }
      }, 100);
    } else {
      setStreamMode(mode);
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
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.mozFullScreenElement && !document.msFullscreenElement) {
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) { /* Safari */
        container.webkitRequestFullscreen();
      } else if (container.msRequestFullscreen) { /* IE11 */
        container.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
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
        await api.post('/favorites/add', { 
          videoId,
          title,
          size,
          rawUrl,
          shortUrl,
          fs_id,
          thumbnail
        });
        setIsFavorited(true);
      }
    } catch (_) {}
  };

  const startParallelDownload = async () => {
    setShowDlMenu(false);
    setIsParallelActive(true);
    setDlProgress(0);
    setDownloadSpeedText('0 MB/s');
    setDlError(null);
    setDownloading(true);

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    try {
      // 1. Call download route on backend
      await api.post('/video/download', { videoId });

      // 2. Fetch HEAD to verify range support and get size (with retry logic)
      let sizeRes = null;
      let sizeAttempts = 3;
      let sizeDelay = 1000;

      while (sizeAttempts > 0) {
        try {
          sizeRes = await fetch(src, {
            headers: { Range: 'bytes=0-0' },
            signal
          });
          if (sizeRes.ok || sizeRes.status === 206) {
            break;
          }
          throw new Error(`Server status ${sizeRes.status}`);
        } catch (err) {
          sizeAttempts--;
          if (sizeAttempts === 0) {
            throw new Error(`Size query failed: ${err.message}`);
          }
          console.warn(`Parallel download size query failed. Retrying in ${sizeDelay}ms...`, err);
          await new Promise(resolve => setTimeout(resolve, sizeDelay));
          sizeDelay *= 2;
        }
      }

      if (!sizeRes.ok && sizeRes.status !== 206) {
        throw new Error("Parallel download not supported by this server.");
      }

      const contentRange = sizeRes.headers.get('Content-Range') || sizeRes.headers.get('content-range');
      if (!contentRange) {
        throw new Error("Connection does not support range requests.");
      }

      const totalSize = parseInt(contentRange.split('/')[1]);
      if (isNaN(totalSize) || totalSize <= 0) {
        throw new Error("Unable to determine file size.");
      }

      // Check size: If > 1.2 GB, auto-fallback to standard streaming download
      if (totalSize > 1.2 * 1024 * 1024 * 1024) {
        console.warn("File is too large for parallel download RAM. Falling back to standard download...");
        triggerRegularDownload();
        setIsParallelActive(false);
        setDownloading(false);
        return;
      }

      // 3. Setup threads
      const numChunks = totalSize > 400 * 1024 * 1024 ? 6 : 4; // 6 threads for files >400MB
      const chunkSize = Math.ceil(totalSize / numChunks);
      const threadProgress = Array(numChunks).fill(0);
      
      const startTime = Date.now();

      const updateProgress = () => {
        const totalDownloaded = threadProgress.reduce((a, b) => a + b, 0);
        const percent = Math.min(99, Math.floor((totalDownloaded / totalSize) * 100));
        setDlProgress(percent);

        // Calculate speed
        const elapsedSeconds = (Date.now() - startTime) / 1000;
        if (elapsedSeconds > 0.5) {
          const bytesPerSec = totalDownloaded / elapsedSeconds;
          const mbPerSec = (bytesPerSec / (1024 * 1024)).toFixed(1);
          setDownloadSpeedText(`${mbPerSec} MB/s`);
        }
      };

      const downloadChunk = async (index) => {
        const startByte = index * chunkSize;
        const endByte = Math.min(totalSize - 1, (index + 1) * chunkSize - 1);

        let attempts = 3;
        let delay = 1000;

        while (attempts > 0) {
          try {
            const res = await fetch(src, {
              headers: { Range: `bytes=${startByte}-${endByte}` },
              signal
            });

            if (!res.ok && res.status !== 206 && res.status !== 200) {
              throw new Error(`Server status ${res.status}`);
            }

            const reader = res.body.getReader();
            const chunkBuffer = new Uint8Array(endByte - startByte + 1);
            let offset = 0;

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              chunkBuffer.set(value, offset);
              offset += value.length;
              
              threadProgress[index] = offset;
              updateProgress();
            }

            return chunkBuffer;
          } catch (err) {
            attempts--;
            if (attempts === 0) {
              throw new Error(`Thread ${index + 1} failed: ${err.message}`);
            }
            console.warn(`Thread ${index + 1} connection dropped. Retrying in ${delay}ms...`, err);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
          }
        }
      };

      // Run parallel requests
      const downloadPromises = Array.from({ length: numChunks }, (_, i) => downloadChunk(i));
      const results = await Promise.all(downloadPromises);

      // Merge buffers
      setDlProgress(100);
      setDownloadSpeedText('Saving file...');
      
      const finalBuffer = new Uint8Array(totalSize);
      let mergeOffset = 0;
      for (const buffer of results) {
        finalBuffer.set(buffer, mergeOffset);
        mergeOffset += buffer.length;
      }

      // Trigger save
      const blob = new Blob([finalBuffer], { type: 'video/mp4' });
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(blob);
      downloadLink.download = title;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(downloadLink.href);

      // Success cleanup
      setTimeout(() => {
        setIsParallelActive(false);
        setDownloading(false);
      }, 1500);

    } catch (err) {
      if (err.name === 'AbortError') {
        console.log("Download aborted by user.");
      } else {
        setDlError(err.message || "Parallel download failed.");
        console.error(err);
      }
      setTimeout(() => {
        setIsParallelActive(false);
        setDownloading(false);
      }, 3000);
    }
  };

  const cancelParallelDownload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsParallelActive(false);
    setDownloading(false);
  };

  const triggerRegularDownload = async () => {
    setShowDlMenu(false);
    setDownloading(true);
    try {
      await api.post('/video/download', { videoId });
      const linkNode = document.createElement('a');
      // Append download=true query parameter to trigger Content-Disposition attachment headers on backend proxy
      linkNode.href = `${src}&download=true`;
      linkNode.setAttribute('download', title);
      document.body.appendChild(linkNode);
      linkNode.click();
      document.body.removeChild(linkNode);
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

  const trackExternalPlay = async () => {
    setShowPlayerMenu(false);
    try {
      await api.post('/video/play', { 
        videoId,
        title,
        size,
        rawUrl,
        shortUrl,
        fs_id,
        thumbnail
      });
    } catch (err) {
      console.error("Failed to track external play:", err);
    }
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
      <div 
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={handlePlayerClick}
        className={`relative group overflow-hidden bg-black flex items-center justify-center transition-all duration-300 ${
          isFullscreen 
            ? 'w-screen h-screen rounded-none border-none z-50' 
            : 'rounded-2xl border border-white/10 aspect-video w-full glass-panel'
        }`}
      >
        <video
          ref={videoRef}
          src={isBlocked || isHlsActive ? undefined : (directCdnSrc && !triedDirectCdn ? directCdnSrc : currentSrc)}
          className={`w-full h-full cursor-pointer transition-all duration-300 ${
            isZoomToFill ? 'object-cover' : 'object-contain'
          }`}
          onTimeUpdate={handleTimeUpdate}
          onProgress={handleProgress}
          onLoadedMetadata={handleLoadedMetadata}
          onCanPlay={() => {
            setVideoLoading(false);
            setVideoError(null);
            if (autoPlay && !isBlocked) {
              videoRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(e => {
                  console.warn("[VideoPlayer] Autoplay prevented on canplay, attempting muted fallback:", e.message);
                  videoRef.current.muted = true;
                  setIsMuted(true);
                  videoRef.current.play()
                    .then(() => setIsPlaying(true))
                    .catch(err => console.error("[VideoPlayer] Muted autoplay also prevented on canplay:", err.message));
                });
            }
          }}
          onWaiting={() => setVideoLoading(true)}
          onPlaying={() => setVideoLoading(false)}
          onPlay={() => {
            if (isBlocked) {
              if (videoRef.current) videoRef.current.pause();
              setIsPlaying(false);
            } else {
              setIsPlaying(true);
            }
          }}
          onPause={() => setIsPlaying(false)}
          onError={async (e) => {
            const vid = e.target;
            const errCode = vid.error?.code;
            console.error('[VideoPlayer] Video error code:', errCode, vid.error?.message);

            // ── Step 0: Direct CDN fallback ──────────────────────────────────────
            // If we were playing from the resolved CDN URL and it failed (CORS / expired),
            // silently fall back to the Worker proxy URL without counting as a retry.
            if (directCdnSrc && !triedDirectCdn) {
              console.warn('[VideoPlayer] Direct CDN failed — falling back to Worker proxy.');
              setTriedDirectCdn(true);
              setDirectCdnSrc(null);
              return; // Video element will re-render with currentSrc (worker proxy)
            }

            // Max 2 automatic refresh retries to prevent infinite loops
            const MAX_AUTO_RETRIES = 2;
            if (refreshRetryCount.current < MAX_AUTO_RETRIES) {
              const attempt = refreshRetryCount.current + 1;

              refreshRetryCount.current = attempt;
              hasRefreshedRef.current = true;

              console.warn(`[VideoPlayer] Stream failed (attempt ${attempt}/${MAX_AUTO_RETRIES}). Fetching fresh link from backend...`);
              setVideoLoading(true);
              setVideoError(null);
              setIsRefreshingStream(true);

              try {
                const resDetail = await api.get(`/video/details?id=${videoId}&forceRefresh=true`);
                if (resDetail.data.status === 'success' && resDetail.data.data) {
                  const freshData = resDetail.data.data;
                  const newSrc = freshData.streamUrl || freshData.dlink;
                  console.log(`[VideoPlayer] Successfully resolved fresh stream URL (attempt ${attempt}):`, newSrc);
            // Reset proxy fallback state each retry
                  setTriedProxy(false);
                  setVideoError(null);

                  // Set new source — canplay event will handle autoplay
                  setCurrentSrc(newSrc);
                  setCurrentActiveCookie(freshData.activeCookie || '');
                  setCurrentServerName(freshData.activeCookieServerName || 'Server 01');

                  // Give React time to update src prop, then reload
                  setTimeout(() => {
                    if (videoRef.current) {
                      videoRef.current.load();
                    }
                    setIsRefreshingStream(false);
                  }, 150);
                  return;
                } else {
                  throw new Error(resDetail.data.message || 'Backend returned no data');
                }
              } catch (refreshErr) {
                console.error(`[VideoPlayer] Failed to refresh stream link (attempt ${attempt}):`, refreshErr.message);
                setIsRefreshingStream(false);
                // Fall through to show error if both retries exhausted
                if (refreshRetryCount.current < MAX_AUTO_RETRIES) return;
              }
            }

            // All retries exhausted — show final error
            console.error('[VideoPlayer] All retry attempts exhausted. Showing error state.');
            setVideoError('Video stream unavailable. The TeraBox link may have expired. Please go back and paste the link again.');
            setVideoLoading(false);
            setIsPlaying(false);
          }}
          preload={isBlocked ? "none" : "auto"}
          autoPlay={isBlocked ? false : autoPlay}
          poster=""
          playsInline
        />

        {/* Double-tap flash ripple overlay — shows skip indicators */}
        {doubleTapFlash && (
          <div className={`absolute top-0 bottom-0 w-1/2 flex items-center justify-center pointer-events-none z-20 transition-all duration-300 ${
            doubleTapFlash === 'forward' ? 'right-0 bg-gradient-to-l from-white/10 to-transparent' : 'left-0 bg-gradient-to-r from-white/10 to-transparent'
          }`}>
            <div className="flex flex-col items-center gap-1 bg-black/50 px-4 py-2.5 rounded-2xl border border-white/5 backdrop-blur-sm animate-ping-once">
              <span className="text-white text-base font-black tracking-wide select-none">
                {doubleTapFlash === 'forward' ? '▶▶' : '◀◀'}
              </span>
              <span className="text-[10px] text-white/80 font-black uppercase tracking-wider select-none">
                {doubleTapFlash === 'forward' ? '+5 Sec' : '-5 Sec'}
              </span>
            </div>
          </div>
        )}

        {/* Top Title & Server Info Overlay */}
        <div className={`absolute top-0 left-0 w-full bg-gradient-to-b from-black/80 to-transparent p-4 flex items-center justify-between transition-all duration-300 ease-out z-10 transform ${
          showControls && !isBlocked && !isMini ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}>
          {/* Video Title on Top Left */}
          <span className="text-white text-[11px] md:text-sm font-extrabold truncate max-w-[70%] drop-shadow-md">
            {title || 'Resolving video file...'}
          </span>
          
          {/* Active Server Badge on Top Right */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] md:text-xs font-black text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-2.5 py-1 rounded-md shadow-lg backdrop-blur-md flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary"></span>
              <span>{currentServerName || 'Server 01'}</span>
            </span>
          </div>
        </div>

        {/* Buffering / Loading Spinner & Skeleton Overlay */}
        {videoLoading && !videoError && !isBlocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 pointer-events-none z-10 p-4">
            {/* Pulsating Glassmorphic Grid lines (skeleton design) */}
            {!isMini && (
              <div className="absolute inset-0 flex flex-col justify-between p-6 opacity-35 animate-pulse">
                <div className="flex justify-between items-center w-full">
                  <div className="h-6 w-32 bg-white/15 rounded-md" />
                  <div className="h-6 w-16 bg-white/15 rounded-md" />
                </div>
                <div className="w-full flex flex-col gap-3">
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-transparent via-white/20 to-transparent w-1/3 animate-shimmer" style={{ animationDuration: '1.5s' }} />
                  </div>
                  <div className="flex justify-between w-full">
                    <div className="h-3 w-16 bg-white/10 rounded-md" />
                    <div className="h-3 w-16 bg-white/10 rounded-md" />
                  </div>
                </div>
              </div>
            )}
            
            <div className="relative flex items-center justify-center z-10">
              <div className={`${isMini ? 'w-8 h-8 border-2' : 'w-14 h-14 border-4'} border-white/10 border-t-brand-primary rounded-full animate-spin`} />
              {!isMini && <div className="absolute w-10 h-10 rounded-full bg-brand-primary/20 animate-ping" />}
            </div>
            {!isMini && (
              <span className="text-[9px] font-extrabold text-brand-primary tracking-widest bg-brand-primary/10 border border-brand-primary/20 px-4 py-1.5 rounded-full uppercase z-10 shadow-lg shadow-brand-primary/5 animate-pulse">
                {triedProxy ? '🔄 Restoring Stream...' : '⚡ Buffering stream...'}
              </span>
            )}
          </div>
        )}

        {/* Centered Play/Pause Button Overlay (Toggles with control visibility) */}
        {!videoLoading && !videoError && !isBlocked && !isMini && (
          <div className={`absolute inset-0 flex items-center justify-center -translate-y-3.5 md:translate-y-0 pointer-events-none z-10 transition-all duration-300 ${
            showControls ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              className="pointer-events-auto w-16 h-16 rounded-full bg-black/40 hover:bg-black/60 active:bg-brand-primary/20 backdrop-blur-md border border-white/10 hover:border-white/20 text-white flex items-center justify-center shadow-2xl active:scale-90 hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-white text-white" />
              ) : (
                <Play className="w-7 h-7 fill-white text-white ml-1" />
              )}
            </button>
          </div>
        )}

        {/* Error Overlay */}
        {videoError && (
          <div onClick={e => e.stopPropagation()} className="absolute inset-0 flex items-center justify-center bg-black/85 z-20 p-3 md:p-6 animate-in fade-in duration-300">
            <div className={`bg-[#18181b]/95 backdrop-blur-md border border-white/10 ${isMini ? 'p-2.5 rounded-xl gap-2' : 'p-4 md:p-6 rounded-2xl gap-3 md:gap-4'} w-full max-w-[90%] md:max-w-md flex flex-col items-center text-center shadow-2xl`}>
              {!isMini && (
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-brand-error/15 border border-brand-error/30 flex items-center justify-center text-brand-error shrink-0 animate-bounce">
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M5.07 19H19a2 2 0 001.73-3L13.73 4a2 2 0 00-3.46 0L3.27 16A2 2 0 005.07 19z" />
                  </svg>
                </div>
              )}
              <div className="flex flex-col gap-1 max-h-[80px] md:max-h-none overflow-y-auto w-full">
                <p className="text-white font-extrabold text-[10px] md:text-sm leading-snug">{videoError}</p>
                {!isMini && <p className="text-brand-muted text-[9px] md:text-[10px] font-semibold">Please check your network or try reloading the stream.</p>}
              </div>
              <button
                onClick={handleRetryStream}
                className={`w-full bg-brand-primary hover:bg-brand-primary/80 active:scale-95 text-white font-black transition-all duration-150 cursor-pointer shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-1.5 ${isMini ? 'py-1.5 rounded-lg text-[9px]' : 'py-2.5 md:py-3 rounded-xl text-xs'}`}
              >
                <RotateCcw className={isMini ? "w-2.5 h-2.5" : "w-3.5 h-3.5"} />
                <span>Retry Playback</span>
              </button>
            </div>
          </div>
        )}

        {/* Stream Refreshing Status Toast overlay */}
        {isRefreshingStream && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/85 backdrop-blur-md border border-brand-primary/30 px-4 py-2.5 rounded-xl flex items-center gap-2.5 shadow-2xl z-30 animate-pulse">
            <Loader2 className="w-4 h-4 text-brand-primary animate-spin" />
            <span className="text-[10px] md:text-xs font-black text-white whitespace-nowrap">
              🔄 Refreshing expired stream link...
            </span>
          </div>
        )}

        {/* 2X Speed Indicator overlay */}
        {isHolding2x && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md border border-white/10 px-4.5 py-2.5 rounded-full flex items-center gap-1.5 shadow-2xl z-30 animate-pulse">
            <span className="text-white text-[10px] md:text-xs font-black tracking-widest uppercase select-none">
              ⏩ 2X Speed Active
            </span>
          </div>
        )}

        {/* Guest Preview Warning Banner */}
        {showPreviewWarning && (
          <div onClick={e => e.stopPropagation()} className="absolute top-4 left-4 right-4 bg-amber-500/95 hover:bg-amber-500 text-black font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-between shadow-2xl backdrop-blur-md z-20 transition-all border border-amber-400/30">
            <div className="flex items-center gap-2">
              <span className="text-sm">⚠️</span>
              <span>TeraBox guest preview (30s). Switch to Normal Mode to play full video.</span>
            </div>
            <button 
              onClick={() => handleStreamModeChange('progressive')}
              className="bg-black text-white font-bold px-3.5 py-1.5 rounded-lg hover:bg-slate-800 transition-colors text-[10px]"
            >
              Switch to Normal Mode
            </button>
          </div>
        )}

        {/* Trial Limit Overlay */}
        {!freeAccessActive && trialExceeded && (
          <div onClick={e => e.stopPropagation()} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-3 md:gap-5 z-40 text-center px-4 md:px-6 animate-in fade-in zoom-in-95 duration-300 select-none">
            {!isMini && (
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/10 animate-bounce">
                <Crown className="w-5 h-5 md:w-7 md:h-7 fill-amber-500" />
              </div>
            )}
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-xs md:text-md font-extrabold text-white">Daily 10-Min Free Trial Exceeded</h3>
              {!isMini && (
                <p className="text-[10px] md:text-[11px] text-zinc-400 font-semibold leading-relaxed">
                  You have watched your 10 minutes of free premium content for today. Upgrade to a premium plan for unlimited direct streaming and Cloudflare R2 backup features!
                </p>
              )}
            </div>
            <button
              onClick={() => {
                window.location.href = '/buy-premium';
              }}
              className={`bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-lg shadow-amber-500/10 ${isMini ? 'px-4 py-2 rounded-lg text-[9px]' : 'px-6 py-3 rounded-xl text-xs mt-2'}`}
            >
              Get Unlimited Premium Access
            </button>
          </div>
        )}

        {/* Trial Not Claimed Overlay */}
        {!freeAccessActive && isFreeUser && !trialClaimed && !trialExceeded && (
          <div onClick={e => e.stopPropagation()} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-3 md:gap-5 z-40 text-center px-4 md:px-6 animate-in fade-in zoom-in-95 duration-300 select-none">
            {!isMini && (
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/10">
                <Crown className="w-5 h-5 md:w-7 md:h-7 fill-amber-500 text-amber-500" />
              </div>
            )}
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-xs md:text-md font-extrabold text-white">Claim Daily 10-Min Free Trial</h3>
              {!isMini && (
                <p className="text-[10px] md:text-[11px] text-zinc-400 font-semibold leading-relaxed">
                  Claim your daily 10 minutes of free premium video playback. You can watch any videos up to 10 minutes for free everyday!
                </p>
              )}
            </div>
            <button
              onClick={handleClaimTrial}
              className={`bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-lg shadow-amber-500/10 ${isMini ? 'px-4 py-2 rounded-lg text-[9px]' : 'px-6 py-3 rounded-xl text-xs mt-2'}`}
            >
              Claim 10 Min Free Now
            </button>
          </div>
        )}

        {/* Guest Limit Exceeded Overlay (Old Mode) */}
        {!freeAccessActive && isGuestUser && guestLimitExceeded && (
          <div onClick={e => e.stopPropagation()} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-3 md:gap-5 z-40 text-center px-4 md:px-6 animate-in fade-in zoom-in-95 duration-300 select-none">
            {!isMini && (
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shadow-lg shadow-red-500/10 animate-pulse">
                <Crown className="w-5 h-5 md:w-7 md:h-7 fill-red-500 text-red-500" />
              </div>
            )}
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-xs md:text-md font-extrabold text-white">Daily 5 Video Limit Reached</h3>
              {!isMini && (
                <p className="text-[10px] md:text-[11px] text-zinc-400 font-semibold leading-relaxed">
                  Unregistered guest users can only watch up to 5 videos daily. Register a free account to claim a 10-minute premium trial daily, or purchase premium for unlimited access!
                </p>
              )}
            </div>
            <div className="flex flex-row gap-2 mt-1">
              <button
                onClick={() => {
                  window.location.href = '/login';
                }}
                className={`bg-white hover:bg-zinc-200 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-md ${isMini ? 'px-3 py-1.5 rounded-lg text-[9px]' : 'px-5 py-3 rounded-xl text-xs'}`}
              >
                Login / Register
              </button>
              <button
                onClick={() => {
                  window.location.href = '/buy-premium';
                }}
                className={`bg-amber-500 hover:bg-amber-600 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-lg shadow-amber-500/10 ${isMini ? 'px-3 py-1.5 rounded-lg text-[9px]' : 'px-5 py-3 rounded-xl text-xs'}`}
              >
                Buy Premium
              </button>
            </div>
          </div>
        )}

        {/* Count Limit Exceeded Overlay for Free Users (New Mode) */}
        {freeAccessActive && isFreeUser && userLimitExceeded && (
          <div onClick={e => e.stopPropagation()} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-3 md:gap-5 z-40 text-center px-4 md:px-6 animate-in fade-in zoom-in-95 duration-300 select-none">
            {!isMini && (
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/10 animate-bounce">
                <Crown className="w-5 h-5 md:w-7 md:h-7 fill-amber-500" />
              </div>
            )}
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-xs md:text-md font-extrabold text-white">Daily Free Video Limit Exceeded</h3>
              {!isMini && (
                <p className="text-[10px] md:text-[11px] text-zinc-400 font-semibold leading-relaxed">
                  You have reached your limit of {userLimit} free videos for today. Upgrade to a premium plan for unlimited direct streaming and parallel downloading!
                </p>
              )}
            </div>
            <button
              onClick={() => {
                window.location.href = '/buy-premium';
              }}
              className={`bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-lg shadow-amber-500/10 ${isMini ? 'px-4 py-2 rounded-lg text-[9px]' : 'px-6 py-3 rounded-xl text-xs mt-2'}`}
            >
              Get Unlimited Premium Access
            </button>
          </div>
        )}

        {/* Count Limit Exceeded Overlay for Guest Users (New Mode) */}
        {freeAccessActive && isGuestUser && guestLimitExceededVal && (
          <div onClick={e => e.stopPropagation()} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center gap-3 md:gap-5 z-40 text-center px-4 md:px-6 animate-in fade-in zoom-in-95 duration-300 select-none">
            {!isMini && (
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shadow-lg shadow-red-500/10 animate-pulse">
                <Crown className="w-5 h-5 md:w-7 md:h-7 fill-red-500 text-red-500" />
              </div>
            )}
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-xs md:text-md font-extrabold text-white">Daily {guestLimit} Video Limit Reached</h3>
              {!isMini && (
                <p className="text-[10px] md:text-[11px] text-zinc-400 font-semibold leading-relaxed">
                  Guest users can only watch up to {guestLimit} videos per period. Register a free account for a higher daily limit, or purchase premium for unlimited access!
                </p>
              )}
            </div>
            <div className="flex flex-row gap-2 mt-1">
              <button
                onClick={() => {
                  window.location.href = '/login';
                }}
                className={`bg-white hover:bg-zinc-200 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-md ${isMini ? 'px-3 py-1.5 rounded-lg text-[9px]' : 'px-5 py-3 rounded-xl text-xs'}`}
              >
                Login / Register
              </button>
              <button
                onClick={() => {
                  window.location.href = '/buy-premium';
                }}
                className={`bg-amber-500 hover:bg-amber-600 text-black font-extrabold transition-all duration-150 cursor-pointer shadow-lg shadow-amber-500/10 ${isMini ? 'px-3 py-1.5 rounded-lg text-[9px]' : 'px-5 py-3 rounded-xl text-xs'}`}
              >
                Buy Premium
              </button>
            </div>
          </div>
        )}

        {/* Video Overlay controls */}
        <div onClick={e => e.stopPropagation()} className={`bottom-controls absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 md:p-4 flex flex-col gap-2 md:gap-3 transition-all duration-300 ease-out transform ${
          showControls && !isBlocked && !isMini ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}>
          
          {/* Progress bar */}
          <div className="flex items-center gap-3 w-full">
            <span className="text-xs font-semibold text-white/80">{formatTime(currentTime)}</span>

            <div className="relative flex-1 group/progress h-5 flex items-center">
              {/* Visual Bars Container */}
              <div className="absolute left-0 right-0 h-1 group-hover/progress:h-2 rounded-full bg-white/20 overflow-hidden transition-all duration-150">
                {/* Buffered Progress Bar */}
                <div 
                  className="absolute top-0 left-0 h-full bg-white/30 transition-all duration-300"
                  style={{ width: `${bufferedProgress}%` }}
                />
                {/* Played Progress Bar */}
                <div 
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                />
              </div>

              {/* Slider Knob */}
              <div 
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-lg shadow-cyan-500/50 scale-0 group-hover/progress:scale-100 active:scale-125 transition-transform duration-150 pointer-events-none"
                style={{ 
                  left: `${(currentTime / (duration || 1)) * 100}%` 
                }}
              />

              {/* Invisible native range input to capture input clicks/drags */}
              <input
                type="range"
                min={0}
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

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
                  className="hidden md:block w-0 opacity-0 group-hover/volume:w-16 group-hover/volume:opacity-100 group-focus-within/volume:w-16 group-focus-within/volume:opacity-100 h-1 rounded bg-white/20 accent-brand-primary transition-all duration-300 focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 md:gap-4 relative">

              {/* Stream Mode Switcher (Fast HLS / Normal MP4) */}
              {hlsMasterUrl && (
                <button 
                  onClick={() => handleStreamModeChange(streamMode === 'fast' ? 'progressive' : 'fast')} 
                  className="text-white hover:text-brand-primary transition-colors flex items-center gap-1 text-[10px] md:text-xs font-bold bg-white/10 px-1.5 py-0.5 md:px-2.5 md:py-1 rounded-md"
                  title="Toggle Stream Mode: Fast (HLS) vs Normal (MP4)"
                >
                  <span>{streamMode === 'fast' ? '⚡ Fast' : '🔗 Normal'}</span>
                </button>
              )}

              {/* Quality resolution selector */}
              {isHlsActive && hlsQualities.length > 0 && (
                <div className="relative">
                  <button 
                    onClick={() => {
                      setShowQualityMenu(!showQualityMenu);
                      setShowSpeedMenu(false);
                    }} 
                    className="text-white hover:text-brand-primary transition-colors flex items-center gap-1 text-[10px] md:text-xs font-bold bg-white/10 px-1.5 py-0.5 md:px-2.5 md:py-1 rounded-md"
                  >
                    <Settings className="w-3.5 h-3.5 opacity-80" />
                    <span>{currentQuality === 'auto' ? 'Auto' : currentQuality}</span>
                  </button>

                  {/* Quality Menu */}
                  {showQualityMenu && (
                    <div className="absolute bottom-10 right-0 bg-slate-900/95 border border-white/10 rounded-xl p-2 flex flex-col gap-1 w-28 backdrop-blur-md z-30 shadow-2xl">
                      <button
                        onClick={() => handleQualityChange('auto')}
                        className={`text-xs text-left px-2 py-1 rounded-md hover:bg-brand-primary hover:text-white transition-colors ${
                          currentQuality === 'auto' ? 'bg-brand-primary/20 text-brand-primary font-bold' : 'text-white/80'
                        }`}
                      >
                        Auto (Adapt)
                      </button>
                      {hlsQualities.map(q => (
                        <button
                          key={q.index}
                          onClick={() => handleQualityChange(q.index)}
                          className={`text-xs text-left px-2 py-1 rounded-md hover:bg-brand-primary hover:text-white transition-colors ${
                            currentQuality === q.name ? 'bg-brand-primary/20 text-brand-primary font-bold' : 'text-white/80'
                          }`}
                        >
                          {q.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Speed Up Button (Switch Server/Cookie) */}
              <button
                onClick={handleSpeedUp}
                disabled={isSpeedingUp}
                className="text-white hover:text-brand-primary transition-colors flex items-center gap-1 text-[9px] md:text-xs font-black bg-brand-primary/15 border border-brand-primary/20 px-1.5 py-0.5 md:px-2 md:py-1 rounded-md"
                title="Switch server/cookie to speed up video streaming"
              >
                {isSpeedingUp ? (
                  <Loader2 className="w-3 h-3 animate-spin text-brand-primary" />
                ) : (
                  <span className="text-brand-primary">⚡ Speed Up</span>
                )}
              </button>

              {/* Speed Controller */}
              <button 
                onClick={() => {
                  setShowSpeedMenu(!showSpeedMenu);
                  setShowQualityMenu(false);
                }} 
                className="text-white hover:text-brand-primary transition-colors flex items-center gap-1 text-[10px] md:text-xs font-bold bg-white/10 px-1.5 py-0.5 md:px-2 md:py-1 rounded-md"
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

              {/* Aspect Ratio Toggle (Fit vs Stretch) */}
              <button 
                onClick={() => setIsZoomToFill(!isZoomToFill)} 
                className="text-white hover:text-brand-primary transition-colors flex items-center"
                title={isZoomToFill ? "Fit to Screen (Original)" : "Stretch/Zoom to Fill"}
              >
                <Crop className={`w-5 h-5 ${isZoomToFill ? 'text-brand-primary animate-pulse' : 'text-white'}`} />
              </button>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="text-white hover:text-brand-primary transition-colors">
                <Maximize className="w-5 h-5" />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Under-player Actions Bar */}
      {!hideActions && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 glass-panel rounded-2xl border border-white/5">
        <div className="flex flex-col text-left">
          <h2 className="text-lg font-bold text-white line-clamp-1">{title || 'Resolving video file...'}</h2>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-brand-muted">
            <span>TeraStream Secure Proxy Playback</span>
            {freeAccessActive && !isPremiumOrAdmin && (
              <>
                <span>•</span>
                <span className="text-brand-primary font-bold">
                  {isFreeUser 
                    ? `Watched: ${user?.limitUsage?.count || 0} / ${userLimit} videos`
                    : `Guest watched: ${guestWatchCount} / ${guestLimit} videos`
                  }
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
          {/* Favorites Button */}
          {isLoggedIn && !isGuest && (
            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 w-full sm:w-auto ${
                isFavorited 
                  ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary hover:bg-brand-primary/20' 
                  : 'bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10'
              }`}
              title={isFavorited ? "Remove from Favorites" : "Add to Favorites"}
            >
              {isFavorited ? <Heart className="w-5 h-5 fill-brand-primary text-brand-primary" /> : <Heart className="w-5 h-5" />}
              <span className="sm:hidden">Favorite</span>
            </button>
          )}

          {/* Share Button */}
          <button
            onClick={handleShare}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 w-full sm:w-auto ${
              copiedLink 
                ? 'bg-brand-success/15 border-brand-success/30 text-brand-success' 
                : 'bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10'
            }`}
          >
            {copiedLink ? <CheckCircle2 className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
            <span>{copiedLink ? 'Copied!' : 'Share'}</span>
          </button>

          {/* External Media Player Selector dropdown */}
          <div className="relative w-full sm:w-auto">
            <button
              onClick={() => {
                setShowPlayerMenu(!showPlayerMenu);
                setShowDlMenu(false);
              }}
              className="p-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 bg-white/5 border-white/10 text-brand-muted hover:text-white hover:bg-white/10 w-full"
              title="Play in External Media Player"
            >
              <ExternalLink className="w-5 h-5" />
              <span>Play in App</span>
            </button>

            {showPlayerMenu && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 mb-2 z-30 bg-slate-900 border border-white/10 rounded-2xl p-2.5 flex flex-col gap-1.5 w-64 backdrop-blur-lg shadow-2xl">
                <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider px-2 py-1">Open in External Player</div>
                
                <a
                  href={`vlc://${src}`}
                  onClick={trackExternalPlay}
                  className="flex flex-col text-left p-2 rounded-xl hover:bg-brand-primary/10 hover:text-brand-primary transition-colors group"
                >
                  <span className="text-xs font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5">
                    <span>VLC Media Player</span>
                    <span className="bg-brand-primary/20 text-brand-primary text-[8px] font-bold px-1.5 py-0.5 rounded-full">PC/Mobile</span>
                  </span>
                  <span className="text-[10px] text-brand-muted group-hover:text-brand-primary/80 mt-0.5">Stream directly using VLC player</span>
                </a>

                <a
                  href={`intent:${src}#Intent;package=com.mxtech.videoplayer.ad;type=video/*;end`}
                  onClick={trackExternalPlay}
                  className="flex flex-col text-left p-2 rounded-xl hover:bg-brand-primary/10 hover:text-brand-primary transition-colors group"
                >
                  <span className="text-xs font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5">
                    <span>MX Player</span>
                    <span className="bg-brand-primary/20 text-brand-primary text-[8px] font-bold px-1.5 py-0.5 rounded-full">Android</span>
                  </span>
                  <span className="text-[10px] text-brand-muted group-hover:text-brand-primary/80 mt-0.5">Stream using MX Player (Free)</span>
                </a>

                <a
                  href={`intent:${src}#Intent;package=com.mxtech.videoplayer.pro;type=video/*;end`}
                  onClick={trackExternalPlay}
                  className="flex flex-col text-left p-2 rounded-xl hover:bg-brand-primary/10 hover:text-brand-primary transition-colors group"
                >
                  <span className="text-xs font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5">
                    <span>MX Player Pro</span>
                    <span className="bg-brand-primary/20 text-brand-primary text-[8px] font-bold px-1.5 py-0.5 rounded-full">Android</span>
                  </span>
                  <span className="text-[10px] text-brand-muted group-hover:text-brand-primary/80 mt-0.5">Stream using MX Player (Pro)</span>
                </a>

                <a
                  href={`potplayer://${src}`}
                  onClick={trackExternalPlay}
                  className="flex flex-col text-left p-2 rounded-xl hover:bg-brand-primary/10 hover:text-brand-primary transition-colors group"
                >
                  <span className="text-xs font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5">
                    <span>PotPlayer</span>
                    <span className="bg-brand-primary/20 text-brand-primary text-[8px] font-bold px-1.5 py-0.5 rounded-full">Windows</span>
                  </span>
                  <span className="text-[10px] text-brand-muted group-hover:text-brand-primary/80 mt-0.5">Stream using Daum PotPlayer on PC</span>
                </a>
              </div>
            )}
          </div>

          {/* Download Button with Dropdown Options */}
          <div className={`relative w-full sm:w-auto ${isLoggedIn && !isGuest ? 'col-span-1' : 'col-span-2'} sm:col-span-1`}>
            <button
              onClick={() => {
                setShowDlMenu(!showDlMenu);
                setShowPlayerMenu(false);
              }}
              disabled={downloading}
              className="btn-primary py-3 px-5 text-sm font-semibold shadow-brand-primary/10 flex items-center justify-center gap-2 w-full"
            >
              <Download className="w-5 h-5" />
              <span>{downloading ? 'Downloading...' : 'Download'}</span>
            </button>

            {/* Dropdown Menu */}
            {showDlMenu && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 mb-2 z-30 bg-slate-900 border border-white/10 rounded-2xl p-2.5 flex flex-col gap-1.5 w-64 backdrop-blur-lg shadow-2xl">
                <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider px-2 py-1">Select Download Mode</div>
                
                <button
                  onClick={startParallelDownload}
                  className="flex flex-col text-left p-2 rounded-xl hover:bg-brand-primary/10 hover:text-brand-primary transition-colors group"
                >
                  <span className="text-xs font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5">
                    <span>Super Fast Download</span>
                    <span className="bg-brand-primary/20 text-brand-primary text-[8px] font-bold px-1.5 py-0.5 rounded-full">10x</span>
                  </span>
                  <span className="text-[10px] text-brand-muted group-hover:text-brand-primary/80 mt-0.5">Parallel range channels (Recommended)</span>
                </button>

                <button
                  onClick={triggerRegularDownload}
                  className="flex flex-col text-left p-2 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <span className="text-xs font-bold text-white">Standard Download</span>
                  <span className="text-[10px] text-brand-muted mt-0.5">Single channel stream connection</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Parallel Download Overlay Modal */}
      {isParallelActive && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 p-6 rounded-2xl flex flex-col gap-5 items-center relative text-center shadow-2xl">
            
            {/* Header / Title */}
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-black text-white flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 text-brand-primary animate-spin" />
                <span>Parallel Fast Downloader</span>
              </h3>
              <p className="text-xs text-brand-muted max-w-[280px] leading-relaxed mx-auto mt-1">
                Splitting file into parallel download threads for 10x speeds. Please keep this tab open.
              </p>
            </div>

            {/* Progress Bar */}
            {dlError ? (
              <div className="text-brand-error text-sm font-semibold">{dlError}</div>
            ) : (
              <div className="w-full flex flex-col gap-2 items-center">
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5 relative mt-2">
                  <div 
                    className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full transition-all duration-300"
                    style={{ width: `${dlProgress}%` }}
                  ></div>
                </div>
                
                <div className="flex justify-between w-full text-xs font-bold px-1 mt-1">
                  <span className="text-white">{dlProgress}% Completed</span>
                  <span className="text-brand-primary">{downloadSpeedText}</span>
                </div>
              </div>
            )}

            {/* Cancel Button */}
            <button
              onClick={cancelParallelDownload}
              className="mt-2 w-full py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-brand-error hover:border-brand-error/20 text-brand-muted text-xs font-bold transition-all duration-200"
            >
              Cancel Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
