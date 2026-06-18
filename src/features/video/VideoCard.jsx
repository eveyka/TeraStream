import React from 'react';
import { Play, Download, Trash2 } from 'lucide-react';

const VideoCard = ({ 
  video, 
  onPlay, 
  onRemove, 
  onDownload, 
  showRemoveButton = false, 
  showDownloadButton = false 
}) => {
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
    // Pseudo time based on id hash for consistent values
    const hash = item.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const totalSecs = (hash % 360) + 20; 
    const mins = Math.floor(totalSecs / 60);
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const formatDateWithTime = (dateStr) => {
    if (!dateStr) return '';
    const date = dateStr._seconds ? new Date(dateStr._seconds * 1000) : new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div 
      onClick={() => onPlay(video.id)}
      className="group bg-[#10131a]/60 hover:bg-[#10131a] border border-white/[0.05] hover:border-blue-500/20 rounded-2xl p-3 flex gap-4 cursor-pointer select-none transition-all duration-300 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3),0_0_15px_rgba(59,130,246,0.03)] hover:-translate-y-0.5"
    >
      {/* Thumbnail with overlay duration & play trigger */}
      <div className="relative w-28 h-20 bg-[#080a0f] rounded-xl overflow-hidden flex-shrink-0 border border-white/[0.04] group-hover:border-white/[0.08] transition-colors">
        {video.thumbnail ? (
          <img 
            src={video.thumbnail} 
            alt={video.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => { e.target.src = ''; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-blue-500/5">
            <Play className="w-6 h-6 text-blue-500/40 fill-blue-500/5" />
          </div>
        )}
        
        {/* Quality Badge */}
        <span className="absolute top-1.5 left-1.5 bg-black/60 backdrop-blur-md text-white text-[8px] font-black tracking-wider px-1.5 py-0.5 rounded uppercase">
          {getQualityBadge(video.size_formatted || video.size || '')}
        </span>

        {/* Duration Overlay */}
        <span className="absolute bottom-1.5 right-1.5 bg-black/70 backdrop-blur-sm text-white text-[8px] font-bold px-1.5 py-0.5 rounded font-mono">
          {getDurationBadge(video)}
        </span>

        {/* Hover play reveal */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
          </div>
        </div>
      </div>

      {/* Video metadata */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2 leading-relaxed">
            {video.title || 'Untitled Video'}
          </h4>
          <span className="text-[10px] text-[#64748b] font-medium leading-none">
            {video.size_formatted || video.size || 'Unknown Size'} 
            {video.createdAt && ` • ${formatDateWithTime(video.createdAt)}`}
          </span>
        </div>

        {/* Action icons row */}
        <div className="flex items-center justify-end gap-2 mt-2">
          {showDownloadButton && onDownload && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDownload(e, video); }}
              className="p-1.5 rounded-lg bg-white/[0.03] hover:bg-[#059669]/10 text-[#64748b] hover:text-emerald-400 border border-white/[0.04] hover:border-[#059669]/20 transition-all duration-200"
              title="Direct Download"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}
          {showRemoveButton && onRemove && (
            <button 
              onClick={(e) => { e.stopPropagation(); onRemove(e, video.id); }}
              className="p-1.5 rounded-lg bg-white/[0.03] hover:bg-red-500/10 text-[#64748b] hover:text-red-400 border border-white/[0.04] hover:border-red-500/20 transition-all duration-200"
              title="Delete Item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
