import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import GlassCard from '@/components/ui/GlassCard';
import { Settings as SettingsIcon, Sun, Moon, Key, Lock, Globe, Bell, CheckCircle } from 'lucide-react';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();

  // Custom Cookie settings (saved locally in browser)
  const [customCookie, setCustomCookie] = useState(() => {
    return localStorage.getItem('terabox_custom_cookie') || '';
  });
  
  const [bypassLocal, setBypassLocal] = useState(() => {
    return localStorage.getItem('terabox_bypass_local') === 'true';
  });

  const [notifUpdates, setNotifUpdates] = useState(true);
  const [notifNews, setNotifNews] = useState(false);
  const [language, setLanguage] = useState('en');
  const [success, setSuccess] = useState(false);

  const handleSaveCookie = (e) => {
    e.preventDefault();
    if (customCookie.trim()) {
      localStorage.setItem('terabox_custom_cookie', customCookie.trim());
    } else {
      localStorage.removeItem('terabox_custom_cookie');
    }
    localStorage.setItem('terabox_bypass_local', bypassLocal ? 'true' : 'false');
    
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col gap-8 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 glow-overlay-pink filter blur-3xl opacity-10"></div>

      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-black text-white">App Settings</h1>
        <p className="text-sm text-brand-muted">Configure preferences, themes, and developer configurations</p>
      </div>

      <div className="flex flex-col gap-6">
        {/* Theme customization */}
        <GlassCard className="border border-white/5" hover={false}>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-b-white/5 pb-3 mb-6 flex items-center gap-2">
            {theme === 'dark' ? <Moon className="w-5 h-5 text-brand-secondary" /> : <Sun className="w-5 h-5 text-brand-warning" />}
            <span>App Appearance</span>
          </h3>

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-bold text-white">Dark Theme Override</span>
              <span className="text-xs text-brand-muted">Swaps interface color palettes between dark and light modes</span>
            </div>
            <button
              onClick={toggleTheme}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border ${
                theme === 'dark'
                  ? 'bg-brand-secondary/15 border-brand-secondary/30 text-brand-secondary hover:bg-brand-secondary/25'
                  : 'bg-brand-warning/10 border-brand-warning/30 text-brand-warning hover:bg-brand-warning/20'
              }`}
            >
              {theme === 'dark' ? 'Dark Mode Active' : 'Light Mode Active'}
            </button>
          </div>
        </GlassCard>

        {/* Security & Scraper Cookie Override */}
        <GlassCard className="border border-white/5" hover={false}>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-b-white/5 pb-3 mb-6 flex items-center gap-2">
            <Key className="w-5 h-5 text-brand-primary" />
            <span>TeraBox Advanced Scraper Config</span>
          </h3>

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-brand-success/15 border border-brand-success/30 text-brand-success text-sm flex items-center gap-2.5">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span>Settings updated successfully.</span>
            </div>
          )}

          <form onSubmit={handleSaveCookie} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-white uppercase tracking-wider">Account Cookie (ndus)</label>
              <textarea
                value={customCookie}
                onChange={(e) => setCustomCookie(e.target.value)}
                placeholder="Paste your 'ndus' browser cookie value here..."
                rows={3}
                className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white font-mono"
              />
              <span className="text-[10px] text-brand-muted leading-relaxed">
                Provide your custom account cookie value if you hit public scraper rate limits. This resolves HD link streams.
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-white/5 pt-5">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-white">Enable custom cookie override</span>
                <span className="text-xs text-brand-muted">If toggled, ignores standard server cookie rules</span>
              </div>
              <input
                type="checkbox"
                checked={bypassLocal}
                onChange={(e) => setBypassLocal(e.target.checked)}
                className="w-5 h-5 rounded bg-black border border-white/10 text-brand-primary focus:ring-brand-primary accent-brand-primary cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="btn-primary py-3 px-6 text-sm font-bold w-full mt-4"
            >
              Save Scraper Configurations
            </button>
          </form>
        </GlassCard>

        {/* Notifications Checkboxes */}
        <GlassCard className="border border-white/5" hover={false}>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-b-white/5 pb-3 mb-6 flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-accent" />
            <span>App Notifications</span>
          </h3>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">Security Alerts & Updates</span>
                <span className="text-xs text-brand-muted">Receive notifications about server maintenance</span>
              </div>
              <input
                type="checkbox"
                checked={notifUpdates}
                onChange={(e) => setNotifUpdates(e.target.checked)}
                className="w-4.5 h-4.5 accent-brand-primary"
              />
            </div>
            
            <hr className="border-white/5" />

            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">News Broadcasts</span>
                <span className="text-xs text-brand-muted">Receive announcements about features releases</span>
              </div>
              <input
                type="checkbox"
                checked={notifNews}
                onChange={(e) => setNotifNews(e.target.checked)}
                className="w-4.5 h-4.5 accent-brand-primary"
              />
            </div>
          </div>
        </GlassCard>

      </div>
    </div>
  );
};

export default Settings;
