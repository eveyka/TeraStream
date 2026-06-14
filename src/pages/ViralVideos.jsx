import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Search, Play, Bookmark, Download, Share2, Flag,
  TrendingUp, Flame, Clock, Star, Eye, RefreshCw, X,
  Filter, ChevronDown, Box
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// ─── Tabs config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: 'trending', label: 'Trending',  icon: TrendingUp },
  { id: 'foryou',   label: 'For You',   icon: Star },
  { id: 'popular',  label: 'Popular',   icon: Flame },
  { id: 'recent',   label: 'Recent',    icon: Clock },
];

// ─── Quality badge helper ───────────────────────────────────────────────────────
function qualityBadge(title = '', size = '') {
  const t = (title + ' ' + size).toUpperCase();
  if (t.includes('4K') || t.includes('2160')) return { label: '4K',    color: '#ec4899' };
  if (t.includes('1080'))                      return { label: '1080P', color: '#8b5cf6' };
  if (t.includes('720'))                       return { label: '720P',  color: '#06b6d4' };
  if (t.includes('480'))                       return { label: '480P',  color: '#10b981' };
  if (t.includes('360'))                       return { label: '360P',  color: '#f59e0b' };
  return { label: 'HD', color: '#94a3b8' };
}

// ─── Sort helper ────────────────────────────────────────────────────────────────
function sortVideos(videos, tab) {
  const arr = [...videos];
  if (tab === 'popular')  return arr.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
  if (tab === 'recent')   return arr.sort((a, b) => {
    const tA = a.parsedAt?._seconds ? a.parsedAt._seconds * 1000 : new Date(a.parsedAt).getTime();
    const tB = b.parsedAt?._seconds ? b.parsedAt._seconds * 1000 : new Date(b.parsedAt).getTime();
    return tB - tA;
  });
  if (tab === 'foryou')   return arr.sort(() => Math.random() - 0.5);
  // trending = recently parsed + high views
  return arr.sort((a, b) => ((b.viewsCount || 0) * 0.6 + (b.parsedAt?._seconds || 0) * 0.001) -
                             ((a.viewsCount || 0) * 0.6 + (a.parsedAt?._seconds || 0) * 0.001));
}

// ─── Skeleton card ───────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="flex flex-col gap-0 rounded-xl overflow-hidden border border-white/5 bg-white/[0.03] animate-pulse">
    <div className="aspect-video bg-white/10" />
    <div className="p-3 flex flex-col gap-2">
      <div className="h-3 bg-white/10 rounded w-full" />
      <div className="h-3 bg-white/10 rounded w-3/4" />
      <div className="flex gap-2 mt-1">
        <div className="h-7 bg-white/5 rounded flex-1" />
        <div className="h-7 bg-white/5 rounded flex-1" />
        <div className="h-7 bg-white/5 rounded flex-1" />
      </div>
    </div>
  </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────────
