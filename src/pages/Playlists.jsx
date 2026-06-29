import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import api from '../services/api';
import { Bookmark, Plus, Trash2, Edit2, Play, Loader2 } from 'lucide-react';
import { formatSize } from '../utils/formatters';

const Playlists = () => {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Creation form states
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Edit states
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const fetchPlaylists = async () => {
    setLoading(true);
    try {
      const res = await api.get('/playlist/list');
      if (res.data.status === 'success') {
        setPlaylists(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch playlists.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setFormLoading(true);
    try {
      const res = await api.post('/playlist/create', { name, description });
      if (res.data.status === 'success') {
        setPlaylists(prev => [res.data.data, ...prev]);
        setName('');
        setDescription('');
        setShowForm(false);
      }
    } catch (_) {}
    setFormLoading(false);
  };

  const handleUpdate = async (e, id) => {
    e.preventDefault();
    if (!editName.trim()) return;

    try {
      const res = await api.put('/playlist/update', {
        playlistId: id,
        name: editName,
        description: editDesc
      });
      if (res.data.status === 'success') {
        setPlaylists(prev => prev.map(p => p.id === id ? res.data.data : p));
        setEditId(null);
      }
    } catch (_) {}
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Stop navigation to detail
    try {
      await api.delete('/playlist/delete', { data: { playlistId: id } });
      setPlaylists(prev => prev.filter(p => p.id !== id));
    } catch (_) {}
  };

  const handleOpenDetail = (id) => {
    // Navigate to individual playlist page
    navigate(`/playlists?detail=${id}`);
  };

  // Check if detail parameter exists to show custom detail viewer inside same file
  const searchParams = new URLSearchParams(window.location.search);
  const detailId = searchParams.get('detail');

  if (detailId) {
    return <PlaylistDetail playlistId={detailId} onBack={() => navigate('/playlists')} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col gap-6 relative">
      <div className="absolute top-1/4 right-1/4 w-80 h-80 glow-overlay-purple filter blur-3xl opacity-10"></div>

      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-3xl font-black text-white">Playlists</h1>
          <p className="text-sm text-brand-muted">Organize and curate your parsed TeraBox video items</p>
        </div>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary py-2.5 px-4 text-sm"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>New Playlist</span>
        </button>
      </div>

      {/* Creation form */}
      {showForm && (
        <GlassCard className="border border-white/10" hover={false}>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-white uppercase tracking-wider">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Playlist name"
                className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-brand-primary text-sm text-white"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-white uppercase tracking-wider">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description (optional)"
                className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-brand-primary text-sm text-white"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={formLoading}
                className="btn-primary py-2.5 flex-1 text-sm"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary py-2.5 px-4 text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-12 text-brand-error font-semibold">{error}</div>
      )}

      {!loading && !error && (
        <>
          {playlists.length === 0 ? (
            <GlassCard className="text-center py-20 text-brand-muted" hover={false}>
              No playlists found. Create a new playlist above to begin cataloging.
            </GlassCard>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
              {playlists.map((pl) => (
                <GlassCard
                  key={pl.id}
                  onClick={() => handleOpenDetail(pl.id)}
                  className="flex flex-col gap-3 md:gap-4 border border-white/5 p-3 md:p-6 group relative cursor-pointer"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2 md:pb-3">
                    <div className="p-2 md:p-2.5 bg-brand-primary/10 border border-brand-primary/20 rounded-lg md:rounded-xl text-brand-primary">
                      <Bookmark className="w-4 h-4 md:w-5 md:h-5 fill-brand-primary" />
                    </div>
                    <div className="flex items-center gap-1 md:gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditId(pl.id);
                          setEditName(pl.name);
                          setEditDesc(pl.description);
                        }}
                        className="p-1.5 md:p-2 rounded-lg bg-white/5 hover:bg-white/10 text-brand-muted hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, pl.id)}
                        className="p-1.5 md:p-2 rounded-lg bg-brand-error/10 hover:bg-brand-error/25 text-brand-error transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      </button>
                    </div>
                  </div>

                  {editId === pl.id ? (
                    <form onSubmit={(e) => handleUpdate(e, pl.id)} onClick={e => e.stopPropagation()} className="flex flex-col gap-2 mt-1 md:mt-2">
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-xs text-white"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-xs text-white"
                      />
                      <div className="flex gap-2 mt-1 md:mt-2">
                        <button type="submit" className="btn-primary py-1 px-3 text-xs">Save</button>
                        <button type="button" onClick={() => setEditId(null)} className="btn-secondary py-1 px-3 text-xs">Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-1 md:gap-1.5">
                      <h3 className="text-sm md:text-lg font-bold text-white group-hover:text-brand-primary transition-colors leading-tight truncate">
                        {pl.name}
                      </h3>
                      <p className="text-xs text-brand-muted line-clamp-2 leading-relaxed h-8">
                        {pl.description || 'No description provided.'}
                      </p>
                      <span className="text-[9px] md:text-[10px] font-bold text-brand-primary uppercase tracking-wider mt-1 md:mt-2">
                        {pl.videoIds?.length || 0} Videos
                      </span>
                    </div>
                  )}
                </GlassCard>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Subcomponent for viewing individual Playlist detail listings
const PlaylistDetail = ({ playlistId, onBack }) => {
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/playlist/${playlistId}`);
        if (res.data.status === 'success') {
          setPlaylist(res.data.data);
        }
      } catch (_) {}
      setLoading(false);
    };
    fetchDetail();
  }, [playlistId]);

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-6">
      <button onClick={onBack} className="text-xs md:text-sm font-semibold text-brand-muted hover:text-white flex items-center gap-1">
        &larr; Back to Playlists
      </button>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
        </div>
      ) : playlist ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col border-b border-white/5 pb-4">
            <h1 className="text-2xl md:text-3xl font-black text-white">{playlist.name}</h1>
            <p className="text-sm text-brand-muted mt-1">{playlist.description || 'Playlist catalog.'}</p>
          </div>

          {playlist.videos?.length === 0 ? (
            <GlassCard className="text-center py-20 text-brand-muted" hover={false}>
              This playlist is currently empty.
            </GlassCard>
          ) : (
            <div className="flex flex-col gap-3">
              {playlist.videos?.map((vid) => (
                <GlassCard
                  key={vid.id}
                  onClick={() => navigate(`/home?id=${vid.id}&autoplay=true`)}
                  className="flex items-center justify-between border border-white/5 p-2.5 md:p-4"
                >
                  <div className="flex items-center gap-3 md:gap-4">
                    <img src={vid.thumbnail} alt={vid.title} className="w-14 h-10 md:w-16 md:h-12 object-cover rounded bg-black/20" />
                    <div className="flex flex-col">
                      <h3 className="text-xs md:text-sm font-bold text-white max-w-[130px] sm:max-w-[400px] truncate">{vid.title}</h3>
                      <span className="text-[10px] md:text-xs text-brand-muted mt-0.5">{formatSize(vid.size)}</span>
                    </div>
                  </div>
                  <div className="p-2 md:p-3 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-brand-primary">
                    <Play className="fill-brand-primary text-brand-primary w-3.5 h-3.5 md:w-4.5 md:h-4.5 translate-x-0.5" />
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-10 text-brand-error">Failed to load playlist.</div>
      )}
    </div>
  );
};

export default Playlists;
export { PlaylistDetail };
