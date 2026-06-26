import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { ShieldAlert, Users, Search, Ban, Trash2, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

const AdminUsers = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/admin/users?query=${encodeURIComponent(search)}`);
      if (res.data.status === 'success') {
        setUsers(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch user accounts. Admin access required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleBan = async (uid, isBanned) => {
    const actionText = isBanned ? 'unban' : 'ban';
    if (window.confirm(`Are you sure you want to ${actionText} this user?`)) {
      try {
        const res = await api.put('/admin/users/ban', { uid, ban: !isBanned });
        if (res.data.status === 'success') {
          setUsers(prev => prev.map(u => u.uid === uid ? { ...u, status: !isBanned ? 'banned' : 'active' } : u));
        }
      } catch (_) {}
    }
  };

  const handleDelete = async (uid) => {
    if (window.confirm('WARNING: Are you sure you want to permanently delete this user account? This action cannot be undone.')) {
      try {
        const res = await api.delete('/admin/users/delete', { data: { uid } });
        if (res.data.status === 'success') {
          setUsers(prev => prev.filter(u => u.uid !== uid));
        }
      } catch (_) {}
    }
  };

  const handleRoleChange = async (uid, newRole) => {
    if (window.confirm(`Are you sure you want to update this user's role to ${newRole.toUpperCase()}?`)) {
      try {
        const res = await api.put('/admin/users/role', { uid, role: newRole });
        if (res.data.status === 'success') {
          setUsers(prev => prev.map(u => {
            if (u.uid === uid) {
              const updated = { ...u, role: newRole };
              if (newRole === 'premium') {
                const expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + 30);
                updated.premiumPlan = {
                  planName: 'Admin Granted Premium',
                  status: 'active',
                  pricePaid: 0,
                  expiresAt: expiresAt
                };
              } else if (newRole === 'user') {
                updated.premiumPlan = null;
              }
              return updated;
            }
            return u;
          }));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to update user role.');
      }
    }
  };

  const formatJoinedDate = (joined) => {
    if (!joined) return 'N/A';
    const date = joined._seconds ? new Date(joined._seconds * 1000) : new Date(joined);
    return date.toLocaleDateString();
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 glow-overlay-pink filter blur-3xl opacity-10"></div>

      {/* Back button */}
      <button 
        onClick={() => navigate('/admin')} 
        className="flex items-center gap-2 text-sm font-semibold text-brand-muted hover:text-white transition-colors duration-200 w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Admin Panel</span>
      </button>

      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-black text-white">User Registry</h1>
        <p className="text-sm text-brand-muted">Search, monitor, ban, or remove registered accounts</p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-5 h-5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by username or email..."
          className="w-full pl-12 pr-4 py-3.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
        />
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
        </div>
      )}

      {error && !loading && (
        <GlassCard className="border-brand-error/20 bg-brand-error/5 py-12 flex flex-col items-center gap-4" hover={false}>
          <ShieldAlert className="w-12 h-12 text-brand-error" />
          <h2 className="text-lg font-bold text-white">Admin Privileges Required</h2>
          <p className="text-sm text-brand-muted">{error}</p>
        </GlassCard>
      )}

      {!loading && !error && (
        <div className="flex flex-col gap-4">
          {users.length === 0 ? (
            <GlassCard className="text-center py-20 text-brand-muted" hover={false}>
              No user accounts found matching query parameters.
            </GlassCard>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto rounded-2xl glass-panel border border-white/5 scrollbar-none">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] font-bold text-brand-muted uppercase tracking-wider bg-white/2">
                      <th className="py-4 px-6">User Profile</th>
                      <th className="py-4 px-6">Email Address</th>
                      <th className="py-4 px-6">Role</th>
                      <th className="py-4 px-6">Joined Date</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((u) => {
                      const isBanned = u.status === 'banned';
                      const isSysAdmin = u.role === 'admin';
                      return (
                        <tr key={u.uid} className="hover:bg-white/1 transition-colors">
                          <td className="py-4 px-6 flex items-center gap-3">
                            <img 
                              src={u.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`} 
                              alt="Avatar" 
                              className="w-8 h-8 rounded-full bg-white/5 border border-white/10" 
                            />
                            <span className="font-semibold text-white">{u.username}</span>
                          </td>
                          <td className="py-4 px-6 text-brand-muted">{u.email}</td>
                          <td className="py-4 px-6">
                            {isSysAdmin || u.uid === currentUser?.uid ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
                                {u.role}
                              </span>
                            ) : (
                              <select
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.uid, e.target.value)}
                                className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white focus:outline-none focus:border-brand-primary cursor-pointer uppercase"
                              >
                                <option value="user">User</option>
                                <option value="premium">Premium</option>
                                <option value="admin">Admin</option>
                              </select>
                            )}
                          </td>
                          <td className="py-4 px-6 text-brand-muted">{formatJoinedDate(u.joinedAt)}</td>
                          <td className="py-4 px-6">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isBanned 
                                ? 'bg-brand-error/15 border border-brand-error/25 text-brand-error' 
                                : 'bg-brand-success/15 border border-brand-success/25 text-brand-success'
                            }`}>
                              {u.status || 'active'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Ban button */}
                              {!isSysAdmin && (
                                <button
                                  onClick={() => handleBan(u.uid, isBanned)}
                                  className={`p-2 rounded-lg border transition-colors ${
                                    isBanned 
                                      ? 'bg-brand-success/10 border-brand-success/20 text-brand-success hover:bg-brand-success/20' 
                                      : 'bg-brand-warning/10 border-brand-warning/20 text-brand-warning hover:bg-brand-warning/20'
                                  }`}
                                  title={isBanned ? "Activate account" : "Ban account"}
                                >
                                  <Ban className="w-4 h-4" />
                                </button>
                              )}

                              {/* Delete button */}
                              {!isSysAdmin && (
                                <button
                                  onClick={() => handleDelete(u.uid)}
                                  className="p-2 rounded-lg bg-brand-error/10 border border-brand-error/20 text-brand-error hover:bg-brand-error/25 transition-colors"
                                  title="Delete account"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden flex flex-col gap-4">
                {users.map((u) => {
                  const isBanned = u.status === 'banned';
                  const isSysAdmin = u.role === 'admin';
                  return (
                    <GlassCard key={u.uid} className="flex flex-col gap-4 p-4 border border-white/5 text-left" hover={false}>
                      <div className="flex items-center gap-3">
                        <img 
                          src={u.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`} 
                          alt="Avatar" 
                          className="w-10 h-10 rounded-full bg-white/5 border border-white/10" 
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-extrabold text-white text-sm truncate">{u.username}</span>
                          <span className="text-xs text-brand-muted truncate">{u.email}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs border-t border-white/5 pt-3">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-brand-muted uppercase font-black tracking-wider">Role</span>
                          <div className="mt-1.5">
                            {isSysAdmin || u.uid === currentUser?.uid ? (
                              <span className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
                                {u.role}
                              </span>
                            ) : (
                              <select
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.uid, e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs font-black text-white focus:outline-none focus:border-brand-primary cursor-pointer uppercase"
                              >
                                <option value="user">User</option>
                                <option value="premium">Premium</option>
                                <option value="admin">Admin</option>
                              </select>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col">
                          <span className="text-[10px] text-brand-muted uppercase font-black tracking-wider">Status</span>
                          <div className="mt-1.5">
                            <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase inline-block ${
                              isBanned 
                                ? 'bg-brand-error/15 border border-brand-error/25 text-brand-error' 
                                : 'bg-brand-success/15 border border-brand-success/25 text-brand-success'
                            }`}>
                              {u.status || 'active'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-white/5 pt-3.5 gap-3 text-xs text-brand-muted">
                        <span>Joined: {formatJoinedDate(u.joinedAt)}</span>
                        
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          {/* Ban button */}
                          {!isSysAdmin && (
                            <button
                              onClick={() => handleBan(u.uid, isBanned)}
                              className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                isBanned 
                                  ? 'bg-brand-success/10 border-brand-success/20 text-brand-success hover:bg-brand-success/20' 
                                  : 'bg-brand-warning/10 border-brand-warning/20 text-brand-warning hover:bg-brand-warning/20'
                              }`}
                              title={isBanned ? "Activate account" : "Ban account"}
                            >
                              <Ban className="w-4 h-4" />
                              <span>{isBanned ? 'Activate' : 'Ban'}</span>
                            </button>
                          )}

                          {/* Delete button */}
                          {!isSysAdmin && (
                            <button
                              onClick={() => handleDelete(u.uid)}
                              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error hover:bg-brand-error/25 text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              title="Delete account"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
