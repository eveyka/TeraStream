import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { HelpCircle, Mail, FileText, Send, CheckCircle2, ShieldAlert, Clock, MessageSquare, ChevronDown, CheckCircle } from 'lucide-react';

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

  const [myTickets, setMyTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [expandedTicketId, setExpandedTicketId] = useState(null);

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const fetchMyTickets = async () => {
    if (!user) return;
    setLoadingTickets(true);
    try {
      const res = await api.get('/support/tickets');
      if (res.data.status === 'success') {
        setMyTickets(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch tickets', err);
    } finally {
      setLoadingTickets(false);
    }
  };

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
        fetchMyTickets(); // Refresh tickets list
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit support ticket.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTicketExpand = (id) => {
    setExpandedTicketId(prev => prev === id ? null : id);
  };

  return (
    <div className="max-w-4xl mx-auto md:px-6 pb-20 md:py-10 flex flex-col gap-10 relative min-h-screen">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 glow-overlay-purple filter blur-[120px] opacity-20 pointer-events-none rounded-full"></div>

      {/* Futuristic Header */}
      <div className="relative px-5 md:px-0 mt-6 md:mt-0">
        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-accent p-[2px] shadow-[0_0_30px_rgba(37,99,235,0.3)]">
            <div className="w-full h-full bg-black/80 rounded-[14px] flex items-center justify-center backdrop-blur-xl">
              <HelpCircle className="w-6 h-6 md:w-8 md:h-8 text-brand-primary drop-shadow-[0_0_10px_rgba(37,99,235,0.8)]" />
            </div>
          </div>
          <div className="flex flex-col drop-shadow-2xl">
            <h1 className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">Help & Support Center</h1>
            <p className="text-[10px] md:text-xs text-brand-primary font-bold tracking-widest uppercase mt-1">Premium Ticketing System</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-5 md:px-0">
        
        {/* Left Column: Quick Info */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="p-5 border border-white/10 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-2xl rounded-[32px] shadow-2xl flex flex-col gap-4">
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-brand-warning" />
              Troubleshooting
            </h3>
            <div className="text-[11px] text-white/60 leading-relaxed font-semibold">
              <p className="mb-2">If a video fails to play or load:</p>
              <ul className="list-disc pl-4 flex flex-col gap-2">
                <li>Check that the TeraBox share link is public and accessible.</li>
                <li>Ensure the original video is not deleted.</li>
                <li>Go to Profile and insert your private session cookie (ndus) inside settings if the public pool is full.</li>
              </ul>
            </div>
          </div>

          <div className="p-5 border border-white/10 bg-gradient-to-b from-brand-primary/10 to-transparent backdrop-blur-2xl rounded-[32px] shadow-[0_10px_30px_rgba(37,99,235,0.15)] flex flex-col gap-4">
             <h3 className="text-xs font-black text-brand-primary uppercase tracking-widest">Expected Response Time</h3>
             <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/70 font-bold uppercase tracking-wider">Premium Users</span>
                <span className="text-xs font-black text-brand-primary">~2 Hours</span>
             </div>
             <div className="w-full h-px bg-white/5" />
             <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/70 font-bold uppercase tracking-wider">Free Users</span>
                <span className="text-xs font-black text-white">~24 Hours</span>
             </div>
          </div>
        </div>

        {/* Right Column: Support Form */}
        <div className="lg:col-span-2">
          <div className="p-6 md:p-8 border border-white/10 bg-[#090b0f]/80 backdrop-blur-2xl rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {success ? (
              <div className="flex flex-col items-center gap-6 text-center py-12 animate-fadeIn">
                <div className="relative">
                  <div className="absolute inset-0 bg-brand-success/20 filter blur-2xl rounded-full" />
                  <CheckCircle2 className="w-20 h-20 text-brand-success drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-bounce" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-2xl font-black text-white">Ticket Deployed</h3>
                  <p className="text-xs text-brand-muted max-w-sm font-semibold leading-relaxed">
                    Your inquiry has successfully reached our core system. Track the status of your ticket below.
                  </p>
                </div>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-6 py-3 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest transition-all active:scale-95"
                >
                  Deploy Another Ticket
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/5">
                  <h2 className="text-sm font-black text-white uppercase tracking-widest">New Ticket Console</h2>
                </div>

                {error && (
                  <div className="p-4 rounded-2xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs font-bold flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Name / Alias</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-3.5 bg-black/50 border border-white/5 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold shadow-inner transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Email Address</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="w-4 h-4 text-white/30 group-focus-within:text-brand-primary transition-colors" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full pl-11 pr-4 py-3.5 bg-black/50 border border-white/5 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold shadow-inner transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Category</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full px-4 py-3.5 bg-black/50 border border-white/5 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold shadow-inner transition-all cursor-pointer appearance-none"
                    >
                      <option value="contact" className="bg-[#090b0f] text-white">General Inquiry</option>
                      <option value="feedback" className="bg-[#090b0f] text-white">Platform Feedback</option>
                      <option value="bug" className="bg-[#090b0f] text-white">Bug / Crash Report</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Subject</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <FileText className="w-4 h-4 text-white/30 group-focus-within:text-brand-primary transition-colors" />
                      </div>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Brief summary..."
                        className="w-full pl-11 pr-4 py-3.5 bg-black/50 border border-white/5 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold shadow-inner transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-white/50 uppercase tracking-widest pl-1">Detailed Log / Message</label>
                  <textarea
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe the issue, feature request, or inquiry in detail..."
                    rows={4}
                    className="w-full px-4 py-4 bg-black/50 border border-white/5 rounded-2xl focus:border-brand-primary focus:bg-brand-primary/5 focus:outline-none text-sm text-white font-semibold shadow-inner transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group relative mt-2 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 overflow-hidden transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(37,99,235,0.3)] disabled:opacity-50"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                  <Send className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{loading ? 'Transmitting Data...' : 'Deploy Support Ticket'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ─── My Tickets Tracker ─── */}
      {user && (
        <div className="px-5 md:px-0 mt-8 flex flex-col gap-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <MessageSquare className="w-6 h-6 text-brand-primary" />
            <h2 className="text-xl md:text-2xl font-black text-white">Active Transmissions</h2>
            <span className="ml-auto text-[10px] bg-white/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-widest border border-white/10 text-white/70">
              {myTickets.length} Tickets
            </span>
          </div>

          {loadingTickets ? (
            <div className="py-10 flex justify-center">
               <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : myTickets.length === 0 ? (
            <div className="p-8 border border-white/5 bg-white/5 rounded-[32px] text-center flex flex-col items-center justify-center gap-3">
              <Clock className="w-10 h-10 text-brand-muted opacity-50" />
              <p className="text-sm font-semibold text-brand-muted">You have no active support transmissions.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {myTickets.map(ticket => {
                const isExpanded = expandedTicketId === ticket.id;
                
                // Status mapping
                let statusColor = "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
                let StatusIcon = Clock;
                if (ticket.status === 'open') {
                  statusColor = "bg-amber-500/10 text-amber-500 border-amber-500/20";
                } else if (ticket.status === 'answered') {
                  statusColor = "bg-brand-success/15 text-brand-success border-brand-success/30";
                  StatusIcon = CheckCircle;
                } else if (ticket.status === 'closed') {
                  statusColor = "bg-white/5 text-white/40 border-white/10";
                }

                return (
                  <div key={ticket.id} className="flex flex-col bg-[#090b0f]/80 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden transition-all duration-300 shadow-lg">
                    {/* Ticket Header / Clickable Area */}
                    <div 
                      onClick={() => toggleTicketExpand(ticket.id)}
                      className="flex items-center justify-between p-5 md:p-6 cursor-pointer hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex flex-col gap-1.5 min-w-0 pr-4">
                        <div className="flex items-center gap-2">
                           <span className="text-[9px] uppercase tracking-widest font-black text-brand-primary/80 bg-brand-primary/10 px-2 py-0.5 rounded-full border border-brand-primary/20">
                             {ticket.type}
                           </span>
                           <span className="text-[10px] text-brand-muted font-bold">
                             {ticket.createdAt ? new Date(ticket.createdAt._seconds ? ticket.createdAt._seconds * 1000 : ticket.createdAt).toLocaleDateString() : ''}
                           </span>
                        </div>
                        <h4 className="text-sm md:text-base font-black text-white truncate">{ticket.subject}</h4>
                      </div>
                      
                      <div className="flex items-center gap-3 md:gap-4 shrink-0">
                        <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${statusColor}`}>
                          <StatusIcon className="w-3 h-3" />
                          <span className="text-[10px] font-black uppercase tracking-widest">{ticket.status}</span>
                        </div>
                        <div className={`md:hidden p-2 rounded-full border ${statusColor}`}>
                          <StatusIcon className="w-4 h-4" />
                        </div>
                        <ChevronDown className={`w-5 h-5 text-brand-muted transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                    </div>

                    {/* Expandable Content Area */}
                    <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <div className="p-5 md:p-6 pt-0 border-t border-white/5 mt-2 flex flex-col gap-6">
                          
                          {/* User Message Bubble */}
                          <div className="flex flex-col gap-2 w-full md:w-4/5 ml-auto">
                            <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider text-right px-2">You</span>
                            <div className="p-4 rounded-[20px] rounded-tr-sm bg-brand-primary/10 border border-brand-primary/20 text-white/90 text-xs md:text-sm leading-relaxed shadow-inner">
                              {ticket.message}
                            </div>
                          </div>

                          {/* Admin Reply Bubble */}
                          {ticket.adminReply && (
                            <div className="flex flex-col gap-2 w-full md:w-4/5 mr-auto">
                              <div className="flex items-center gap-2 px-2">
                                <ShieldAlert className="w-3.5 h-3.5 text-brand-success" />
                                <span className="text-[10px] text-brand-success font-bold uppercase tracking-wider">Admin Support</span>
                                <span className="text-[9px] text-white/30 font-bold ml-2">
                                  {ticket.repliedAt ? new Date(ticket.repliedAt._seconds ? ticket.repliedAt._seconds * 1000 : ticket.repliedAt).toLocaleDateString() : ''}
                                </span>
                              </div>
                              <div className="p-4 rounded-[20px] rounded-tl-sm bg-black/50 border border-brand-success/30 text-white text-xs md:text-sm leading-relaxed shadow-[0_5px_20px_rgba(16,185,129,0.1)]">
                                {ticket.adminReply}
                              </div>
                            </div>
                          )}

                          {!ticket.adminReply && ticket.status === 'open' && (
                             <div className="flex flex-col items-center justify-center py-6 gap-3">
                               <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
                                  <Clock className="w-4 h-4 text-white/40" />
                               </div>
                               <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest text-center">Admin is reviewing your ticket...</span>
                             </div>
                          )}
                          
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default Support;
