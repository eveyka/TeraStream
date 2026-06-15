import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Play, Shield, Zap, Sparkles, HardDrive, Smartphone,
  ChevronDown, ChevronUp, Quote, Link2, Clipboard, Download, Crown, X, ArrowRight, ShieldAlert
} from 'lucide-react';

const Landing = () => {
  const { isLoggedIn, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null); // 'play' or 'download'
  const [error, setError] = useState(null);

  const handleAction = async (e, actionType) => {
    e?.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setLoading(true);
    setActiveAction(actionType);

    try {
      // Automatically log in as guest if not logged in
      if (!isLoggedIn) {
        loginAsGuest();
      }

      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        
        // Track the video play status only when playing
        if (actionType === 'play') {
          await api.post('/video/play', { 
            videoId: video.id,
            title: video.title,
            size: video.size,
            rawUrl: video.rawUrl,
            shortUrl: video.shortUrl,
            fs_id: video.fs_id,
            thumbnail: video.thumbnail
          }).catch((err) => console.error("Failed to track play:", err));
        }
        
        if (actionType === 'play') {
          navigate(`/home?id=${video.id}&autoplay=true`);
        } else {
          // Track and register download status on the backend
          await api.post('/video/download', {
            videoId: video.id,
            title: video.title,
            size: video.size,
            rawUrl: video.rawUrl,
            shortUrl: video.shortUrl,
            fs_id: video.fs_id,
            thumbnail: video.thumbnail
          }).catch((err) => console.error("Failed to track download:", err));

          const dlink = video.dlink || video.streamUrl;
          if (dlink) {
            window.open(dlink, '_blank');
          } else {
            throw new Error('Direct download link not found.');
          }
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to parse TeraBox link. Please check the URL.');
    } finally {
      setLoading(false);
      setActiveAction(null);
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        setError(null);
      }
    } catch (err) {
      console.warn('[Clipboard] Read failed, fallback to manual entry:', err);
    }
  };


  const features = [
    {
      icon: Smartphone,
      title: "No App Required",
      desc: "Play any TeraBox shared video directly inside your favorite browser without installing any suspicious applications."
    },
    {
      icon: Zap,
      title: "Supercharged Streaming",
      desc: "Our backend serves as a high-bandwidth proxy. Buffer videos in milliseconds and seek through playbacks seamlessly."
    },
    {
      icon: Shield,
      title: "Private & Secure",
      desc: "We stream the video chunks dynamically. No files are stored permanently on our servers, ensuring your safety."
    },
    {
      icon: HardDrive,
      title: "Direct Downloads",
      desc: "Download files at full speeds. Bypass standard TeraBox file download limits using our parallel download gateway."
    }
  ];

  const faqs = [
    {
      q: "How does TeraStream parse TeraBox links?",
      a: "When you paste a shared link, our backend simulates a secure web page session, follows redirects, extracts authorization tokens, and queries the file listing APIs to get the source download streams."
    },
    {
      q: "Why do I need a TeraBox account session cookie (ndus)?",
      a: "TeraBox restricts file access from third parties. Providing your session cookie ('ndus') authenticates the file parser under your account privileges, letting you watch videos in high-definition (HD)."
    },
    {
      q: "Does TeraStream support HTTP Range requests?",
      a: "Yes! Our custom proxy backend fully supports range-headers, returning '206 Partial Content' streams. This enables standard HTML5 players to buffer and seek to any second instantly."
    },
    {
      q: "Is it safe to play files here?",
      a: "Absolutely. We only act as a proxy streaming bridge between you and the TeraBox CDN. Your credentials are saved securely in your browser and never logged on our databases."
    }
  ];

  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <div className="w-full relative min-h-screen">
      
      {/* Upper Section: Core Parser Interface */}
      <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 flex flex-col gap-6 md:gap-8 relative z-10">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full glow-overlay-pink filter blur-3xl opacity-10 pointer-events-none"></div>

        {/* Title Header */}
        <div className="flex flex-col gap-2.5 text-center mt-2">
          <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 tracking-tight leading-tight">
            TeraBox Video Player & Downloader Online
          </h1>
          <p className="text-xs md:text-sm text-brand-muted font-bold tracking-wide">
            Stream or download your shared TeraBox links instantly without installing any app.
          </p>
        </div>

        {/* Parser Box */}
        <GlassCard className="border border-brand-border bg-brand-card p-5.5 md:p-7 rounded-3xl" hover={false}>
          <form onSubmit={(e) => handleAction(e, 'play')} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              
              {/* Input Wrapper with embedded PASTE button */}
              <div className="relative">
                <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste your TeraBox link here..."
                  className="w-full pl-11 pr-24 py-4 bg-brand-bg border border-brand-border rounded-xl focus:border-[#2563eb] focus:outline-none text-xs text-brand-text placeholder-brand-muted font-semibold"
                />
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[10px] font-black px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                >
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>PASTE</span>
                </button>
              </div>

              {/* Action Buttons below */}
              <div className="flex flex-col sm:flex-row gap-3 mt-1.5">
                <button
                  type="button"
                  onClick={(e) => handleAction(e, 'play')}
                  disabled={loading}
                  className="flex-1 btn-play py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold select-none disabled:opacity-50"
                >
                  {loading && activeAction === 'play' ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Play className="fill-white w-4 h-4 translate-x-0.5" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={(e) => handleAction(e, 'download')}
                  disabled={loading}
                  className="flex-1 btn-download py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold select-none disabled:opacity-50"
                >
                  {loading && activeAction === 'download' ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </form>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs flex items-center gap-2.5">
              <ShieldAlert className="w-4.5 h-4.5 flex-shrink-0" />
              <p className="leading-relaxed font-semibold">{error}</p>
            </div>
          )}
        </GlassCard>

        {/* Promo Banner Card */}
        <div 
          onClick={() => navigate('/viral-videos')}
          className="border border-[#059669]/30 bg-[#059669]/5 rounded-2xl py-3 px-4 flex items-center justify-between text-[11px] sm:text-xs text-brand-text cursor-pointer select-none hover:border-[#059669]/50 transition-colors duration-200"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-[#059669] text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">
              PROMO
            </span>
            <span className="font-bold text-[#34d399] truncate">
              Watch Insta Viral Trending Videos 👉
            </span>
          </div>
          <button 
            className="w-6 h-6 rounded-full bg-[#059669] hover:bg-[#047857] flex items-center justify-center text-white shrink-0 ml-2"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Premium Trial Banner Card */}
        <div className="border border-[#fbbf24]/30 bg-[#fbbf24]/5 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 bg-[#fbbf24] rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/10">
              <Crown className="text-black fill-black w-5.5 h-5.5" />
            </div>
            <div className="flex flex-col text-left">
              <h4 className="text-sm font-extrabold text-brand-text">Free Premium Trial</h4>
              <p className="text-xs text-brand-muted font-bold mt-1">Get 10 min free everyday!</p>
            </div>
          </div>
          
          <button
            onClick={() => navigate('/profile')}
            className="bg-[#fbbf24] hover:bg-[#d97706] text-black text-xs font-black py-2.5 px-5 rounded-xl transition-all duration-200 cursor-pointer shadow-md active:scale-95 whitespace-nowrap"
          >
            Claim 10 Min Free
          </button>
        </div>
      </div>

      {/* Features Grid */}
      <section className="max-w-5xl mx-auto px-6 py-12 md:py-20 relative z-10 border-t border-brand-border">
        <div className="text-center flex flex-col items-center gap-4 mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-brand-text">Packed with Premium Features</h2>
          <p className="text-xs md:text-sm text-brand-muted max-w-xl leading-relaxed font-semibold">
            Everything you need to play, stream, and download cloud video links cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <GlassCard key={idx} className="flex flex-col gap-3.5 bg-brand-card border border-brand-border p-6 rounded-2xl" hover={false}>
                <div className="bg-[#2563eb]/10 border border-[#2563eb]/20 p-2.5 rounded-xl text-[#2563eb] w-fit">
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <h3 className="text-base font-bold text-brand-text">{feat.title}</h3>
                <p className="text-xs text-brand-muted leading-relaxed font-semibold">{feat.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Statistics Section */}
      <section className="max-w-5xl mx-auto px-6 py-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-brand-card border border-brand-border py-8 px-6 rounded-2xl text-center max-w-4xl mx-auto shadow-md">
          <div className="flex flex-col gap-1.5">
            <span className="text-3xl font-black text-[#2563eb]">10K+</span>
            <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Happy Streamers</span>
          </div>
          <div className="flex flex-col gap-1.5 border-y md:border-y-0 md:border-x border-brand-border py-6 md:py-0">
            <span className="text-3xl font-black text-brand-text">1.2M+</span>
            <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Links Decoded</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-3xl font-black text-[#059669]">99.9%</span>
            <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">Server Uptime</span>
          </div>
        </div>
      </section>

      {/* FAQ Accordeon */}
      <section className="max-w-3xl mx-auto px-6 py-12 md:py-20 relative z-10 border-t border-brand-border">
        <div className="text-center flex flex-col items-center gap-4 mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-brand-text">Frequently Asked Questions</h2>
        </div>

        <div className="flex flex-col gap-4 max-w-2xl mx-auto">
          {faqs.map((faq, idx) => {
            const isActive = activeFaq === idx;
            return (
              <div key={idx} className="bg-brand-card rounded-2xl overflow-hidden border border-brand-border">
                <button
                  onClick={() => setActiveFaq(isActive ? null : idx)}
                  className="w-full py-4.5 px-6 flex items-center justify-between font-bold text-xs md:text-sm text-brand-text hover:bg-brand-border transition-colors duration-200 text-left cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isActive ? <ChevronUp className="w-4.5 h-4.5 text-[#2563eb]" /> : <ChevronDown className="w-4.5 h-4.5 text-brand-muted" />}
                </button>
                {isActive && (
                  <div className="py-4.5 px-6 border-t border-brand-border text-xs text-brand-muted leading-relaxed font-semibold bg-brand-bg/50">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Landing;
