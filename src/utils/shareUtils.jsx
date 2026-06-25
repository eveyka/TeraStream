import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Share2, Download, Copy, X } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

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
              download={`thumbnail_${Date.now()}.png`}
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

  // 1. Try native Web Share API first (instant, optimized for mobile apps)
  if (navigator.share) {
    try {
      await navigator.share({
        title: video.title,
        text: shareText
      });
      return true;
    } catch (err) {
      if (err.name === 'AbortError') {
        return true; // User cancelled the share sheet
      }
      console.warn('Native share failed, falling back to custom modal:', err);
    }
  }

  try {
    let blob;
    let file = null;
    let fallbackImageUrl = video.thumbnail || '';
    
    // Attempt to fetch the thumbnail through the proxy to bypass CORS
    try {
      const proxyUrl = `${API_BASE_URL}/video/thumbnail/${video.id}`;
      const response = await fetch(proxyUrl);
      if (response.ok) {
        blob = await response.blob();
      } else if (video.thumbnail && !video.thumbnail.includes('/api/video/thumbnail')) {
        // Fallback to direct fetch if proxy fails
        const directResponse = await fetch(video.thumbnail);
        if (directResponse.ok) {
          blob = await directResponse.blob();
        }
      }
    } catch (e) {
      console.warn('Failed to fetch thumbnail (proxy & direct failed)', e);
      // Fallback: draw image to canvas to get blob (last resort)
      try {
        if (video.thumbnail) {
          blob = await new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0);
              canvas.toBlob((b) => resolve(b), 'image/png');
            };
            img.onerror = () => reject(new Error('Image failed to load'));
            img.src = video.thumbnail;
          });
        }
      } catch (canvasErr) {
        console.warn('Canvas fallback also failed. Will use raw URL for modal.');
      }
    }

    let blobUrl = fallbackImageUrl;
    if (blob) {
      file = new File([blob], `share_${video.id || 'video'}.png`, { type: 'image/png' });
      blobUrl = URL.createObjectURL(blob);
    }

    // Try Web Share API (only works if we successfully got a File)
    let nativeShared = false;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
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
      // Show Modal Fallback (works even if blob failed, using raw video.thumbnail)
      const modalContainer = document.createElement('div');
      document.body.appendChild(modalContainer);
      const modalRoot = createRoot(modalContainer);

      const closeModal = () => {
        modalRoot.unmount();
        document.body.removeChild(modalContainer);
        if (blob) URL.revokeObjectURL(blobUrl);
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
    console.error('Sharing generation failed completely:', error);
    try {
      await navigator.clipboard.writeText(shareText);
    } catch (e) {
      console.error('Clipboard copy also failed:', e);
    }
    return false;
  }
};
