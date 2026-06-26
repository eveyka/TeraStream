import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import {
  Key, CheckCircle2, XCircle, ShieldCheck, ArrowLeft, Loader2,
  User, Clock, DollarSign, Activity, RefreshCw, Search, BarChart2
} from 'lucide-react';

const STATUS_COLORS = {
  inactive: { bg: 'bg-brand-muted/10', border: 'border-brand-muted/20', text: 'text-brand-muted', label: 'Inactive' },
  pending:  { bg: 'bg-brand-warning/10', border: 'border-brand-warning/20', text: 'text-brand-warning', label: 'Pending' },
  active:   { bg: 'bg-brand-success/10', border: 'border-brand-success/20', text: 'text-brand-success', label: 'Active' },
  suspended:{ bg: 'bg-brand-error/10',   border: 'border-brand-error/20',   text: 'text-brand-error',   label: 'Suspended' },
};

const defaultForm = {
  status: 'active',
  requestLimit: 5000,
  pricePaid: 29,
  expiresAt: (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  })(),
  allowDownload: true
};

const AdminDevelopers = () => {
  const toast = useToast();
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // uid of who is being saved
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [editForms, setEditForms] = useState({}); // uid -> form data
  const [expandedUid, setExpandedUid] = useState(null);

  const fetchDevelopers = async (silent = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/developers');
      if (res.data.status === 'success') {
        setDevelopers(res.data.data);
        // Initialize forms for each developer
        const forms = {};
        res.data.data.forEach(dev => {
          forms[dev.uid] = {
            status: dev.developerPlan?.status || 'pending',
            requestLimit: dev.developerPlan?.requestLimit || 5000,
            pricePaid: dev.developerPlan?.pricePaid || 29,
            expiresAt: dev.developerPlan?.expiresAt
              ? new Date(dev.developerPlan.expiresAt).toISOString().slice(0, 10)
              : defaultForm.expiresAt,
            allowDownload: dev.developerPlan?.allowDownload !== false,
          };
        });
        setEditForms(forms);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load developer applications.');
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevelopers();
  }, []);

  const handleFormChange = (uid, field, value) => {
    setEditForms(prev => ({
      ...prev,
      [uid]: { ...prev[uid], [field]: value }
    }));
  };

  const handleSave = async (uid) => {
    setSaving(uid);
    try {
      const form = editForms[uid];
      await api.put(`/admin/developers/${uid}`, {
        status: form.status,
        requestLimit: parseInt(form.requestLimit),
        pricePaid: parseFloat(form.pricePaid),
        expiresAt: new Date(form.expiresAt).toISOString(),
        allowDownload: form.allowDownload
      });
      await fetchDevelopers(true);
      setExpandedUid(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update developer subscription.');
    } finally {
      setSaving(null);
    }
  };

  const quickAction = async (uid, status) => {
    setSaving(uid);
    try {
      const dev = developers.find(d => d.uid === uid);
      const form = editForms[uid] || {};
      await api.put(`/admin/developers/${uid}`, {
        status,
        requestLimit: form.requestLimit || dev?.developerPlan?.requestLimit || 5000,
        pricePaid: form.pricePaid || dev?.developerPlan?.pricePaid || 0,
        expiresAt: form.expiresAt
          ? new Date(form.expiresAt).toISOString()
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        allowDownload: form.allowDownload !== undefined ? form.allowDownload : (dev?.developerPlan?.allowDownload !== false),
      });
      await fetchDevelopers(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    } finally {
      setSaving(null);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return 'N/A';
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const filtered = developers.filter(d =>
    (d.username || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: developers.length,
    pending: developers.filter(d => d.developerPlan?.status === 'pending').length,
    active: developers.filter(d => d.developerPlan?.status === 'active').length,
    suspended: developers.filter(d => d.developerPlan?.status === 'suspended').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Link
          to="/admin"
          className="flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-white transition-colors mb-2 w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Admin Dashboard
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white">Developer API Management</h1>
            <p className="text-sm text-brand-muted mt-0.5">Review and manage developer API key subscriptions</p>
          </div>
          <button
            onClick={fetchDevelopers}
            disabled={loading}
            className="w-full sm:w-auto p-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-brand-muted hover:text-white transition-all duration-200 flex items-center justify-center gap-2"
            title="Refresh"
          >
            <RefreshCw className={`w-4.5 h-4.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="sm:hidden text-xs font-bold">Refresh Applicants</span>
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Applicants', value: stats.total, icon: Key, color: 'text-brand-primary' },
          { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'text-brand-warning' },
          { label: 'Active Keys', value: stats.active, icon: CheckCircle2, color: 'text-brand-success' },
          { label: 'Suspended', value: stats.suspended, icon: XCircle, color: 'text-brand-error' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={stat.label} className="border border-white/5 flex items-center gap-3 py-4" hover={false}>
              <div className={`p-2 rounded-lg bg-white/5 ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-white">{stat.value}</span>
                <span className="text-[10px] font-semibold text-brand-muted uppercase tracking-wider">{stat.label}</span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted pointer-events-none" />
        <input
          type="text"
          placeholder="Search by username or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-brand-muted/50 focus:outline-none focus:border-brand-primary/50 transition-colors"
        />
      </div>

      {/* Error State */}
      {error && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-8 flex flex-col items-center gap-3 text-center" hover={false}>
          <p className="text-brand-error font-semibold text-sm">{error}</p>
          <button onClick={fetchDevelopers} className="btn-primary py-2 px-6 text-xs font-bold">Retry</button>
        </GlassCard>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
          <span className="text-sm text-brand-muted font-semibold">Loading developer applications...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filtered.length === 0 && (
        <GlassCard className="border border-white/5 py-16 flex flex-col items-center gap-4 text-center" hover={false}>
          <div className="p-5 bg-white/5 rounded-2xl">
            <Key className="w-10 h-10 text-brand-muted" />
          </div>
          <h3 className="text-lg font-bold text-white">No Developer Applications</h3>
          <p className="text-sm text-brand-muted max-w-xs">
            {search ? 'No results match your search.' : 'No users have applied for API access yet.'}
          </p>
        </GlassCard>
      )}

      {/* Developer Cards */}
      {!loading && !error && filtered.length > 0 && (
        <div className="flex flex-col gap-4">
          {filtered.map((dev) => {
            const plan = dev.developerPlan || {};
            const statusInfo = STATUS_COLORS[plan.status] || STATUS_COLORS.inactive;
            const form = editForms[dev.uid] || defaultForm;
            const isExpanded = expandedUid === dev.uid;
            const isSaving = saving === dev.uid;
            const keyUsed = plan.requestUsed || 0;
            const keyLimit = plan.requestLimit || 0;
            const usePct = keyLimit > 0 ? Math.min(100, Math.floor((keyUsed / keyLimit) * 100)) : 0;

            return (
              <GlassCard key={dev.uid} className="border border-white/5 flex flex-col gap-0 p-0 overflow-hidden" hover={false}>
                {/* Card Header */}
                <div
                  className="flex items-center gap-4 p-5 cursor-pointer hover:bg-white/2 transition-colors"
                  onClick={() => setExpandedUid(isExpanded ? null : dev.uid)}
                >
                  {/* Avatar */}
                  <img
                    src={dev.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${dev.username}`}
                    alt={dev.username}
                    className="w-11 h-11 rounded-full bg-brand-primary/20 border border-brand-primary/30 object-cover flex-shrink-0"
                  />

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white truncate">{dev.username}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${statusInfo.bg} ${statusInfo.border} ${statusInfo.text}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <span className="text-xs text-brand-muted">{dev.email}</span>
                  </div>

                  {/* Usage bar */}
                  <div className="hidden md:flex flex-col gap-1 min-w-[140px]">
                    <div className="flex justify-between text-[10px] text-brand-muted font-semibold">
                      <span>API Usage</span>
                      <span className="text-white">{keyUsed.toLocaleString()} / {keyLimit.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          usePct > 80 ? 'bg-brand-error' : usePct > 50 ? 'bg-brand-warning' : 'bg-gradient-to-r from-brand-primary to-brand-secondary'
                        }`}
                        style={{ width: `${usePct}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-brand-muted font-semibold text-right">{usePct}% used</span>
                  </div>

                  {/* Expiry */}
                  <div className="hidden lg:flex flex-col items-end text-xs gap-0.5">
                    <span className="text-brand-muted font-semibold">Expires</span>
                    <span className="text-white font-bold">{formatDate(plan.expiresAt)}</span>
                  </div>

                  {/* Quick Actions for pending */}
                  {plan.status === 'pending' && (
                    <div className="flex items-center gap-2 ml-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => quickAction(dev.uid, 'active')}
                        disabled={isSaving}
                        className="flex items-center gap-1.5 bg-brand-success/10 hover:bg-brand-success/20 border border-brand-success/20 text-brand-success px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                        title="Quick Approve"
                      >
                        {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span className="hidden sm:block">Approve</span>
                      </button>
                      <button
                        onClick={() => quickAction(dev.uid, 'suspended')}
                        disabled={isSaving}
                        className="flex items-center gap-1.5 bg-brand-error/10 hover:bg-brand-error/20 border border-brand-error/20 text-brand-error px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                        title="Reject / Suspend"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:block">Reject</span>
                      </button>
                    </div>
                  )}

                  {/* Expand indicator */}
                  <div className="ml-2 text-brand-muted text-xs font-bold select-none">
                    {isExpanded ? '▲' : '▼'}
                  </div>
                </div>

                {/* Expanded Edit Panel */}
                {isExpanded && (
                  <div className="border-t border-white/5 bg-black/20 p-6 flex flex-col gap-5">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <BarChart2 className="w-4 h-4 text-brand-primary" />
                      Manage Subscription for <span className="text-brand-primary">{dev.username}</span>
                    </h4>

                    {/* API Key Display (if active) */}
                    {plan.apiKey && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-white uppercase tracking-wider">Active API Key</label>
                        <div className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-mono text-xs text-brand-success break-all">
                          {plan.apiKey}
                        </div>
                      </div>
                    )}

                    {/* API Usage Statistics (Mobile only) */}
                    <div className="md:hidden flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-white uppercase tracking-wider">API Usage Progress</label>
                      <div className="p-3 bg-black/40 border border-white/10 rounded-xl">
                        <div className="flex justify-between text-[10px] text-brand-muted font-bold">
                          <span>Requests:</span>
                          <span className="text-white">{keyUsed.toLocaleString()} / {keyLimit.toLocaleString()}</span>
                        </div>
                        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mt-2">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              usePct > 80 ? 'bg-brand-error' : usePct > 50 ? 'bg-brand-warning' : 'bg-gradient-to-r from-brand-primary to-brand-secondary'
                            }`}
                            style={{ width: `${usePct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[9px] text-brand-muted font-bold mt-1.5">
                          <span>Usage Percentage:</span>
                          <span className="text-white">{usePct}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Status Select */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-brand-accent" />
                          Status
                        </label>
                        <select
                          value={form.status}
                          onChange={e => handleFormChange(dev.uid, 'status', e.target.value)}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors appearance-none"
                        >
                          <option value="inactive">Inactive</option>
                          <option value="pending">Pending</option>
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </div>

                      {/* Request Limit */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-brand-secondary" />
                          Request Limit
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form.requestLimit}
                          onChange={e => handleFormChange(dev.uid, 'requestLimit', e.target.value)}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors"
                          placeholder="e.g. 5000"
                        />
                      </div>

                      {/* Price Paid */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-brand-success" />
                          Price Paid ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={form.pricePaid}
                          onChange={e => handleFormChange(dev.uid, 'pricePaid', e.target.value)}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors"
                          placeholder="e.g. 29.00"
                        />
                      </div>

                      {/* Expiry Date */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-brand-warning" />
                          Expires At
                        </label>
                        <input
                          type="date"
                          value={form.expiresAt}
                          onChange={e => handleFormChange(dev.uid, 'expiresAt', e.target.value)}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-primary/50 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Access Permissions */}
                    <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/10 rounded-xl mt-1">
                      <div className="flex flex-col text-left gap-0.5">
                        <span className="text-xs font-bold text-white">Allow Download API Access (dlink)</span>
                        <span className="text-[10px] text-brand-muted">If disabled, the resolved parse API payload will exclude the direct download link, making it Play-Only.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFormChange(dev.uid, 'allowDownload', !form.allowDownload)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          form.allowDownload ? 'bg-brand-primary' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            form.allowDownload ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Requested date info */}
                    {plan.requestedAt && (
                      <p className="text-[10px] text-brand-muted font-semibold">
                        Applied on: {formatDate(plan.requestedAt)}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        onClick={() => handleSave(dev.uid)}
                        disabled={isSaving}
                        className="btn-primary py-2.5 px-8 text-xs font-black flex items-center gap-2"
                      >
                        {isSaving
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                          : <><CheckCircle2 className="w-4 h-4" /> Save Changes</>
                        }
                      </button>
                      <button
                        onClick={() => setExpandedUid(null)}
                        className="btn-secondary py-2.5 px-6 text-xs font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminDevelopers;
