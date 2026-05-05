import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';

function AlbumPhotos() {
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
  const [error, setError] = useState('');

  const visiblePhotos = useMemo(() => {
    return photos.slice(0, visibleCount);
  }, [photos, visibleCount]);

  useEffect(() => {
    async function fetchPhotos() {
      try {
        setError('');

        const res = await fetch(`http://localhost:3001/photos?albumId=${albumId}`);
        if (!res.ok) throw new Error();

        const data = await res.json();
        setPhotos(data);
      } catch {
        setError('שגיאה בטעינת התמונות');
      }
    }

    fetchPhotos();
  }, [albumId]);

  if (!user) return <Navigate to="/login" />;

  if (String(user.id) !== String(userId)) {
    return <Navigate to="/home" />;
  }

  async function handleAddPhoto(e) {
    e.preventDefault();

    if (!newTitle.trim() || !newUrl.trim()) {
      setError('יש למלא כותרת וקישור לתמונה');
      return;
    }

    try {
      const newPhoto = {
        albumId: isNaN(Number(albumId)) ? albumId : Number(albumId),
        title: newTitle.trim(),
        url: newUrl.trim(),
        thumbnailUrl: newUrl.trim()
      };

      const res = await fetch('http://localhost:3001/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPhoto)
      });

      if (!res.ok) throw new Error();

      const savedPhoto = await res.json();
      setPhotos([...photos, savedPhoto]);
      setNewTitle('');
      setNewUrl('');
      setError('');
    } catch {
      setError('שגיאה בהוספת תמונה');
    }
  }

  async function handleDeletePhoto(id) {
    try {
      const res = await fetch(`http://localhost:3001/photos/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error();

      setPhotos(photos.filter((photo) => photo.id !== id));
    } catch {
      setError('שגיאה במחיקת תמונה');
    }
  }

  function startEdit(photo) {
    setEditingId(photo.id);
    setEditTitle(photo.title);
    setEditUrl(photo.url);
  }

  async function handleSaveEdit(photo) {
    if (!editTitle.trim() || !editUrl.trim()) {
      setError('כותרת וקישור לא יכולים להיות ריקים');
      return;
    }

    try {
      const updatedPhoto = {
        ...photo,
        title: editTitle.trim(),
        url: editUrl.trim(),
        thumbnailUrl: editUrl.trim()
      };

      const res = await fetch(`http://localhost:3001/photos/${photo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPhoto)
      });

      if (!res.ok) throw new Error();

      const saved = await res.json();
      setPhotos(photos.map((p) => (p.id === saved.id ? saved : p)));
      setEditingId(null);
      setEditTitle('');
      setEditUrl('');
      setError('');
    } catch {
      setError('שגיאה בעדכון תמונה');
    }
  }

  return (
    <main style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <button onClick={() => navigate(`/users/${user.id}/albums`)}>
        ← Back to Albums
      </button>

      <h1>Album #{albumId} Photos</h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleAddPhoto} style={{ marginTop: '20px', marginBottom: '20px' }}>
        <h3>Add Photo</h3>

        <input
          placeholder="Photo title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />

        <input
          placeholder="Image URL"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          style={{ marginLeft: '8px', width: '350px' }}
        />

        <button type="submit" style={{ marginLeft: '8px' }}>Add Photo</button>
      </form>

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '15px'
      }}>
        {visiblePhotos.map((photo) => (
          <div key={photo.id} style={{ border: '1px solid #ccc', padding: '10px' }}>
            <img
              src={photo.thumbnailUrl || photo.url}
              alt={photo.title}
              style={{ width: '100%', height: '150px', objectFit: 'cover' }}
            />

            <p><strong>#{photo.id}</strong></p>

            {editingId === photo.id ? (
              <>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                <input value={editUrl} onChange={(e) => setEditUrl(e.target.value)} />
                <button onClick={() => handleSaveEdit(photo)}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <p>{photo.title}</p>
                <button onClick={() => startEdit(photo)}>Edit</button>
                <button
                  onClick={() => handleDeletePhoto(photo.id)}
                  style={{ marginLeft: '6px', background: 'red', color: 'white' }}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        ))}
      </section>

      {visibleCount < photos.length && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button onClick={() => setVisibleCount(visibleCount + 6)}>
            Load More
          </button>
        </div>
      )}

      {photos.length === 0 && <p>No photos found.</p>}
    </main>
  );
}

export default AlbumPhotos;