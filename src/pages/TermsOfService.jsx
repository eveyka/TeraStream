import React, { useEffect } from 'react';
import { Shield, FileText, Server, AlertTriangle } from 'lucide-react';

const TermsOfService = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-8 relative min-h-screen">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 glow-overlay-purple filter blur-[120px] opacity-20 pointer-events-none rounded-full"></div>

      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 relative z-10 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-[2px] shadow-[0_0_30px_rgba(99,102,241,0.3)]">
          <div className="w-full h-full bg-black/80 rounded-[14px] flex items-center justify-center backdrop-blur-xl">
            <FileText className="w-8 h-8 text-indigo-400" />
          </div>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">Terms of Service</h1>
        <p className="text-brand-muted font-bold tracking-widest uppercase text-[10px] md:text-xs">Last Updated: June 2026</p>
      </div>

      <div className="relative z-10 flex flex-col gap-8 text-white/80 text-sm md:text-base leading-relaxed">
        
        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-indigo-400 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using TeraStream, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you do not have permission to access the Service. TeraStream serves exclusively as an indexing and resolving proxy interface.
          </p>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-indigo-400 flex items-center gap-2">
            <Server className="w-5 h-5" />
            2. Service Architecture & Liability
          </h2>
          <p>
            TeraStream does not host, upload, or store any video files or copyrighted materials on its own servers. Our engine simply processes publicly available links provided by the users and proxies the video streams through Cloudflare Edge networks. 
          </p>
          <p>
            We act solely as a transit protocol and cannot be held responsible for the content, legality, or safety of the files you choose to parse and stream using our service.
          </p>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-indigo-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            3. User Obligations
          </h2>
          <ul className="list-disc pl-5 flex flex-col gap-2">
            <li>You agree not to use the platform for any illegal or unauthorized purpose.</li>
            <li>You are strictly prohibited from automating requests via bots or scrapers unless utilizing the official Developer API under an active subscription.</li>
            <li>You must not abuse the Premium trial systems through multi-accounting or fraudulent referrals. Accounts found violating this will be permanently banned.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-indigo-400">4. Premium Subscriptions</h2>
          <p>
            Premium memberships grant access to enhanced streaming speeds, multi-threaded downloading, and an ad-free interface. Subscriptions are billed on a non-refundable basis. In the event of temporary server downtimes, compensation in the form of extended days may be granted at the sole discretion of the administration.
          </p>
        </section>

        <section className="flex flex-col gap-3 p-6 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-xl shadow-lg">
          <h2 className="text-lg md:text-xl font-black text-indigo-400">5. Changes to Terms</h2>
          <p>
            We reserve the right to modify or replace these Terms at any time. Material changes will be broadcasted via the Admin Announcements panel on the Home screen. What constitutes a material change will be determined at our sole discretion.
          </p>
        </section>

      </div>
    </div>
  );
};

export default TermsOfService;
