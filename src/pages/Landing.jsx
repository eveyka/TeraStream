import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Play, Shield, Zap, Sparkles, HardDrive, Smartphone,
  Users, ChevronDown, ChevronUp, Quote, Clipboard, Download, ShieldAlert, Clock
} from 'lucide-react';

const Landing = () => {
  const { isLoggedIn, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleWatchNow = () => {
    if (isLoggedIn) {
      navigate('/home');
    } else {
      // Automatically log in as guest for seamless entry
      loginAsGuest();
      navigate('/home');
    }
  };

  const handleAction = async (type) => {
    if (!url.trim()) return;
    setError(null);
    setLoading(true);

    try {
      // If user is not logged in, automatically log them in as a guest
      if (!isLoggedIn) {
        loginAsGuest();
      }

      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        
        // Track play/download limit in guest mode
        const currentCount = parseInt(localStorage.getItem('guest_plays_count') || '0');
        localStorage.setItem('guest_plays_count', String(currentCount + 1));

        if (type === 'play') {
          api.post('/video/play', { videoId: video.id }).catch(() => {});
          navigate(`/player?id=${video.id}`, { state: { video } });
        } else {
          await api.post('/video/download', { videoId: video.id });
          const downloadUrl = `${video.streamUrl}&download=true`;
          
          const linkNode = document.createElement('a');
          linkNode.href = downloadUrl;
          linkNode.setAttribute('download', video.title);
          document.body.appendChild(linkNode);
          linkNode.click();
          document.body.removeChild(linkNode);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to parse link. Please check the URL.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.warn("Failed to read clipboard:", err);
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
      {/* Background glow graphics */}
      <div className="absolute top-20 left-10 w-96 h-96 rounded-full glow-overlay-pink filter blur-3xl opacity-10"></div>
      <div className="absolute top-60 right-10 w-96 h-96 rounded-full glow-overlay-purple filter blur-3xl opacity-10"></div>

      {/* Hero Section centered portal style with live link-parsing */}
      <section className="max-w-4xl mx-auto px-4 py-16 md:py-24 flex flex-col items-center gap-8 text-center relative z-10">
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 py-1.5 px-3.5 rounded-full">
          <Sparkles className="w-4.5 h-4.5 text-brand-primary animate-pulse" />
          <span className="text-xs font-bold tracking-wider uppercase text-white/90">Premium Video Streaming Gateway</span>
        </div>

        <div className="flex flex-col gap-3 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Stream TeraBox Videos <br className="hidden md:inline" />
            <span className="text-gradient-pink-purple">Instantly & Securely</span>
          </h1>
          <p className="text-sm md:text-base text-brand-muted leading-relaxed max-w-xl mx-auto">
            Say goodbye to app download requirements, slow speeds, and intrusive popups. Paste your link, sit back, and stream or download in high definition instantly.
          </p>
        </div>

        {/* Parser Box */}
        <div className="w-full max-w-3xl bg-brand-card/50 border border-white/5 p-5 md:p-6 rounded-2xl flex flex-col gap-5 text-left">
          <div className="flex flex-col gap-4">
            {/* Paste Input Container with blue highlight border */}
            <div className="relative flex items-center border border-blue-500/80 rounded-xl bg-black/50 p-1">
              <input
                type="text"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your TeraBox link here..."
                className="flex-1 bg-transparent px-4 py-3 text-sm text-white focus:outline-none placeholder-brand-muted min-w-0"
              />
              <button
                type="button"
                onClick={handlePaste}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
              >
                <Clipboard className="w-4 h-4" />
                <span>PASTE</span>
              </button>
            </div>

            {/* Action buttons (Play and Download side-by-side) */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleAction('play')}
                disabled={loading}
                className="py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer text-sm"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                    <span>Play</span>
                  </>
                )}
              </button>
              <button
                onClick={() => handleAction('download')}
                disabled={loading}
                className="py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer text-sm"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Download className="w-4.5 h-4.5" />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Secondary Navigation Row */}
        <div className="flex flex-wrap justify-center items-center gap-4 text-xs font-semibold mt-2">
          <button 
            onClick={handleWatchNow} 
            className="text-brand-primary hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-none"
          >
            <span>Browse Dashboard as Guest</span>
            <span>&rarr;</span>
          </button>
          <span className="text-white/10 hidden sm:inline">|</span>
          <Link to="/login" className="text-brand-muted hover:text-white hover:underline">
            Sign In for Unlimited Plays
          </Link>
          <span className="text-white/10 hidden sm:inline">|</span>
          <Link to="/register" className="text-brand-muted hover:text-white hover:underline">
            Register Free
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="text-center flex flex-col items-center gap-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Packed with Premium Features</h2>
          <p className="text-sm md:text-base text-brand-muted max-w-xl leading-relaxed">
            Everything you need to play, organize, download, and catalog cloud video links cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <GlassCard key={idx} className="flex flex-col gap-4">
                <div className="bg-brand-primary/10 border border-brand-primary/20 p-3 rounded-xl text-brand-primary w-fit">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{feat.title}</h3>
                <p className="text-sm text-brand-muted leading-relaxed">{feat.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Statistics Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <GlassCard className="grid grid-cols-1 md:grid-cols-3 gap-10 py-10 px-8 text-center" hover={false}>
          <div className="flex flex-col gap-2">
            <span className="text-4xl font-black text-brand-primary">10K+</span>
            <span className="text-sm text-brand-muted font-semibold uppercase tracking-wider">Happy Streamers</span>
          </div>
          <div className="flex flex-col gap-2 border-y md:border-y-0 md:border-x border-white/5 py-8 md:py-0">
            <span className="text-4xl font-black text-brand-secondary">1.2M+</span>
            <span className="text-sm text-brand-muted font-semibold uppercase tracking-wider">Links Decoded</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-4xl font-black text-brand-accent">99.9%</span>
            <span className="text-sm text-brand-muted font-semibold uppercase tracking-wider">Server Uptime</span>
          </div>
        </GlassCard>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="text-center flex flex-col items-center gap-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">What Users Say</h2>
          <p className="text-sm md:text-base text-brand-muted max-w-xl">
            Read comments from global developers and streaming enthusiasts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="flex flex-col gap-4 relative">
            <Quote className="absolute top-4 right-4 text-brand-primary/10 w-12 h-12" />
            <p className="text-sm text-brand-muted italic leading-relaxed">
              "Bypassing the TeraBox app requirements is a lifesaver. Being able to watch shared links in a clean HTML5 player immediately on my phone is amazing."
            </p>
            <div className="flex items-center gap-3 mt-4 border-t border-white/5 pt-4">
              <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=Aman" alt="Avatar" className="w-8 h-8 rounded-full bg-white/5" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Aman K.</span>
                <span className="text-[10px] text-brand-muted">Registered User</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col gap-4 relative">
            <Quote className="absolute top-4 right-4 text-brand-secondary/10 w-12 h-12" />
            <p className="text-sm text-brand-muted italic leading-relaxed">
              "The range seek and speed selector functions work smoothly. Most parsers crash when you skip forward, but TeraStream buffers instantly."
            </p>
            <div className="flex items-center gap-3 mt-4 border-t border-white/5 pt-4">
              <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=Rahul" alt="Avatar" className="w-8 h-8 rounded-full bg-white/5" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Rahul S.</span>
                <span className="text-[10px] text-brand-muted">Movie Streamer</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col gap-4 relative">
            <Quote className="absolute top-4 right-4 text-brand-accent/10 w-12 h-12" />
            <p className="text-sm text-brand-muted italic leading-relaxed">
              "Parallel direct download link extractor lets me backup file links to my desktop directly at high speed. Perfect tool."
            </p>
            <div className="flex items-center gap-3 mt-4 border-t border-white/5 pt-4">
              <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=Jessica" alt="Avatar" className="w-8 h-8 rounded-full bg-white/5" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Jessica L.</span>
                <span className="text-[10px] text-brand-muted">Guest User</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* FAQ Accordeon */}
      <section className="max-w-3xl mx-auto px-6 py-20">
        <div className="text-center flex flex-col items-center gap-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="flex flex-col gap-4">
          {faqs.map((faq, idx) => {
            const isActive = activeFaq === idx;
            return (
              <div key={idx} className="glass-panel rounded-xl overflow-hidden border border-white/5">
                <button
                  onClick={() => setActiveFaq(isActive ? null : idx)}
                  className="w-full py-5 px-6 flex items-center justify-between font-bold text-sm md:text-base text-white hover:bg-white/5 transition-colors duration-200 text-left"
                >
                  <span>{faq.q}</span>
                  {isActive ? <ChevronUp className="w-5 h-5 text-brand-primary" /> : <ChevronDown className="w-5 h-5 text-brand-muted" />}
                </button>
                {isActive && (
                  <div className="py-4 px-6 border-t border-white/5 text-sm text-brand-muted leading-relaxed bg-black/10">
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
