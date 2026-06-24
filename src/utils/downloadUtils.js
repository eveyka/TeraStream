/**
 * Writes a premium, responsive, dark-themed, and glassmorphic loader page 
 * onto a newly opened blank window to provide a high-end visual feedback
 * while resolving the high-speed download links.
 * 
 * @param {Window} newTab - The window object returned by window.open('about:blank')
 * @param {string} videoTitle - Title of the video being resolved
 */
export const writePremiumLoader = (newTab, videoTitle = "") => {
  if (!newTab) return;
  newTab.document.write(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>TeraStream - Downloader</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800;900&display=swap" rel="stylesheet">
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #030712;
          color: #f8fafc;
          font-family: 'Outfit', sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          width: 100vw;
          overflow: hidden;
          background-image: 
            radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.08) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(139, 92, 246, 0.08) 0px, transparent 50%);
        }
        .container {
          max-width: 400px;
          width: 88%;
          padding: 2.5rem 2rem;
          border-radius: 24px;
          background: rgba(17, 24, 39, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05);
          text-align: center;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(15px); filter: blur(4px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        h2 {
          margin: 0 0 0.5rem 0;
          font-size: 20px;
          font-weight: 900;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 50%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        p {
          margin: 0;
          color: #94a3b8;
          font-size: 13.5px;
          line-height: 1.5;
          font-weight: 500;
        }
        .video-title {
          font-size: 12px;
          color: #a5b4fc;
          margin-top: 1rem;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          width: 100%;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 0.75rem;
        }
        .loader-box {
          position: relative;
          width: 80px;
          height: 80px;
          margin-top: 2rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ring {
          position: absolute;
          border: 3px solid transparent;
          border-radius: 50%;
          animation: spin linear infinite;
        }
        .ring-1 {
          width: 70px;
          height: 70px;
          border-top-color: #06b6d4;
          animation-duration: 1.2s;
        }
        .ring-2 {
          width: 54px;
          height: 54px;
          border-bottom-color: #3b82f6;
          animation-duration: 0.9s;
          animation-direction: reverse;
        }
        .ring-3 {
          width: 38px;
          height: 38px;
          border-left-color: #8b5cf6;
          animation-duration: 0.6s;
        }
        .logo-center {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #030712;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .footer {
          font-size: 9px;
          color: #475569;
          margin-top: 1.5rem;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>TeraStream Downloader</h2>
        <p>Resolving your direct high-speed download link... Please wait.</p>
        ${videoTitle ? `<div class="video-title">🎥 ${videoTitle}</div>` : ''}
        <div class="loader-box">
          <div class="ring ring-1"></div>
          <div class="ring ring-2"></div>
          <div class="ring ring-3"></div>
          <div class="logo-center"></div>
        </div>
        <div class="footer">SYSTEM PLAYER ENGINE</div>
      </div>
    </body>
    </html>
  `);
  newTab.document.title = "TeraStream - Downloading...";
};
