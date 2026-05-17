import { useEffect, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

const PAGE_SIZE = 6;

export default function AlbumPhotos() {
  const { userId, albumId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [photos, setPhotos] = useState([]);
  const [start, setStart] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [album, setAlbum] = useState(null);

  useEffect(() => {
    async function loadFirstPage() {
      setLoading(true);
      setError('');

      try {
        const data = await api.getPhotosByAlbumPage(albumId, 1, PAGE_SIZE);
        setPhotos(data);
        setStart(2);
        setHasMore(data.length === PAGE_SIZE);
      } catch (err) {
        console.error(err);
        setError('Failed to load photos.');
      } finally {
        setLoading(false);
      }
    }

    loadFirstPage();
  }, [albumId]);

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  async function loadMorePhotos() {
    setLoading(true);
    setError('');

    try {
      const [albumData, photosData] = await Promise.all([
      api.getAlbum(albumId),
      api.getPhotosByAlbumPage(albumId, 1, PAGE_SIZE),
    ]);

    setAlbum(albumData);
    setPhotos(photosData);
    setStart(2);
    setHasMore(photosData.length === PAGE_SIZE);
    } catch (err) {
      console.error(err);
      setError('Failed to load more photos.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');

    if (!newTitle.trim() || !newUrl.trim()) {
      setError('Please provide a title and image URL.');
      return;
    }

    try {
      const saved = await api.createPhoto({
        albumId: albumId,
        title: newTitle.trim(),
        url: newUrl.trim(),
        thumbnailUrl: newUrl.trim(),
      });

      setPhotos((prev) => [...prev, saved]);
      setNewTitle('');
      setNewUrl('');
    } catch (err) {
      console.error(err);
      setError('Failed to add photo.');
    }
  }

  async function handleDelete(id) {
    setError('');

    try {
      await api.deletePhoto(id);
      setPhotos((prev) => prev.filter((photo) => photo.id !== id));
    } catch (err) {
      console.error(err);
      setError('Failed to delete photo.');
    }
  }

  function startEdit(photo) {
    setEditingId(photo.id);
    setEditTitle(photo.title);
    setEditUrl(photo.url);
  }

  async function handleSaveEdit(photo) {
    setError('');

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

      setPhotos((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );

      setEditingId(null);
      setEditTitle('');
      setEditUrl('');
    } catch (err) {
      console.error(err);
      setError('Failed to update photo.');
    }
  }

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="actions">
          <button
            className="btn ghost"
            onClick={() => navigate(`/users/${user.id}/albums`)}
          >
            ← Albums
          </button>

          <h1 style={{ margin: 0 }}>{album?.title || 'Album'}</h1>
        </div>

        <span className="muted" style={{ fontSize: 14 }}>
          {photos.length} loaded photo{photos.length !== 1 ? 's' : ''}
        </span>
      </div>

      {error && (
        <p className="error" style={{ margin: '12px 0' }}>
          {error}
        </p>
      )}

      <div className="card" style={{ margin: '16px 0' }}>
        <form className="form compact" onSubmit={handleAdd}>
          <h3 style={{ margin: '0 0 12px' }}>Add Photo</h3>

          <label>
            Title
            <input
              placeholder="Photo title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </label>

          <label>
            Image URL
            <input
              type="text"
              placeholder="https://picsum.photos/300/200"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
            />
          </label>

          {newUrl && (
            <div style={{ marginTop: 8 }}>
              <p
                className="muted"
                style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 700 }}
              >
                Preview
              </p>

              <img
                src={newUrl}
                alt="preview"
                style={{
                  width: 140,
                  height: 95,
                  objectFit: 'cover',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  display: 'block',
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          <div>
            <button className="btn primary" type="submit">
              Add Photo
            </button>
          </div>
        </form>
      </div>

      {loading && photos.length === 0 ? (
        <p className="empty">Loading photos…</p>
      ) : (
        <>
          <div className="photo-grid">
            {photos.map((photo) => (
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
                        type="button"
                        className="btn primary small"
                        onClick={() => handleSaveEdit(photo)}
                      >
                        Save
                      </button>

                      <button
                        type="button"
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
                        type="button"
                        className="btn ghost small"
                        onClick={() => startEdit(photo)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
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

          {photos.length === 0 && (
            <p className="empty">No photos yet. Add one above!</p>
          )}

          {hasMore && (
            <div className="center">
              <button
                className="btn ghost"
                onClick={loadMorePhotos}
                disabled={loading}
              >
                {loading ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}