const ViralVideos = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [videos, setVideos]       = useState([]);
  const [searchQuery, setQuery]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [activeTab, setActiveTab] = useState('trending');
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef(null);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/video/search?order=parsedAt');
      if (res.data.status === 'success') setVideos(res.data.data);
    } catch (err) {
      setError('Failed to load videos. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVideos(); }, []);
  useEffect(() => {
    if (showSearch) searchRef.current?.focus();
  }, [showSearch]);

  const playVideo = (video) => {
    api.post('/video/play', { videoId: video.id }).catch(() => {});
    navigate(`/player?id=${video.id}`, { state: { video } });
  };

  const handleDownload = (e, video) => {
    e.stopPropagation();
    api.post('/video/play', { videoId: video.id }).catch(() => {});
    navigate(`/downloads`);
  };

  const handleBookmark = (e, video) => {
    e.stopPropagation();
    api.post('/favorites/add', { videoId: video.id }).catch(() => {});
  };

  const handleShare = (e, video) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({ title: video.title, url: window.location.origin + `/player?id=${video.id}` }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.origin + `/player?id=${video.id}`).catch(() => {});
    }
  };

  // Filter + sort
  const filtered = sortVideos(
    videos.filter(v => (v.title || '').toLowerCase().includes(searchQuery.toLowerCase())),
    activeTab
  );

  const formatViews = (n = 0) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000)    return (n / 1000).toFixed(1) + 'k';
    return String(n);
  };

  const formatDate = (parsedAt) => {
    if (!parsedAt) return '';
    const d = new Date(parsedAt._seconds ? parsedAt._seconds * 1000 : parsedAt);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div style={{ background: '#0a0b0f', minHeight: '100vh' }}>
      {/* ── Top Bar ── */}
      <div
        style={{
          background: 'rgba(10,11,15,0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          position: 'sticky', top: 0, zIndex: 30,
        }}
        className="px-4 md:px-8 py-3 flex items-center gap-4"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            style={{ background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', borderRadius: 10 }}
            className="p-2 flex items-center justify-center"
          >
            <Box className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-black text-base tracking-tight hidden sm:block">
            Tera<span style={{ color: '#ec4899' }}>Box</span> Videos
          </span>
        </div>

        {/* Search bar */}
        <div className="flex-1 relative">
          {showSearch ? (
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-white/40 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search videos..."
                className="flex-1 bg-transparent text-sm text-white placeholder-white/30 outline-none"
              />
              {searchQuery && (
                <button onClick={() => setQuery('')}>
                  <X className="w-4 h-4 text-white/40 hover:text-white" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowSearch(true)}
              className="w-full flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white/40 hover:bg-white/8 transition-all"
            >
              <Search className="w-4 h-4" />
              <span>Search videos...</span>
            </button>
          )}
        </div>

        {/* Refresh */}
        <button
          onClick={fetchVideos}
          disabled={loading}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/8 text-white/50 hover:text-white transition-all shrink-0"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-pink-400' : ''}`} />
        </button>
      </div>

      {/* ── Tab Filters ── */}
      <div
        style={{ background: 'rgba(10,11,15,0.9)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        className="px-4 md:px-8 py-0 sticky top-[57px] z-20"
      >
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-2.5">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={active ? {
                  background: 'linear-gradient(135deg,rgba(236,72,153,0.15),rgba(139,92,246,0.15))',
                  border: '1px solid rgba(236,72,153,0.35)',
                  color: '#fff',
                } : {
                  background: 'transparent',
                  border: '1px solid transparent',
                  color: 'rgba(255,255,255,0.4)',
                }}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 shrink-0 hover:text-white"
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-pink-400' : ''}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="px-4 md:px-8 py-5">
        {/* Section heading */}
        <div className="flex items-center gap-3 mb-5">
          <div style={{ width: 3, height: 22, background: 'linear-gradient(180deg,#ec4899,#8b5cf6)', borderRadius: 9 }} />
          <h2 className="text-base font-black text-white">
            {TABS.find(t => t.id === activeTab)?.label === 'Trending' ? 'All Trending' :
             `All ${TABS.find(t => t.id === activeTab)?.label}`}
          </h2>
          {!loading && (
            <span className="text-xs text-white/30 font-semibold ml-auto">
              {filtered.length} video{filtered.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {loading
            ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
            : filtered.length === 0
            ? (
              <div className="col-span-full flex flex-col items-center justify-center py-24 gap-4">
                <Box className="w-14 h-14 text-white/10" />
                <p className="text-white/30 text-sm font-semibold">
                  {searchQuery ? 'No videos match your search.' : 'No videos found.'}
                </p>
              </div>
            )
            : filtered.map(video => {
              const badge = qualityBadge(video.title, video.size);
              return (
                <VideoCard
                  key={video.id}
                  video={video}
                  badge={badge}
                  onPlay={() => playVideo(video)}
                  onBookmark={e => handleBookmark(e, video)}
                  onDownload={e => handleDownload(e, video)}
                  onShare={e => handleShare(e, video)}
                  formatViews={formatViews}
                  formatDate={formatDate}
                />
              );
            })
          }
        </div>
      </div>
    </div>
  );
};

// ─── Video Card ─────────────────────────────────────────────────────────────────
const VideoCard = ({ video, badge, onPlay, onBookmark, onDownload, onShare, formatViews, formatDate }) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [flagged, setFlagged]     = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div
      className="group flex flex-col rounded-xl overflow-hidden cursor-pointer transition-all duration-300"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.border = '1px solid rgba(236,72,153,0.25)';
        e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.5)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.border = '1px solid rgba(255,255,255,0.06)';
        e.currentTarget.style.boxShadow = 'none';
      }}
      onClick={onPlay}
    >
      {/* ── Thumbnail ── */}
      <div className="aspect-video relative overflow-hidden" style={{ background: '#111318' }}>
        {/* Shimmer */}
        {!imgLoaded && (
          <div
            className="absolute inset-0 animate-pulse"
            style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.07) 50%, rgba(255,255,255,0.03) 100%)' }}
          />
        )}

        <img
          src={video.thumbnail || `https://picsum.photos/seed/${video.id}/300/180`}
          alt={video.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={e => { e.currentTarget.src = `https://picsum.photos/seed/${video.id}/300/180`; setImgLoaded(true); }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          style={{ opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.3s ease, transform 0.5s ease' }}
        />

        {/* Dark overlay on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.45)' }}
        >
          <div
            className="p-3.5 rounded-full transition-all duration-200 scale-90 group-hover:scale-100"
            style={{ background: 'rgba(236,72,153,0.9)', backdropFilter: 'blur(4px)' }}
          >
            <Play className="w-5 h-5 text-white fill-white translate-x-0.5" />
          </div>
        </div>

        {/* Quality badge — top left */}
        <div
          className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-black"
          style={{ background: badge.color, color: '#fff', letterSpacing: '0.02em' }}
        >
          {badge.label}
        </div>

        {/* View count — top right */}
        <div
          className="absolute top-1.5 right-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold"
          style={{ background: 'rgba(0,0,0,0.75)', color: 'rgba(255,255,255,0.9)' }}
        >
          <Eye className="w-2.5 h-2.5" />
          {formatViews(video.viewsCount)}
        </div>

        {/* File size — bottom right */}
        {video.size && (
          <div
            className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold"
            style={{ background: 'rgba(0,0,0,0.75)', color: 'rgba(255,255,255,0.8)' }}
          >
            {video.size}
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <div className="p-2.5 flex flex-col gap-2">
        {/* Title */}
        <h4
          className="text-[11px] md:text-xs font-bold leading-tight group-hover:text-pink-400 transition-colors"
          style={{ color: '#e2e8f0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
          title={video.title}
        >
          {video.title || 'Untitled Video'}
        </h4>

        {/* Date */}
        {video.parsedAt && (
          <p className="text-[9px] font-semibold" style={{ color: 'rgba(255,255,255,0.3)' }}>
            {formatDate(video.parsedAt)}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-1 pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {/* Bookmark */}
          <ActionBtn
            icon={<Bookmark className={`w-3 h-3 ${bookmarked ? 'fill-pink-400 text-pink-400' : ''}`} />}
            label="Save"
            onClick={e => { onBookmark(e); setBookmarked(b => !b); }}
            active={bookmarked}
            activeColor="rgba(236,72,153,0.15)"
          />
          {/* Download */}
          <ActionBtn
            icon={<Download className="w-3 h-3 text-green-400" />}
            label="DL"
            onClick={onDownload}
            color="#10b981"
            activeColor="rgba(16,185,129,0.15)"
          />
          {/* Share */}
          <ActionBtn
            icon={<Share2 className="w-3 h-3" />}
            label="Share"
            onClick={onShare}
            activeColor="rgba(139,92,246,0.15)"
          />
          {/* Flag */}
          <ActionBtn
            icon={<Flag className={`w-3 h-3 ${flagged ? 'fill-red-400 text-red-400' : 'text-red-400/60'}`} />}
            onClick={e => { e.stopPropagation(); setFlagged(f => !f); }}
            activeColor="rgba(239,68,68,0.15)"
          />
        </div>
      </div>
    </div>
  );
};

// ─── Small action button ─────────────────────────────────────────────────────────
const ActionBtn = ({ icon, label, onClick, activeColor = 'rgba(255,255,255,0.08)' }) => (
  <button
    onClick={onClick}
    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[9px] font-bold text-white/50 hover:text-white transition-all"
    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
    onMouseEnter={e => { e.currentTarget.style.background = activeColor; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
  >
    {icon}
    {label && <span className="hidden sm:block">{label}</span>}
  </button>
);

export default ViralVideos;
