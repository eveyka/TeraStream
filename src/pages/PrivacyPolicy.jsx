import React, { useEffect } from 'react';
import { Lock, Eye, Database, Share2 } from 'lucide-react';

const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-8 relative min-h-screen">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 glow-overlay-purple filter blur-[120px] opacity-20 pointer-events-none rounded-full"></div>

      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 relative z-10 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-[2px] shadow-[0_0_30px_rgba(16,185,129,0.3)]">
          <div className="w-full h-full bg-black/80 rounded-[14px] flex items-center justify-center backdrop-blur-xl">
            <Lock className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">Privacy Policy</h1>
        <p className="text-brand-muted font-bold tracking-widest uppercase text-[10px] md:text-xs">Last Updated: June 2026</p>
      </div>

      <div className="relative z-10 flex flex-col gap-8 text-white/80 text-sm md:text-base leading-relaxed">
        
        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-emerald-400 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            1. Information We Collect
          </h2>
          <p>
            When you register for an account, we collect your email address, username, and encrypted password. We also log standard analytics data such as IP addresses (temporarily for rate-limiting), browser type, and operating system to improve platform stability.
          </p>
          <p>
            When you parse a video, the input URL is processed by our servers. We do not permanently link the URLs you parse to your personal identity in a publicly viewable manner unless you intentionally save them to your private History or Bookmarks.
          </p>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-emerald-400 flex items-center gap-2">
            <Database className="w-5 h-5" />
            2. How We Use Your Data
          </h2>
          <ul className="list-disc pl-5 flex flex-col gap-2">
            <li>To provide, operate, and maintain our premium streaming services.</li>
            <li>To track your daily bandwidth or video parsing limits (for free tier users).</li>
            <li>To process transactions for Premium subscriptions and maintain billing records.</li>
            <li>To send you administrative updates, security alerts, and system broadcast notices.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-emerald-400 flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            3. Third-Party Sharing
          </h2>
          <p>
            We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our website (e.g., Firebase Auth, Cloudflare), as long as those parties agree to keep this information confidential.
          </p>
          <p>
            We may share anonymous, aggregated data regarding video parsing trends (e.g., the Trending section) that does not identify any individual user.
          </p>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-emerald-400">4. Data Security & Cookies</h2>
          <p>
            We implement high-level security measures, including AES encryption and secure JWT tokens, to protect your data. Your ndus cookies (if manually provided) are stored securely and used exclusively for your session to bypass rate limits. 
          </p>
          <p>
            Our site uses "cookies" to enhance your experience, maintain your session state, and remember your display preferences.
          </p>
        </section>

      </div>
    </div>
  );
};

export default PrivacyPolicy;
