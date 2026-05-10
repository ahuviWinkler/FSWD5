import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

export default function AlbumPhotos() {
  const { userId, albumId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [photos, setPhotos] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getPhotosByAlbum(albumId)
      .then((data) => setPhotos(data))
      .catch(() => setError('Failed to load photos.'))
      .finally(() => setLoading(false));
  }, [albumId]);

  // Hooks must all come before conditional returns
  const visible = useMemo(
    () => photos.slice(0, visibleCount),
    [photos, visibleCount]
  );

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      setError('Title and URL are required.');
      return;
    }
    try {
      const saved = await api.createPhoto({
        albumId: Number(albumId),
        title: newTitle.trim(),
        url: newUrl.trim(),
        thumbnailUrl: newUrl.trim(),
      });
      setPhotos([...photos, saved]);
      setNewTitle('');
      setNewUrl('');
      setError('');
    } catch {
      setError('Failed to add photo.');
    }
  }

  async function handleDelete(id) {
    try {
      await api.deletePhoto(id);
      setPhotos(photos.filter((p) => p.id !== id));
    } catch {
      setError('Failed to delete photo.');
    }
  }

  async function handleSaveEdit(photo) {
    if (!editTitle.trim() || !editUrl.trim()) {
      setError('Title and URL cannot be empty.');
      return;
    }
    try {
      const updated = await api.updatePhoto(photo.id, {
        ...photo,
        title: editTitle.trim(),
        url: editUrl.trim(),
        thumbnailUrl: editUrl.trim(),
      });
      setPhotos(photos.map((p) => (p.id === updated.id ? updated : p)));
      setEditingId(null);
      setError('');
    } catch {
      setError('Failed to update photo.');
    }
  }

  return (
    <div className="app-shell">
      {/* Header */}
      <div className="topbar">
        <div className="actions">
          <button
            className="btn ghost"
            onClick={() => navigate(`/users/${user.id}/albums`)}
          >
            ← Albums
          </button>
          <h1 style={{ margin: 0 }}>Album #{albumId}</h1>
        </div>
        <span className="muted" style={{ fontSize: 14 }}>
          {photos.length} photo{photos.length !== 1 ? 's' : ''}
        </span>
      </div>

      {error && <p className="error" style={{ margin: '12px 0' }}>{error}</p>}

      {/* Add photo form */}
      <div className="card" style={{ margin: '16px 0' }}>
        <form className="form compact" onSubmit={handleAdd}>
          <h3 style={{ margin: '0 0 10px' }}>Add Photo</h3>
          <input
            placeholder="Photo title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <input
            placeholder="Image URL (https://…)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
          <div>
            <button className="btn primary" type="submit">
              Add Photo
            </button>
          </div>
        </form>
      </div>

      {/* Photo grid */}
      {loading ? (
        <p className="empty">Loading photos…</p>
      ) : (
        <>
          <div className="photo-grid">
            {visible.map((photo) => (
              <div key={photo.id} className="photo-card">
                <img
                  src={photo.thumbnailUrl || photo.url}
                  alt={photo.title}
                  onError={(e) => {
                    e.target.src =
                      'https://placehold.co/230x172/e2e8f0/94a3b8?text=Photo';
                  }}
                />
                {editingId === photo.id ? (
                  <div className="form compact">
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Title"
                    />
                    <input
                      value={editUrl}
                      onChange={(e) => setEditUrl(e.target.value)}
                      placeholder="Image URL"
                    />
                    <div className="actions">
                      <button
                        className="btn primary small"
                        onClick={() => handleSaveEdit(photo)}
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
                    <h3>{photo.title}</h3>
                    <div className="actions" style={{ marginTop: 8 }}>
                      <button
                        className="btn ghost small"
                        onClick={() => {
                          setEditingId(photo.id);
                          setEditTitle(photo.title);
                          setEditUrl(photo.url);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn danger small"
                        onClick={() => handleDelete(photo.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {visible.length === 0 && (
            <p className="empty">No photos yet. Add one above!</p>
          )}

          {visibleCount < photos.length && (
            <div className="center">
              <button
                className="btn ghost"
                onClick={() => setVisibleCount((c) => c + 6)}
              >
                Load more ({photos.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
