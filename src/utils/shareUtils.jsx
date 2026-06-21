import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import { Play, Eye, HardDrive, Share2, Download, Copy, X, Heart, Settings, Maximize } from 'lucide-react';

const ShareCard = ({ video }) => {
  return (
    <div 
      id="share-card-container" 
      style={{
        width: '600px', // Wider to look like a desktop player
        backgroundColor: '#000000',
        color: 'white',
        fontFamily: 'sans-serif',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
      }}
    >
      {/* Player Area (16:9 ratio approx) */}
      <div style={{
        width: '100%',
        height: '337.5px', // 600 * 9 / 16
        backgroundColor: '#16181D',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {video.thumbnail ? (
          <img src={video.thumbnail} alt="Thumbnail" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.85)' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }} />
        )}
        
        {/* Play Button Overlay */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(37, 99, 235, 0.85)',
          padding: '16px',
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: '0 0 30px rgba(37, 99, 235, 0.4)'
        }}>
          <Play fill="white" color="white" size={40} style={{ marginLeft: '4px' }} />
        </div>

        {/* Mock Player Controls Bar */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '12px 16px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {/* Progress Bar */}
          <div style={{ width: '100%', height: '4px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '2px', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: '30%', backgroundColor: '#2563EB', borderRadius: '2px' }}></div>
            <div style={{ position: 'absolute', top: '50%', left: '30%', transform: 'translate(-50%, -50%)', width: '12px', height: '12px', backgroundColor: '#2563EB', borderRadius: '50%' }}></div>
          </div>
          
          {/* Control Icons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <Play fill="white" size={18} />
              <span style={{ fontSize: '12px', fontWeight: 500 }}>12:40 / 45:00</span>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <Settings size={18} color="white" />
              <Maximize size={18} color="white" />
            </div>
          </div>
        </div>

        {/* Top Branding */}
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: 'rgba(0,0,0,0.6)',
          padding: '6px 12px',
          borderRadius: '20px',
          backdropFilter: 'blur(4px)'
        }}>
          <Play fill="#3B82F6" color="#3B82F6" size={14} />
          <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.5px' }}>TeraStream</span>
        </div>
      </div>

      {/* Details Area */}
      <div style={{ padding: '20px 24px', backgroundColor: '#0D0F12', borderBottomLeftRadius: '16px', borderBottomRightRadius: '16px' }}>
        
        {/* Title */}
        <div style={{
          fontSize: '22px',
          fontWeight: 800,
          marginBottom: '12px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          lineHeight: 1.3
        }}>
          {video.title}
        </div>

        {/* Meta info & Action Buttons row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Stats */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#1E293B', padding: '6px 12px', borderRadius: '8px' }}>
              <Eye size={16} color="#94A3B8" />
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#E2E8F0' }}>{video.formattedViews || '10k'} Views</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#1E293B', padding: '6px 12px', borderRadius: '8px' }}>
              <HardDrive size={16} color="#94A3B8" />
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#E2E8F0' }}>{video.size || 'Unknown'}</span>
            </div>
          </div>

          {/* Action Buttons Mock */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '20px' }}>
              <Heart size={16} color="#E2E8F0" />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Like</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(37, 99, 235, 0.1)', padding: '8px 16px', borderRadius: '20px', border: '1px solid rgba(37, 99, 235, 0.3)' }}>
              <Share2 size={16} color="#3B82F6" />
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#3B82F6' }}>Share</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShareModal = ({ blobUrl, shareText, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0D0F12] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-500" />
            Share Video
          </h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4 md:p-6 overflow-y-auto flex flex-col gap-6">
          {/* Image Preview */}
          <div className="rounded-xl overflow-hidden border border-white/10 bg-black shadow-lg">
            <img src={blobUrl} alt="Share Preview" className="w-full h-auto object-contain" />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <a 
              href={blobUrl} 
              download="terastream_share.png"
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-5 h-5" />
              Download Image
            </a>
            
            <button 
              onClick={handleCopyText}
              className="flex-1 bg-white/10 hover:bg-white/15 border border-white/5 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              {copied ? <span className="text-green-400 flex items-center gap-2">Copied!</span> : (
                <>
                  <Copy className="w-5 h-5" />
                  Copy Text & Link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const generateAndShareVideo = async (video, shareUrl) => {
  const shareText = `🎬 Watch: ${video.title}\n👁️ ${video.formattedViews || '10k'} Views | 📦 ${video.size || 'Unknown'}\n\nTap to watch now: ${shareUrl}`;

  try {
    // 1. Create a hidden container
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '-9999px';
    container.style.left = '-9999px';
    document.body.appendChild(container);

    // 2. Render the React component into it
    const root = createRoot(container);
    root.render(<ShareCard video={video} />);

    // Wait for the next tick
    await new Promise((resolve) => setTimeout(resolve, 500));

    // 3. Capture with html2canvas
    const element = container.querySelector('#share-card-container');
    const canvas = await html2canvas(element, {
      backgroundColor: '#000000',
      useCORS: true,
      scale: 2,
    });

    // 4. Cleanup hidden render
    root.unmount();
    document.body.removeChild(container);

    // 5. Convert canvas to Blob
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], `share_${video.id || 'video'}.png`, { type: 'image/png' });
    const blobUrl = URL.createObjectURL(blob);

    // 6. Try Web Share API
    let nativeShared = false;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: video.title,
          text: shareText,
          files: [file],
        });
        nativeShared = true;
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('Native share failed, showing modal...', err);
        } else {
          return true; // Aborted by user
        }
      }
    }

    if (!nativeShared) {
      // Show Modal Fallback
      const modalContainer = document.createElement('div');
      document.body.appendChild(modalContainer);
      const modalRoot = createRoot(modalContainer);

      const closeModal = () => {
        modalRoot.unmount();
        document.body.removeChild(modalContainer);
        URL.revokeObjectURL(blobUrl);
      };

      modalRoot.render(
        <ShareModal 
          blobUrl={blobUrl} 
          shareText={shareText} 
          onClose={closeModal} 
        />
      );
    }
    return true;

  } catch (error) {
    console.error('Sharing generation failed:', error);
    try {
      await navigator.clipboard.writeText(shareText);
    } catch (e) {
      console.error('Clipboard copy also failed:', e);
    }
    return false;
  }
};
