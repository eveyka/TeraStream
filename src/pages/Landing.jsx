import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '@/services/api';
import useCounter from '@/hooks/useCounter';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';
import { 
  Play, Shield, Zap, Sparkles, HardDrive, Smartphone,
  ChevronDown, ChevronUp, Link2, Clipboard, Download, Crown, ArrowRight, ShieldAlert, CheckCircle2, Globe
} from 'lucide-react';

const Landing = () => {
  const { isLoggedIn, loginAsGuest, settings } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const statsRef = useRef(null);
  const statsVisible = useIntersectionObserver(statsRef, { threshold: 0.2 });

  const streamers = useCounter(10000, 2000, statsVisible);
  const links = useCounter(1200000, 2200, statsVisible);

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
      if (text) {
        setUrl(text);
        setError(null);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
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
    <div className="w-full relative min-h-screen overflow-x-hidden bg-mesh-dark">
      
      {/* Background animated glow orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-20%] left-[10%] w-[600px] h-[600px] rounded-full opacity-[0.05] animate-orb" style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />
        <div className="absolute top-[25%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-[0.04] animate-orb-delay" style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full opacity-[0.035] animate-orb" style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', animationDuration: '20s' }} />
      </div>

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-4 pt-16 pb-12 md:pt-24 md:pb-16 flex flex-col gap-8 md:gap-12 relative z-10">

        {/* Badge & Title */}
        <div className="flex flex-col gap-4 text-center animate-fade-up">
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full select-none shadow-[0_0_15px_rgba(59,130,246,0.1)]">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              <span>Free TeraBox Video Streaming</span>
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black leading-[1.1] tracking-tight">
            <span className="text-white">Stream Any </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 animate-gradient-x">TeraBox Video</span>
            <br />
            <span className="text-white text-glow-blue">Instantly Online</span>
          </h1>
          <p className="text-sm md:text-base text-[#94a3b8] font-medium max-w-xl mx-auto leading-relaxed">
            Skip boundaries. No app, no speed caps, no intrusive redirections. Paste your TeraBox share URL and play or download instantly.
          </p>
        </div>

        {/* Glassmorphic Parser Input Container */}
        <div className="animate-fade-up max-w-2xl mx-auto w-full" style={{ animationDelay: '0.1s' }}>
          <div className="bg-[#10131a]/80 border border-white/[0.06] rounded-3xl p-5 md:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-all duration-300 hover:border-white/[0.1]">
            <form onSubmit={(e) => handleAction(e, 'play')} className="flex flex-col gap-4">
              <div className="flex flex-col gap-4">
                
                {/* Embedded URL Input with dynamic copy-paste state */}
                <div className="relative group">
                  <div className="absolute inset-0 bg-blue-500/5 rounded-xl blur-lg transition-all duration-300 group-focus-within:bg-blue-500/10 group-focus-within:blur-xl" />
                  <div className="relative">
                    <Link2 className="absolute left-4.5 top-1/2 -translate-y-1/2 text-[#64748b] w-4.5 h-4.5 transition-colors group-focus-within:text-blue-400" />
                    <input
                      type="text"
                      required
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="Paste your TeraBox link here..."
                      className="w-full pl-12 pr-24 py-4.5 bg-[#080a0f] border border-white/[0.08] rounded-xl text-sm text-white placeholder-[#4b5563] font-semibold transition-all duration-200 focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/40"
                    />
                    <button
                      type="button"
                      onClick={handlePasteFromClipboard}
                      className={`absolute right-2 top-1/2 -translate-y-1/2 ${
                        copied ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-500'
                      } text-white text-[10px] font-black px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-all duration-200 cursor-pointer select-none active:scale-95 shadow-lg shadow-blue-500/10`}
                    >
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>{copied ? 'PASTED!' : 'PASTE'}</span>
                    </button>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="grid grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={(e) => handleAction(e, 'play')}
                    disabled={loading}
                    className="btn-play py-4 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold select-none disabled:opacity-50 active:scale-[0.98]"
                  >
                    {loading && activeAction === 'play' ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Play className="fill-white w-4.5 h-4.5 translate-x-0.5" />
                        <span>Play Stream</span>
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={(e) => handleAction(e, 'download')}
                    disabled={loading}
                    className="btn-download py-4 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold select-none disabled:opacity-50 active:scale-[0.98]"
                  >
                    {loading && activeAction === 'download' ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Download className="w-4.5 h-4.5" />
                        <span>Download HD</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="flex items-center justify-center gap-5 text-[10px] text-[#64748b] font-extrabold uppercase tracking-wider pt-2 border-t border-white/[0.04] mt-1 select-none">
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> No signup needed</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> 100% Free</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> HD Quality</span>
                </div>

              </div>
            </form>

            {error && (
              <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-3 animate-fade-up">
                <ShieldAlert className="w-4.5 h-4.5 flex-shrink-0" />
                <p className="leading-relaxed font-semibold">{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Banners Layout (Viral & Premium Trial) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto w-full animate-fade-up" style={{ animationDelay: '0.15s' }}>
          
          {/* Viral Promo Banner */}
          <div 
            onClick={() => navigate('/viral-videos')}
            className="bg-gradient-to-r from-emerald-500/10 via-green-500/5 to-emerald-500/10 border border-emerald-500/15 hover:border-emerald-500/35 rounded-2xl p-4 flex items-center justify-between cursor-pointer select-none transition-all duration-300 hover:shadow-[0_0_24px_rgba(16,185,129,0.15)] group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="bg-emerald-500 text-black text-[9px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider shrink-0 shadow-md shadow-emerald-500/20">
                TRENDING
              </span>
              <span className="font-extrabold text-emerald-400 text-xs truncate leading-snug">
                🎥 Watch Viral Videos & Clips
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-black flex items-center justify-center shrink-0 ml-3 transition-all duration-300">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Premium Trial Claim Banner */}
          {settings?.freeTrialEnabled !== false && (
            <div 
              onClick={() => navigate('/buy-premium')}
              className="bg-gradient-to-r from-[#1a1200] via-[#201705] to-[#1a1200] border border-[#fbbf24]/20 hover:border-[#fbbf24]/40 rounded-2xl p-4 flex items-center justify-between cursor-pointer select-none transition-all duration-300 hover:shadow-[0_0_24px_rgba(251,191,36,0.1)] group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-8 h-8 bg-gradient-to-br from-[#d97706] to-[#fbbf24] rounded-lg flex items-center justify-center shadow-lg shadow-[#fbbf24]/20 shrink-0">
                  <Crown className="text-black fill-black w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col text-left truncate">
                  <h4 className="text-xs font-black text-white">Claim Free Premium Trial</h4>
                  <p className="text-[10px] text-[#94a3b8] font-bold mt-0.5 truncate">Enjoy direct high-speed playback</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#fbbf24]/10 text-[#fbbf24] group-hover:bg-[#fbbf24] group-hover:text-black flex items-center justify-center shrink-0 ml-3 transition-all duration-300">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          )}

        </div>
      </div>

      {/* How It Works Section */}
      <section className="max-w-5xl mx-auto px-6 py-16 md:py-24 relative z-10 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 shadow-[0_0_15px_rgba(99,102,241,0.05)]">
            <span>Simple 3-Step Process</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-white">How It Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto relative">
          <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
          
          {steps.map((step, idx) => (
            <div key={idx} className="card-dark-hover p-6 rounded-2xl text-center flex flex-col items-center gap-4 border border-white/[0.04] bg-[#10131a]/40 backdrop-blur-md">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border border-blue-500/20 flex items-center justify-center shadow-lg shadow-blue-500/5">
                <span className="text-2xl font-black text-blue-400">{step.num}</span>
              </div>
              <h3 className="text-sm font-extrabold text-white">{step.title}</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed font-semibold">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-5xl mx-auto px-6 py-16 md:py-24 relative z-10 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 shadow-[0_0_15px_rgba(59,130,246,0.05)]">
            <Globe className="w-3.5 h-3.5" />
            <span>Built for Speed & Privacy</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-white">Packed with Premium Features</h2>
          <p className="text-xs md:text-sm text-[#94a3b8] mt-3 max-w-xl mx-auto font-semibold leading-relaxed">
            Everything you need to play, stream, and download cloud video links cleanly and fast.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="card-dark-hover p-6 rounded-2xl flex gap-5 border border-white/[0.04] bg-[#10131a]/40 backdrop-blur-md">
                <div className={`${feat.iconBg} p-3 rounded-xl flex-shrink-0 h-fit shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-extrabold text-white">{feat.title}</h3>
                  <p className="text-xs text-[#94a3b8] leading-relaxed font-semibold">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Animated Stats Section */}
      <section ref={statsRef} className="max-w-5xl mx-auto px-6 py-12 relative z-10">
        <div className="grid grid-cols-3 gap-4 bg-gradient-to-br from-[#10131a]/90 to-[#0c0e14]/90 border border-white/[0.06] py-12 px-6 rounded-3xl text-center max-w-3xl mx-auto shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop-blur-md">
          <div className="flex flex-col gap-2">
            <span className="text-3xl md:text-4xl font-black text-gradient-blue-purple tracking-tight">
              {statsVisible ? `${(streamers / 1000).toFixed(0)}K+` : '10K+'}
            </span>
            <span className="text-[9px] text-[#64748b] font-black uppercase tracking-widest">Happy Streamers</span>
          </div>
          <div className="flex flex-col gap-2 border-x border-white/[0.05]">
            <span className="text-3xl md:text-4xl font-black text-white tracking-tight">
              {statsVisible ? `${(links / 1000000).toFixed(1)}M+` : '1.2M+'}
            </span>
            <span className="text-[9px] text-[#64748b] font-black uppercase tracking-widest">Links Decoded</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-3xl md:text-4xl font-black text-emerald-400 tracking-tight">99.9%</span>
            <span className="text-[9px] text-[#64748b] font-black uppercase tracking-widest">Server Uptime</span>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-3xl mx-auto px-6 py-16 md:py-24 relative z-10 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-4xl font-black text-white">Frequently Asked Questions</h2>
          <p className="text-xs md:text-sm text-[#94a3b8] mt-3 font-semibold">Everything you need to know about TeraStream</p>
        </div>

        <div className="flex flex-col gap-4 max-w-2xl mx-auto">
          {faqs.map((faq, idx) => {
            const isActive = activeFaq === idx;
            return (
              <div key={idx} className={`bg-[#10131a]/60 rounded-2xl overflow-hidden border transition-all duration-300 ${
                isActive ? 'border-blue-500/30 shadow-[0_0_24px_rgba(59,130,246,0.08)] bg-[#10131a]' : 'border-white/[0.06] hover:border-white/[0.1]'
              }`}>
                <button
                  onClick={() => setActiveFaq(isActive ? null : idx)}
                  className="w-full py-4.5 px-6 flex items-center justify-between font-extrabold text-sm text-white hover:bg-white/[0.02] transition-colors duration-200 text-left cursor-pointer gap-4"
                >
                  <span>{faq.q}</span>
                  <div className={`flex-shrink-0 w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive ? 'bg-blue-500/20 text-blue-400' : 'bg-white/[0.05] text-[#64748b]'
                  }`}>
                    {isActive ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>
                {isActive && (
                  <div className="py-4 px-6 border-t border-white/[0.04] text-xs text-[#94a3b8] leading-relaxed font-semibold animate-fade-up bg-blue-500/[0.02]">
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
