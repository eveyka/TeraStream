import React from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import { Play, Eye, HardDrive } from 'lucide-react';

const ShareCard = ({ video }) => {
  return (
    <div 
      id="share-card-container" 
      style={{
        width: '400px',
        padding: '24px',
        backgroundColor: '#0D0F12',
        border: '2px solid rgba(37, 99, 235, 0.3)',
        borderRadius: '20px',
        color: 'white',
        fontFamily: 'sans-serif',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px', gap: '8px' }}>
        <Play fill="#2563EB" color="#2563EB" size={28} />
        <span style={{ fontSize: '22px', fontWeight: 900, letterSpacing: '1.2px' }}>TeraStream</span>
      </div>

      {/* Thumbnail */}
      <div style={{
        height: '200px',
        borderRadius: '16px',
        backgroundColor: '#16181D',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 10px 20px rgba(37, 99, 235, 0.2)',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {video.thumbnail ? (
          <img src={video.thumbnail} alt="Thumbnail" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Play size={48} color="#94A3B8" />
        )}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(37, 99, 235, 0.9)',
          padding: '12px',
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <Play fill="white" color="white" size={32} />
        </div>
      </div>

      {/* Title */}
      <div style={{
        fontSize: '18px',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: '16px',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        lineHeight: 1.3
      }}>
        {video.title}
      </div>

      {/* Stats */}
      <div style={{
        padding: '12px 16px',
        backgroundColor: '#16181D',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Eye size={16} color="#94A3B8" />
          <span style={{ fontSize: '14px', fontWeight: 600 }}>{video.formattedViews || '10k'} Views</span>
        </div>
        <div style={{ width: '1px', height: '24px', backgroundColor: 'rgba(255, 255, 255, 0.24)' }}></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <HardDrive size={16} color="#94A3B8" />
          <span style={{ fontSize: '14px', fontWeight: 600 }}>{video.size || 'Unknown'}</span>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        color: '#94A3B8',
        fontSize: '12px',
        fontWeight: 600,
        textAlign: 'center'
      }}>
        Watch instantly on TeraStream App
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

    // Wait for the next tick to ensure DOM is updated and images are loaded
    await new Promise((resolve) => setTimeout(resolve, 500));

    // 3. Capture with html2canvas
    const element = container.querySelector('#share-card-container');
    const canvas = await html2canvas(element, {
      backgroundColor: '#0D0F12',
      useCORS: true,
      scale: 2,
    });

    // 4. Cleanup DOM
    root.unmount();
    document.body.removeChild(container);

    // 5. Convert canvas to Blob
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], `share_${video.id || 'video'}.png`, { type: 'image/png' });

    // 6. Try Web Share API (Mobile native sharing)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: video.title,
        text: shareText,
        files: [file],
      });
      return true; // Successfully shared file
    } else if (navigator.share) {
      // Fallback 1: Native sharing without file (some browsers don't support file sharing)
      await navigator.share({
        title: video.title,
        text: shareText,
      });
      return true;
    } else {
      // Fallback 2: Copy to clipboard (Desktop)
      throw new Error('Share API not supported');
    }
  } catch (error) {
    console.error('Sharing failed or fallback needed:', error);
    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      return false; // Indicates it fell back to clipboard
    } catch (e) {
      console.error('Clipboard copy also failed:', e);
      throw e;
    }
  }
};
