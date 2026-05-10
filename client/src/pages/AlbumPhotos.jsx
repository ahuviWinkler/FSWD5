import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AlbumPhotos() {
  const { userId, albumId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [photos, setPhotos] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [preview, setPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getPhotosByAlbum(albumId)
      .then((data) => setPhotos(data))
      .catch(() => setError('Failed to load photos.'))
      .finally(() => setLoading(false));
  }, [albumId]);

  const visible = useMemo(
    () => photos.slice(0, visibleCount),
    [photos, visibleCount]
  );

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setNewUrl(dataUrl);
      setPreview(dataUrl);
    } catch {
      setError('Failed to read image file.');
    }
  }

  function clearFile() {
    setNewUrl('');
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      setError('Please provide a title and an image (upload or URL).');
      return;
    }
    try {
      const numAlbumId = Number(albumId);
      const saved = await api.createPhoto({
        albumId: isNaN(numAlbumId) ? albumId : numAlbumId,
        title: newTitle.trim(),
        url: newUrl.trim(),
        thumbnailUrl: newUrl.trim(),
      });
      setPhotos([...photos, saved]);
      setNewTitle('');
      setNewUrl('');
      setPreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';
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
          <h3 style={{ margin: '0 0 12px' }}>Add Photo</h3>

          <label>
            Title
            <input
              placeholder="Photo title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </label>

          {/* Upload section */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <p className="muted" style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 700 }}>
                Upload image
              </p>
              <label className="upload-label">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <span className="btn ghost" style={{ cursor: 'pointer', display: 'inline-flex' }}
                  onClick={() => fileInputRef.current?.click()}>
                  📁 Choose file
                </span>
              </label>

              <p className="muted" style={{ margin: '12px 0 6px', fontSize: 13, fontWeight: 700 }}>
                Or paste URL
              </p>
              <input
                type="text"
                placeholder="https://…"
                value={preview ? '' : newUrl}
                onChange={(e) => {
                  setNewUrl(e.target.value);
                  setPreview('');
                }}
                disabled={!!preview}
              />
              {preview && (
                <button
                  type="button"
                  className="btn ghost small"
                  style={{ marginTop: 6 }}
                  onClick={clearFile}
                >
                  ✕ Remove uploaded file
                </button>
              )}
            </div>

            {/* Preview */}
            {(preview || newUrl) && (
              <div style={{ flexShrink: 0 }}>
                <p className="muted" style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 700 }}>Preview</p>
                <img
                  src={preview || newUrl}
                  alt="preview"
                  style={{
                    width: 120,
                    height: 90,
                    objectFit: 'cover',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    display: 'block',
                  }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}
          </div>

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
