import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

export default function Albums() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [albums, setAlbums] = useState([]);
  const [searchField, setSearchField] = useState('title');
  const [searchTerm, setSearchTerm] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getAlbumsByUser(userId)
      .then((data) => setAlbums(data))
      .catch(() => setError('Failed to load albums.'))
      .finally(() => setLoading(false));
  }, [userId]);

  // Hooks must all come before conditional returns
  const visible = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return albums;
    return albums.filter((a) =>
      searchField === 'id'
        ? String(a.id).includes(term)
        : a.title.toLowerCase().includes(term)
    );
  }, [albums, searchField, searchTerm]);

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim()) {
      setError('Album title is required.');
      return;
    }
    try {
      const numId = Number(userId);
      const saved = await api.createAlbum({
        userId: isNaN(numId) ? userId : numId,
        title: newTitle.trim(),
      });
      setAlbums([...albums, saved]);
      setNewTitle('');
      setError('');
    } catch {
      setError('Failed to create album.');
    }
  }

  async function handleDelete(id) {
    try {
    const photos = await api.getPhotosByAlbum(id);

    await Promise.all(
      photos.map((photo) => api.deletePhoto(photo.id))
    );

    await api.deleteAlbum(id);

    setAlbums(albums.filter((album) => album.id !== id));
    setError('');
  } catch {
    setError('Failed to delete album.');
  }
  }

  async function handleSaveEdit(album) {
    if (!editTitle.trim()) {
      setError('Album title cannot be empty.');
      return;
    }
    try {
      const updated = await api.updateAlbum(album.id, {
        ...album,
        title: editTitle.trim(),
      });
      setAlbums(albums.map((a) => (a.id === updated.id ? updated : a)));
      setEditingId(null);
      setError('');
    } catch {
      setError('Failed to update album.');
    }
  }

  return (
    <div className="app-shell">
      {/* Header */}
      <div className="topbar">
        <div className="actions">
          <button className="btn ghost" onClick={() => navigate('/home')}>
            ← Home
          </button>
          <h1 style={{ margin: 0 }}>{user.name}'s Albums</h1>
        </div>
        <span className="muted" style={{ fontSize: 14 }}>
          {albums.length} album{albums.length !== 1 ? 's' : ''}
        </span>
      </div>

      {error && <p className="error" style={{ margin: '12px 0' }}>{error}</p>}

      {/* Toolbar: search + create */}
      <div className="toolbar card" style={{ marginTop: 16 }}>
        <select
          value={searchField}
          onChange={(e) => setSearchField(e.target.value)}
        >
          <option value="title">Search by title</option>
          <option value="id">Search by ID</option>
        </select>
        <input
          placeholder="Search albums…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <form
          onSubmit={handleAdd}
          style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}
        >
          <input
            placeholder="New album title…"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={{ minWidth: 180 }}
          />
          <button className="btn primary" type="submit">
            Create
          </button>
        </form>
      </div>

      {/* Album grid */}
      {loading ? (
        <p className="empty">Loading albums…</p>
      ) : (
        <div className="album-grid">
          {visible.map((album) => (
            <div key={album.id} className="album-card">
              {editingId === album.id ? (
                <div className="form compact">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  <div className="actions">
                    <button
                      className="btn primary small"
                      onClick={() => handleSaveEdit(album)}
                    >
                      Save
                    </button>
                    <button
                      className="btn ghost small"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="id-badge">#{album.title}</span>
                  <h3 style={{ margin: '10px 0 8px', lineHeight: 1.35 }}>
                    {album.title}
                  </h3>
                  <div className="actions" style={{ marginTop: 12 }}>
                    <button
                      className="btn primary small"
                      onClick={() =>
                        navigate(
                          `/users/${user.id}/albums/${album.id}/photos`
                        )
                      }
                    >
                      Open Photos
                    </button>
                    <button
                      className="btn ghost small"
                      onClick={() => {
                        setEditingId(album.id);
                        setEditTitle(album.title);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn danger small"
                      onClick={() => handleDelete(album.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {visible.length === 0 && (
            <p className="empty" style={{ gridColumn: '1 / -1' }}>
              No albums found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
