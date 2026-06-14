import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { 
  Play, Shield, Zap, Sparkles, HardDrive, Smartphone,
  Users, ChevronDown, ChevronUp, Quote
} from 'lucide-react';

const Landing = () => {
  const { isLoggedIn, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const handleWatchNow = () => {
    if (isLoggedIn) {
      navigate('/home');
    } else {
      // Automatically log in as guest for seamless entry
      loginAsGuest();
      navigate('/home');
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
      <div className="absolute top-20 left-10 w-96 h-96 rounded-full glow-overlay-pink filter blur-3xl opacity-30 animate-float-slow"></div>
      <div className="absolute top-60 right-10 w-96 h-96 rounded-full glow-overlay-purple filter blur-3xl opacity-30 animate-float-slow" style={{ animationDelay: '2s' }}></div>


      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20 md:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-6">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 py-1.5 px-3.5 rounded-full">
            <Sparkles className="w-4.5 h-4.5 text-brand-primary animate-pulse" />
            <span className="text-xs font-bold tracking-wider uppercase text-white/90">Production Ready SaaS</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Stream TeraBox Videos <br className="hidden md:inline" />
            <span className="text-gradient-pink-purple">Instantly & Securely</span>
          </h1>

          <p className="text-base md:text-lg text-brand-muted leading-relaxed max-w-xl">
            Say goodbye to app download requirements, slow speeds, and intrusive popups. Paste your link, sit back, and stream in our custom media player.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full sm:w-auto mt-4">
            <button onClick={handleWatchNow} className="btn-primary py-4 px-8 text-base">
              <Play className="fill-white w-5 h-5 translate-x-0.5" />
              <span>Watch Now (Free)</span>
            </button>
            <Link to="/login" className="btn-secondary py-4 px-8 text-base text-center">
              Login to Save History
            </Link>
          </div>
        </div>

        {/* Hero Graphic Card */}
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-secondary opacity-30 blur-lg animate-pulse-slow"></div>
          <GlassCard className="w-full max-w-[400px] border border-white/10 flex flex-col gap-6" hover={false}>
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
              </div>
              <span className="text-xs font-bold tracking-wider text-brand-muted">TeraStream Player</span>
            </div>

            <div className="w-full aspect-video rounded-xl bg-black/40 border border-white/5 flex flex-col items-center justify-center gap-3 relative overflow-hidden group">
              <div className="absolute inset-0 bg-cover bg-center opacity-40 blur-xs transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url('https://picsum.photos/400/220?grayscale')` }}></div>
              <div className="relative p-3.5 bg-brand-primary rounded-full shadow-lg shadow-brand-primary/25 cursor-pointer z-10 hover:scale-110 transition-transform duration-200">
                <Play className="fill-white text-white w-6 h-6 translate-x-0.5" />
              </div>
              <span className="relative text-xs text-white/90 font-bold tracking-wide z-10 bg-black/40 px-3 py-1 rounded-full border border-white/5">
                Ready to stream
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full" style={{ width: '68%' }}></div>
              </div>
              <div className="flex items-center justify-between text-xs text-brand-muted font-bold">
                <span>02:35</span>
                <span>05:10</span>
              </div>
            </div>
          </GlassCard>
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
