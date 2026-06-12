import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import api from '../services/api';
import { 
  Key, ShieldCheck, HelpCircle, Code, Copy, Eye, EyeOff, 
  Activity, Calendar, DollarSign, Loader2, Sparkles
} from 'lucide-react';

const DeveloperDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState(null);
  const [revealKey, setRevealKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchDevProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/developer/profile');
      if (res.data.status === 'success') {
        setProfile(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load developer profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevProfile();
  }, []);

  const handleRequestKey = async () => {
    setRequesting(true);
    try {
      const res = await api.post('/developer/key/request');
      if (res.data.status === 'success') {
        fetchDevProfile();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit API key request.');
    } finally {
      setRequesting(false);
    }
  };

  const handleCopyKey = (key) => {
    navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Never';
    return new Date(isoString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
        <span className="text-sm text-brand-muted font-semibold">Loading developer profile...</span>
      </div>
    );
  }

  const plan = profile?.developerPlan || { status: 'inactive' };
  const keyUsed = plan.requestUsed || 0;
  const keyLimit = plan.requestLimit || 0;
  const usePercentage = keyLimit > 0 ? Math.min(100, Math.floor((keyUsed / keyLimit) * 100)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col gap-8 relative">
      <div className="absolute top-1/4 right-1/4 w-80 h-80 glow-overlay-purple filter blur-3xl opacity-10"></div>

      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-white/5 pb-4">
        <h1 className="text-2xl md:text-3xl font-black text-white">Developer API Portal</h1>
        <p className="text-sm text-brand-muted">Integrate TeraStream proxy and downloader directly into your apps</p>
      </div>

      {error && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-8 flex flex-col items-center gap-3 text-center" hover={false}>
          <p className="text-brand-error font-semibold text-sm">{error}</p>
          <button onClick={fetchDevProfile} className="btn-primary py-2 px-6 text-xs font-bold">Retry</button>
        </GlassCard>
      )}

      {!error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Subscription Panel */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            
            {plan.status === 'inactive' && (
              <GlassCard className="border border-white/5 flex flex-col gap-6" hover={false}>
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="p-4 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-brand-primary">
                    <Key className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-black text-white">Request API Key</h3>
                  <p className="text-xs text-brand-muted leading-relaxed">
                    Subscribe to our Developer Plan to get a dedicated API key with high speed proxy stream access.
                  </p>
                </div>

                {/* Plan Details Card */}
                <div className="bg-black/35 rounded-xl border border-white/5 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs font-bold text-white border-b border-white/5 pb-2">
                    <span>Professional Plan</span>
                    <span className="text-brand-primary text-sm font-black">$29/month</span>
                  </div>
                  <ul className="text-[11px] text-brand-muted flex flex-col gap-1.5 list-disc list-inside">
                    <li>5,000 API requests limit</li>
                    <li>Direct video parser API access</li>
                    <li>Uncapped proxy stream bandwidth</li>
                    <li>Supports Android / Web embeddings</li>
                  </ul>
                </div>

                <button
                  onClick={handleRequestKey}
                  disabled={requesting}
                  className="btn-primary w-full py-3.5 text-xs font-black shadow-brand-primary/20"
                >
                  {requesting ? 'Submitting Request...' : 'Apply for API Access'}
                </button>
              </GlassCard>
            )}

            {plan.status === 'pending' && (
              <GlassCard className="border border-brand-warning/10 bg-brand-warning/5 flex flex-col items-center text-center gap-4 py-8" hover={false}>
                <div className="p-4 bg-brand-warning/10 border border-brand-warning/20 rounded-full text-brand-warning animate-pulse">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-white">Application Pending</h3>
                <p className="text-xs text-brand-muted max-w-[240px] leading-relaxed mx-auto">
                  Aapka API subscription request check kiya ja rha hai. Verification aur payment ke baad Admin aapki key activate kar dega.
                </p>
                <div className="text-[10px] text-brand-muted border-t border-white/5 pt-3 w-full">
                  Requested on: {formatDate(plan.requestedAt)}
                </div>
              </GlassCard>
            )}

            {plan.status === 'suspended' && (
              <GlassCard className="border border-brand-error/10 bg-brand-error/5 flex flex-col items-center text-center gap-4 py-8" hover={false}>
                <div className="p-4 bg-brand-error/10 border border-brand-error/20 rounded-full text-brand-error">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-white">API Key Suspended</h3>
                <p className="text-xs text-brand-muted max-w-[240px] leading-relaxed mx-auto">
                  Aapki developer key ko suspended mark kiya gaya hai. Expiration ya usage limit issues ko resolve karne ke liye admin ko support par query submit karein.
                </p>
              </GlassCard>
            )}

            {plan.status === 'active' && (
              <GlassCard className="border border-white/5 flex flex-col gap-6" hover={false}>
                
                {/* Usage statistics header */}
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4.5 h-4.5 text-brand-accent" />
                    <span>Usage Overview</span>
                  </h3>
                  <div className="flex justify-between items-end mt-2">
                    <span className="text-[10px] text-brand-muted font-bold">API KEY HITS</span>
                    <span className="text-xs font-black text-white">{keyUsed.toLocaleString()} / {keyLimit.toLocaleString()}</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5 relative mt-1">
                    <div 
                      className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full"
                      style={{ width: `${usePercentage}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] text-right text-brand-muted font-bold mt-1">{usePercentage}% capacity consumed</span>
                </div>

                {/* Expiry Details */}
                <div className="flex flex-col gap-3.5 border-t border-white/5 pt-5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-brand-muted font-semibold flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-brand-secondary" />
                      <span>Expires At</span>
                    </span>
                    <span className="text-white font-bold">{formatDate(plan.expiresAt)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-brand-muted font-semibold flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-brand-success" />
                      <span>Price Paid</span>
                    </span>
                    <span className="text-brand-success font-black">${plan.pricePaid?.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-brand-muted font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-brand-accent" />
                      <span>Auth Status</span>
                    </span>
                    <span className="bg-brand-success/15 border border-brand-success/20 px-2 py-0.5 rounded text-[8px] font-bold text-brand-success uppercase">
                      Active
                    </span>
                  </div>
                </div>

                {/* API Key container */}
                <div className="flex flex-col gap-2 border-t border-white/5 pt-5">
                  <label className="text-[10px] font-bold text-white uppercase tracking-wider">Your Secret API Key</label>
                  <div className="relative flex items-center">
                    <input
                      type={revealKey ? "text" : "password"}
                      readOnly
                      value={plan.apiKey || ''}
                      className="w-full pr-20 pl-3 py-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-mono"
                    />
                    <div className="absolute right-2 flex items-center gap-1">
                      <button
                        onClick={() => setRevealKey(!revealKey)}
                        className="p-1.5 text-brand-muted hover:text-white transition-colors"
                        title={revealKey ? "Hide API Key" : "Reveal API Key"}
                      >
                        {revealKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleCopyKey(plan.apiKey)}
                        className={`p-1.5 rounded transition-colors ${
                          copied ? 'text-brand-success' : 'text-brand-muted hover:text-white'
                        }`}
                        title="Copy API Key"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {copied && <span className="text-[9px] text-brand-success font-semibold text-right">Key copied to clipboard!</span>}
                </div>

              </GlassCard>
            )}

          </div>

          {/* Documentation Panel */}
          <div className="lg:col-span-2">
            <GlassCard className="border border-white/5 flex flex-col gap-6" hover={false}>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Code className="w-4.5 h-4.5 text-brand-primary" />
                <span>Integration Documentation</span>
              </h3>

              <div className="flex flex-col gap-4 text-sm leading-relaxed">
                <div>
                  <h4 className="font-bold text-white text-base">Video Parser Endpoint</h4>
                  <p className="text-xs text-brand-muted mt-1">
                    Send a GET request to resolve any shared TeraBox link into dynamic streaming/download files payload.
                  </p>
                </div>

                {/* HTTP Request details */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Endpoint URL</span>
                  <div className="flex items-center gap-2 bg-black/40 border border-white/10 p-3 rounded-xl font-mono text-xs text-white overflow-x-auto whitespace-nowrap">
                    <span className="bg-brand-primary/15 border border-brand-primary/25 px-2 py-0.5 rounded text-[10px] font-bold text-brand-primary uppercase">GET</span>
                    <span>{window.location.origin}/api/developer/parse?url=TERABOX_URL</span>
                  </div>
                </div>

                {/* Headers */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Required Headers</span>
                  <table className="w-full text-left border-collapse text-xs bg-black/25 rounded-xl border border-white/5 overflow-hidden">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/2 text-[9px] font-bold text-brand-muted uppercase tracking-wider">
                        <th className="py-2 px-4">Header Key</th>
                        <th className="py-2 px-4">Type</th>
                        <th className="py-2 px-4">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr>
                        <td className="py-3 px-4 font-mono text-white">x-api-key</td>
                        <td className="py-3 px-4 text-brand-muted">String</td>
                        <td className="py-3 px-4 text-brand-muted">Your active developer secret API key.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Code Examples */}
                <div className="flex flex-col gap-3">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Code Integration Samples</span>
                  
                  {/* cURL */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-brand-muted">cURL Request</span>
                    <pre className="bg-black/60 border border-white/5 p-4 rounded-xl font-mono text-[11px] text-white overflow-x-auto leading-relaxed">
{`curl -X GET "${window.location.origin}/api/developer/parse?url=https://terabox.com/s/1DAQBkVn96x6F94gjPI-zAQ" \\
  -H "x-api-key: ${plan.apiKey || 'YOUR_SECRET_API_KEY'}"`}
                    </pre>
                  </div>

                  {/* Node JS */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-brand-muted">JavaScript (Axios)</span>
                    <pre className="bg-black/60 border border-white/5 p-4 rounded-xl font-mono text-[11px] text-white overflow-x-auto leading-relaxed">
{`const axios = require('axios');

axios.get('${window.location.origin}/api/developer/parse', {
  params: { url: 'https://terabox.com/s/1DAQBkVn96x6F94gjPI-zAQ' },
  headers: { 'x-api-key': '${plan.apiKey || 'YOUR_SECRET_API_KEY'}' }
})
.then(response => {
  console.log('Video Stream URL:', response.data.data.streamUrl);
  console.log('Direct Download Link:', response.data.data.dlink);
})
.catch(error => {
  console.error('API Error:', error.response?.data?.message || error.message);
});`}
                    </pre>
                  </div>

                  {/* Android Java */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-brand-muted">Android (OkHttp Example)</span>
                    <pre className="bg-black/60 border border-white/5 p-4 rounded-xl font-mono text-[11px] text-white overflow-x-auto leading-relaxed">
{`OkHttpClient client = new OkHttpClient();

Request request = new Request.Builder()
  .url("${window.location.origin}/api/developer/parse?url=https://terabox.com/s/1DAQBkVn96x6F94gjPI-zAQ")
  .get()
  .addHeader("x-api-key", "${plan.apiKey || "YOUR_SECRET_API_KEY"}")
  .build();

client.newCall(request).enqueue(new Callback() {
  @Override
  public void onFailure(Call call, IOException e) {
    e.printStackTrace();
  }

  @Override
  public void onResponse(Call call, Response response) throws IOException {
    if (response.isSuccessful()) {
      String responseData = response.body().string();
      // Parse JSON payload to extract streamUrl for ExoPlayer/VLC SDK
    }
  }
});`}
                    </pre>
                  </div>

                </div>

              </div>
            </GlassCard>
          </div>

        </div>
      )}
    </div>
  );
};

export default DeveloperDashboard;
