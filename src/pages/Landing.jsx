import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { 
  Play, Shield, Zap, Sparkles, HardDrive, Smartphone,
  ChevronDown, ChevronUp, Link2, Clipboard, Download, Crown, ArrowRight, ShieldAlert, CheckCircle2, Globe, Video, Lock, Monitor, Tablet
} from 'lucide-react';

// Animated counter hook
const useCounter = (target, duration = 2000, start = false) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
};

const Landing = () => {
  const { isLoggedIn, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [error, setError] = useState(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef(null);

  const streamers = useCounter(10000, 2200, statsVisible);
  const links = useCounter(1200000, 2500, statsVisible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.4 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const handleAction = async (e, actionType) => {
    e?.preventDefault();
    if (!url.trim()) return;
    setError(null);
    setLoading(true);
    setActiveAction(actionType);

    try {
      if (!isLoggedIn) loginAsGuest();
      const res = await api.post('/video/parse', { url });
      if (res.data.status === 'success') {
        const video = res.data.data;
        if (actionType === 'play') {
          navigate(`/home?id=${video.id}&autoplay=true`, { state: { video } });
        } else {
          await api.post('/video/download', {
            videoId: video.id, title: video.title, size: video.size,
            rawUrl: video.rawUrl, shortUrl: video.shortUrl, fs_id: video.fs_id, thumbnail: video.thumbnail
          }).catch((err) => console.error("Failed to track download:", err));
          const dlink = video.dlink || video.streamUrl;
          if (dlink) window.open(dlink, '_blank');
          else throw new Error('Direct download link not found.');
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
      if (text) { setUrl(text); setError(null); }
    } catch (err) {
      console.warn('[Clipboard] Read failed:', err);
    }
  };

  const features = [
    {
      icon: Smartphone, iconBg: 'icon-bg-blue',
      title: "No App Required",
      desc: "Play any TeraBox shared video directly inside your browser without installing any apps."
    },
    {
      icon: Zap, iconBg: 'icon-bg-orange',
      title: "Supercharged Streaming",
      desc: "Our high-bandwidth proxy streams videos in milliseconds with instant seek anywhere."
    },
    {
      icon: Shield, iconBg: 'icon-bg-purple',
      title: "Private & Secure",
      desc: "Video chunks stream dynamically. No files stored permanently on our servers."
    },
    {
      icon: HardDrive, iconBg: 'icon-bg-emerald',
      title: "Parallel Downloads",
      desc: "Download at full speed using multi-threaded chunk downloading for maximum bandwidth."
    }
  ];

  const steps = [
    { num: '01', title: 'Copy the Link', desc: 'Copy any TeraBox shared video or folder link from your browser or app.' },
    { num: '02', title: 'Paste & Parse', desc: 'Paste the link in the box above. Our backend instantly decodes the stream URL.' },
    { num: '03', title: 'Stream or Download', desc: 'Watch in-browser at full HD quality or download directly to your device.' },
  ];

  const faqs = [
    {
      q: "How does TeraStream parse TeraBox links?",
      a: "Our backend simulates a secure web session, follows redirects, extracts authorization tokens, and queries file listing APIs to get the source download streams."
    },
    {
      q: "Why do I need a TeraBox session cookie (ndus)?",
      a: "TeraBox restricts file access from third parties. Providing your session cookie authenticates the parser under your account privileges for HD quality playback."
    },
    {
      q: "Does TeraStream support HTTP Range requests?",
      a: "Yes! Our proxy backend fully supports range-headers, returning '206 Partial Content' streams so HTML5 players can buffer and seek to any second instantly."
    },
    {
      q: "Is it safe to play files here?",
      a: "Absolutely. We only act as a streaming bridge between you and the TeraBox CDN. Your credentials are saved only in your browser and never logged in our databases."
    }
  ];

  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <div className="w-full relative min-h-screen overflow-x-hidden">
      
      {/* Background animated orbs - Upgraded Neon Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full opacity-[0.06] animate-orb" style={{ background: 'radial-gradient(circle, #06b6d4, transparent)' }} />
        <div className="absolute top-[30%] right-[10%] w-[400px] h-[400px] rounded-full opacity-[0.05] animate-orb-delay" style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
        <div className="absolute bottom-[10%] left-[5%] w-[350px] h-[350px] rounded-full opacity-[0.04] animate-orb" style={{ background: 'radial-gradient(circle, #f43f5e, transparent)', animationDuration: '18s' }} />
      </div>

      {/* ═══════════════════════════════════ HERO ═══════════════════════════════════ */}
      <div className="max-w-3xl mx-auto px-4 pt-10 pb-6 md:pt-16 md:pb-8 flex flex-col gap-6 md:gap-8 relative z-10">

        {/* Title */}
        <div className="flex flex-col gap-3 text-center animate-fade-up">
          {/* Badge */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>Free TeraBox Video Streaming</span>
            </div>
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black leading-[1.1] tracking-tight">
            <span className="text-slate-900 dark:text-white">Stream Any </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#06b6d4] via-[#3b82f6] to-[#8b5cf6] animate-gradient-x">TeraBox Video</span>
            <br />
            <span className="text-slate-900 dark:text-white">Instantly Online</span>
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-[#94a3b8] font-medium max-w-xl mx-auto leading-relaxed">
            No app. No login required. Paste your TeraBox link and stream or download at full HD quality — completely free.
          </p>
        </div>

        {/* Parser Box */}
        <div className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="cyber-card-glow bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-cyan-500/10 rounded-3xl p-5 md:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.06)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.6)] relative overflow-hidden bg-cyber-grid animate-neon-pulse">
            <form onSubmit={(e) => handleAction(e, 'play')} className="flex flex-col gap-4 relative z-10">
              <div className="flex flex-col gap-3">
                
                {/* URL input */}
                <div className="relative flex items-center gap-2 p-1.5 bg-slate-100/90 dark:bg-black/50 border border-slate-200/80 dark:border-white/10 rounded-2xl transition-all duration-300 focus-within:border-cyan-500/80 focus-within:shadow-[0_0_30px_rgba(6,182,212,0.25)]">
                  <Link2 className="text-cyan-500/80 dark:text-cyan-400/85 w-4.5 h-4.5 animate-pulse shrink-0 ml-3.5" />
                  <input
                    type="text"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste your TeraBox link here..."
                    className="no-focus-glow flex-1 min-w-0 bg-transparent border-0 px-2 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-semibold focus:outline-none focus:ring-0 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-[10px] font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all duration-300 cursor-pointer select-none active:scale-95 shadow-md shadow-blue-500/20 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] shrink-0 mr-1"
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    <span>PASTE</span>
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={(e) => handleAction(e, 'play')}
                    disabled={loading}
                    className="btn-play flex-1 py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm font-black select-none disabled:opacity-50 transition-all duration-300 active:scale-[0.98] cursor-pointer"
                  >
                    {loading && activeAction === 'play' ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Play className="fill-white w-4 h-4 translate-x-0.5" />
                        <span>Play Now</span>
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={(e) => handleAction(e, 'download')}
                    disabled={loading}
                    className="btn-download flex-1 py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-sm font-black select-none disabled:opacity-50 transition-all duration-300 active:scale-[0.98] cursor-pointer"
                  >
                    {loading && activeAction === 'download' ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Trust indicators */}
                <div className="flex items-center justify-center gap-4 text-[10px] text-[#4b5563] font-semibold pt-1">
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> No signup needed</span>
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> 100% Free</span>
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> HD Quality</span>
                </div>

              </div>
            </form>

            {error && (
              <div className="mt-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2.5 relative z-10">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <p className="leading-relaxed font-bold">{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Promo Banner */}
        <div 
          onClick={() => navigate('/viral-videos')}
          className="border border-red-500/20 hover:border-red-500/50 bg-[#16181d]/85 backdrop-blur-xl hover:bg-red-500/[0.03] shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:shadow-[0_0_30px_rgba(239,68,68,0.2)] rounded-2xl py-3 px-4 flex items-center justify-between cursor-pointer select-none transition-all duration-300 relative overflow-hidden group animate-fade-up z-10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-transparent pointer-events-none" />
          <div className="flex items-center gap-2.5 min-w-0 relative z-10">
            <span className="relative flex h-2 w-2 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="bg-gradient-to-r from-red-500 to-rose-600 text-white text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 animate-pulse border border-red-400/20">
              VIRAL
            </span>
            <span className="font-extrabold text-[#fca5a5] group-hover:text-white truncate text-xs transition-colors">
              🎥 🔞 Watch Insta Viral Trending Videos 🌚 Click Here 👉
            </span>
          </div>
          <div className="w-6.5 h-6.5 rounded-full bg-red-600 group-hover:bg-red-500 flex items-center justify-center text-white shrink-0 ml-3 transition-all duration-300 shadow-md group-hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] group-hover:scale-105">
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        {/* Premium Trial Banner */}
        <div className="bg-gradient-to-r from-[#1a1200] via-[#1c1400] to-[#1a1200] border border-[#fbbf24]/25 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-[#fbbf24]/40 hover:shadow-[0_0_30px_rgba(251,191,36,0.08)] transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-gradient-to-br from-[#d97706] to-[#fbbf24] rounded-2xl flex items-center justify-center shadow-[0_4px_20px_rgba(251,191,36,0.3)] shrink-0">
              <Crown className="text-black fill-black w-5 h-5" />
            </div>
            <div className="flex flex-col text-left">
              <h4 className="text-sm font-extrabold text-white">Free 10-Minute Premium Trial</h4>
              <p className="text-xs text-[#94a3b8] font-medium mt-0.5">Claim your daily free HD streaming session</p>
            </div>
          </div>
          
          <button
            onClick={() => navigate('/profile')}
            className="btn-premium py-2.5 px-5 rounded-xl text-xs font-black whitespace-nowrap shrink-0"
          >
            Claim Free Trial →
          </button>
        </div>
      </div>

      {/* ═══════════════════════════ HOW IT WORKS ═══════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-14 md:py-20 relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-4">
            <span>Simple 3-Step Process</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white">How It Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto relative">
          {/* Connector lines */}
          <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-px bg-gradient-to-r from-white/5 via-blue-500/30 to-white/5" />
          
          {steps.map((step, idx) => (
            <div key={idx} className="card-dark-hover p-6 rounded-2xl text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#06b6d4]/10 to-[#8b5cf6]/10 border border-[#06b6d4]/20 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.05)]">
                <span className="text-2xl font-black text-gradient-cyan-blue">{step.num}</span>
              </div>
              <h3 className="text-sm font-extrabold text-white">{step.title}</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed font-medium">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════ NEW SECTIONS ═══════════════════════════════════ */}
      {/* 1. Why Choose Our TeraBox Player? */}
      <section className="max-w-6xl mx-auto px-6 py-14 md:py-20 relative z-10 border-t border-white/[0.04]">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-white">Why Choose Our TeraBox Player?</h2>
          <p className="text-sm text-[#94a3b8] mt-3 font-medium">The most reliable TeraBox Link Opener experience.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          <div className="card-dark-hover p-6 rounded-2xl flex flex-col items-center text-center gap-3 bg-[#13161c] border border-white/[0.04]">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#1e1b4b] text-indigo-400 mb-2">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-extrabold text-white">TeraBox Online Player</h3>
            <p className="text-xs text-[#94a3b8] leading-relaxed font-medium">Works as an online TeraBox Video Player - no downloads needed.</p>
          </div>
          <div className="card-dark-hover p-6 rounded-2xl flex flex-col items-center text-center gap-3 bg-[#13161c] border border-white/[0.04]">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#2e1065] text-purple-400 mb-2">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-extrabold text-white">Works Everywhere</h3>
            <p className="text-xs text-[#94a3b8] leading-relaxed font-medium">Use it on your phone, laptop, tablet - works seamlessly.</p>
          </div>
          <div className="card-dark-hover p-6 rounded-2xl flex flex-col items-center text-center gap-3 bg-[#13161c] border border-white/[0.04]">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#450a0a] text-red-400 mb-2">
              <Zap className="w-6 h-6 text-orange-500 fill-orange-500" />
            </div>
            <h3 className="text-sm font-extrabold text-white">Super Fast</h3>
            <p className="text-xs text-[#94a3b8] leading-relaxed font-medium">Usually loads in 2-3 seconds. No waiting around.</p>
          </div>
          <div className="card-dark-hover p-6 rounded-2xl flex flex-col items-center text-center gap-3 bg-[#13161c] border border-white/[0.04]">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#422006] text-amber-500 mb-2">
              <Lock className="w-6 h-6 fill-amber-500" />
            </div>
            <h3 className="text-sm font-extrabold text-white">TeraBox Downloader</h3>
            <p className="text-xs text-[#94a3b8] leading-relaxed font-medium">Completely free TeraBox Downloader. No credit card required.</p>
          </div>
        </div>
      </section>

      {/* 2. Why I Built This Player */}
      <section className="max-w-5xl mx-auto px-6 py-14 md:py-20 relative z-10 border-t border-white/[0.04] bg-[#1a1c23] rounded-3xl mb-14 mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-5 text-left">
            <h2 className="text-2xl md:text-3xl font-black text-white">Why I Built This Player</h2>
            <div className="text-sm text-[#94a3b8] leading-relaxed flex flex-col gap-4 font-medium">
              <p>Here's the thing - I got tired of ads on random sites. I wanted a clean <strong>TeraBox Online Player</strong> that actually works. You know, the kind that doesn't force you to register or show 10 ads.</p>
              <p>So I built this TeraBox Player. Unlike others, our <strong>TeraBox Video Player</strong> works instantly. No popups, no redirects.</p>
              <p>It's a simple <strong>TeraBox Link Player</strong>. You can also use it as a <strong>TeraBox Link Downloader</strong> to save files for later. I created this <strong>TeraBox Downloader</strong> because the community deserved better.</p>
            </div>
          </div>
          <div className="bg-[#0f1115] p-6 sm:p-8 rounded-2xl border border-white/[0.04]">
            <h3 className="text-base font-extrabold text-white mb-6">Why You'll Love It</h3>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-sm text-[#cbd5e1]">🚀 Actually Fast: Processes links in 2-3 seconds</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-sm text-[#cbd5e1]">🕹️ Stream or Download: Your choice, instant access</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-sm text-[#cbd5e1]">💎 No Ads: Clean interface, no annoying popups</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-sm text-[#cbd5e1]">🔒 Private: We don't spy on what you watch</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Works On Everything (Seriously) */}
      <section className="max-w-5xl mx-auto px-6 py-14 md:py-20 relative z-10 border-t border-white/[0.04]">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-white">Works On Everything (Seriously)</h2>
          <p className="text-sm text-[#94a3b8] mt-3 font-medium">Works as a TeraBox Online Player on mobile, and a reliable TeraBox Downloader for PC.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="card-dark-hover p-6 sm:p-8 rounded-2xl flex flex-col gap-4 bg-[#13161c] border border-white/[0.04] text-left">
            <Smartphone className="w-6 h-6 text-blue-500" />
            <div>
              <h3 className="text-base font-extrabold text-white mb-2">On Your Phone</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed font-medium">Perfect for watching on the go. Big buttons and smooth touch controls.</p>
            </div>
          </div>
          <div className="card-dark-hover p-6 sm:p-8 rounded-2xl flex flex-col gap-4 bg-[#13161c] border border-white/[0.04] text-left">
            <Tablet className="w-6 h-6 text-blue-500" />
            <div>
              <h3 className="text-base font-extrabold text-white mb-2">On Tablets</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed font-medium">Great for watching in bed or on the couch. Streaming looks amazing on bigger screens.</p>
            </div>
          </div>
          <div className="card-dark-hover p-6 sm:p-8 rounded-2xl flex flex-col gap-4 bg-[#13161c] border border-white/[0.04] text-left">
            <Monitor className="w-6 h-6 text-blue-500" />
            <div>
              <h3 className="text-base font-extrabold text-white mb-2">On Computers</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed font-medium">Full power here. All features work perfectly and download speeds are super fast.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Advanced Player Technology */}
      <section className="max-w-5xl mx-auto px-6 py-14 md:py-20 relative z-10 border-t border-white/[0.04] mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-6 text-left">
            <h2 className="text-2xl md:text-3xl font-black text-white">Advanced Player Technology</h2>
            <p className="text-sm text-[#94a3b8] leading-relaxed font-medium">
              Experience power with our cutting-edge TeraBox Video Downloader technology. We use a smart TeraBox Player engine to ensure seamless connectivity and the fastest streaming available.
            </p>
            <div className="flex flex-col gap-5 mt-2">
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-bold text-blue-400 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-blue-500"></span> Smart Link Processing
                </h4>
                <p className="text-xs text-[#94a3b8] ml-3">Automatically detects links with 99.9% accuracy.</p>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-bold text-blue-400 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-blue-500"></span> Multi-Server Tech
                </h4>
                <p className="text-xs text-[#94a3b8] ml-3">Uses multiple servers to ensure uninterrupted streaming.</p>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-bold text-blue-400 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-blue-500"></span> Adaptive Quality
                </h4>
                <p className="text-xs text-[#94a3b8] ml-3">Adjusts video quality based on your internet speed.</p>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-bold text-blue-400 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-blue-500"></span> Zero Buffering
                </h4>
                <p className="text-xs text-[#94a3b8] ml-3">Advanced streaming technology eliminates interruptions.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-[#0f1115] p-6 sm:p-8 rounded-2xl border border-white/[0.04]">
            <h3 className="text-base font-extrabold text-white mb-6">Why We Stand Out</h3>
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl border border-white/[0.05] bg-white/[0.02] flex flex-col gap-1 text-left">
                <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider">Processing Speed</span>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-black text-white">3x</span>
                  <span className="text-sm text-[#cbd5e1] mb-1">Faster than competitors</span>
                </div>
              </div>
              <div className="p-4 rounded-xl border border-white/[0.05] bg-white/[0.02] flex flex-col gap-1 text-left">
                <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider">Uptime</span>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-black text-white">99.9%</span>
                  <span className="text-sm text-[#cbd5e1] mb-1">Reliable access</span>
                </div>
              </div>
              <div className="p-4 rounded-xl border border-white/[0.05] bg-white/[0.02] flex flex-col gap-1 text-left">
                <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider">Privacy</span>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-black text-white">100%</span>
                  <span className="text-sm text-[#cbd5e1] mb-1">No data storage</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ STATS ═══════════════════════════════════ */}
      <section ref={statsRef} className="max-w-5xl mx-auto px-6 py-10 relative z-10">
        <div className="grid grid-cols-3 gap-4 glass-panel border border-white/[0.06] py-10 px-6 rounded-3xl text-center max-w-4xl mx-auto shadow-[0_24px_80px_rgba(0,0,0,0.5)] relative overflow-hidden">
          <div className="absolute inset-0 glow-overlay-blue opacity-30 pointer-events-none" />
          <div className="flex flex-col gap-2 relative z-10">
            <span className="text-3xl md:text-4xl font-black text-gradient-blue-purple">
              {statsVisible ? `${(streamers / 1000).toFixed(0)}K+` : '10K+'}
            </span>
            <span className="text-[10px] text-[#64748b] font-extrabold uppercase tracking-widest">Happy Streamers</span>
          </div>
          <div className="flex flex-col gap-2 border-x border-white/[0.05] relative z-10">
            <span className="text-3xl md:text-4xl font-black text-white">
              {statsVisible ? `${(links / 1000000).toFixed(1)}M+` : '1.2M+'}
            </span>
            <span className="text-[10px] text-[#64748b] font-extrabold uppercase tracking-widest">Links Decoded</span>
          </div>
          <div className="flex flex-col gap-2 relative z-10">
            <span className="text-3xl md:text-4xl font-black text-emerald-400">99.9%</span>
            <span className="text-[10px] text-[#64748b] font-extrabold uppercase tracking-widest">Server Uptime</span>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ FAQ ═══════════════════════════════════ */}
      <section className="max-w-3xl mx-auto px-6 py-14 md:py-20 relative z-10 border-t border-white/[0.04]">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-[#94a3b8] mt-3 font-medium">Everything you need to know about TeraStream</p>
        </div>

        <div className="flex flex-col gap-3 max-w-2xl mx-auto">
          {faqs.map((faq, idx) => {
            const isActive = activeFaq === idx;
            return (
              <div key={idx} className={`bg-[#10131a] rounded-2xl overflow-hidden border transition-all duration-300 ${
                isActive ? 'border-blue-500/30 shadow-[0_0_24px_rgba(59,130,246,0.06)]' : 'border-white/[0.06] hover:border-white/[0.1]'
              }`}>
                <button
                  onClick={() => setActiveFaq(isActive ? null : idx)}
                  className="w-full py-4.5 px-5 flex items-center justify-between font-bold text-sm text-white hover:bg-white/[0.02] transition-colors duration-200 text-left cursor-pointer gap-3"
                >
                  <span>{faq.q}</span>
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive ? 'bg-blue-500/20 text-blue-400' : 'bg-white/[0.05] text-[#64748b]'
                  }`}>
                    {isActive ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </div>
                </button>
                {isActive && (
                  <div className="py-4 px-5 border-t border-white/[0.05] text-xs text-[#94a3b8] leading-relaxed font-medium animate-fade-up bg-blue-500/[0.02]">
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
