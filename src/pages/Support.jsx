import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { HelpCircle, Mail, FileText, Send, CheckCircle2, ShieldAlert } from 'lucide-react';

const Support = () => {
  const { user } = useAuth();

  const [name, setName] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('contact'); // 'contact' | 'feedback' | 'bug'

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/support/ticket', {
        name,
        email,
        subject,
        message,
        type
      });
      if (res.data.status === 'success') {
        setSuccess(true);
        setSubject('');
        setMessage('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit support ticket.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 glow-overlay-pink filter blur-3xl opacity-10"></div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-3xl font-black text-white">Help & Support</h1>
          <p className="text-sm text-brand-muted">Submit bugs, feedback, or general contact inquiries</p>
        </div>
        <HelpCircle className="w-8 h-8 text-brand-primary" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Info panel */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <GlassCard className="flex flex-col gap-3 border border-white/5" hover={false}>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Troubleshooting</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              If a video fails to play:
              <br />1. Check that the TeraBox share link is public and still accessible.
              <br />2. Insert your private session cookie (ndus) inside settings to refresh links resolution.
            </p>
          </GlassCard>

          <GlassCard className="flex flex-col gap-3 border border-white/5" hover={false}>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Bug Reports</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              When reporting player issues, please include the browser type and the shared link format.
            </p>
          </GlassCard>
        </div>

        {/* Support Form */}
        <div className="md:col-span-2">
          <GlassCard className="border border-white/5" hover={false}>
            {success ? (
              <div className="flex flex-col items-center gap-4 text-center py-10">
                <CheckCircle2 className="w-14 h-14 text-brand-success animate-bounce" />
                <h3 className="text-xl font-bold text-white">Ticket Submitted</h3>
                <p className="text-sm text-brand-muted max-w-sm">
                  We have successfully registered your support inquiry. Our administrators will review the ticket shortly.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="btn-primary py-2.5 px-6 text-sm mt-4"
                >
                  Submit Another Ticket
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {error && (
                  <div className="p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Name"
                      className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4 h-4" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-11 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">Inquiry Category</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white cursor-pointer"
                  >
                    <option value="contact" className="bg-brand-bg text-white">General Inquiry / Contact</option>
                    <option value="feedback" className="bg-brand-bg text-white">Feedback & Improvement</option>
                    <option value="bug" className="bg-brand-bg text-white">Bug Report / Parser Crash</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">Subject</label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Ticket subject"
                      className="w-full pl-11 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">Detailed Message</label>
                  <textarea
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your issue or suggestion in detail..."
                    rows={5}
                    className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary py-3 px-6 text-sm font-bold flex items-center justify-center gap-2 mt-4"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Submitting...' : 'Submit Support Ticket'}</span>
                </button>

              </form>
            )}
          </GlassCard>
        </div>

      </div>
    </div>
  );
};

export default Support;
