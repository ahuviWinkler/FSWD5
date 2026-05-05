import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';

function Albums() {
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

  const visibleAlbums = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return albums;

    return albums.filter((album) => {
      if (searchField === 'id') return String(album.id).includes(term);
      return album.title.toLowerCase().includes(term);
    });
  }, [albums, searchField, searchTerm]);

  useEffect(() => {
    async function fetchAlbums() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch(`http://localhost:3001/albums?userId=${userId}`);
        if (!res.ok) throw new Error();

        const data = await res.json();
        setAlbums(data);
      } catch {
        setError('שגיאה בטעינת האלבומים');
      } finally {
        setLoading(false);
      }
    }

    fetchAlbums();
  }, [userId]);

  if (!user) return <Navigate to="/login" />;

  if (String(user.id) !== String(userId)) {
    return <Navigate to="/home" />;
  }

  async function handleAddAlbum(e) {
    e.preventDefault();

    if (!newTitle.trim()) {
      setError('יש להזין שם אלבום');
      return;
    }

    try {
      const newAlbum = {
        userId: isNaN(Number(userId)) ? userId : Number(userId),
        title: newTitle.trim()
      };

      const res = await fetch('http://localhost:3001/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAlbum)
      });

      if (!res.ok) throw new Error();

      const savedAlbum = await res.json();
      setAlbums([...albums, savedAlbum]);
      setNewTitle('');
      setError('');
    } catch {
      setError('שגיאה בהוספת אלבום');
    }
  }

  async function handleDeleteAlbum(id) {
    try {
      const res = await fetch(`http://localhost:3001/albums/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error();

      setAlbums(albums.filter((album) => album.id !== id));
    } catch {
      setError('שגיאה במחיקת אלבום');
    }
  }

  function startEdit(album) {
    setEditingId(album.id);
    setEditTitle(album.title);
  }

  async function handleSaveEdit(album) {
    if (!editTitle.trim()) {
      setError('שם אלבום לא יכול להיות ריק');
      return;
    }

    try {
      const updatedAlbum = { ...album, title: editTitle.trim() };

      const res = await fetch(`http://localhost:3001/albums/${album.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedAlbum)
      });

      if (!res.ok) throw new Error();

      const saved = await res.json();
      setAlbums(albums.map((a) => (a.id === saved.id ? saved : a)));
      setEditingId(null);
      setEditTitle('');
      setError('');
    } catch {
      setError('שגיאה בעדכון אלבום');
    }
  }

  return (
    <main style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate('/home')}>← Back Home</button>
      <h1>{user.name}'s Albums</h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section style={{ marginTop: '20px' }}>
        <select value={searchField} onChange={(e) => setSearchField(e.target.value)}>
          <option value="id">Search by ID</option>
          <option value="title">Search by Title</option>
        </select>

        <input
          placeholder="Search album..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ marginLeft: '8px' }}
        />
      </section>

      <form onSubmit={handleAddAlbum} style={{ marginTop: '20px' }}>
        <h3>Add Album</h3>

        <input
          placeholder="New album title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />

        <button type="submit" style={{ marginLeft: '8px' }}>Add Album</button>
      </form>

      {loading ? (
        <p>Loading albums...</p>
      ) : (
        <section style={{ marginTop: '20px' }}>
          {visibleAlbums.map((album) => (
            <div key={album.id} style={{ border: '1px solid #ccc', padding: '12px', marginBottom: '10px' }}>
              <strong>#{album.id}</strong>

              {editingId === album.id ? (
                <div>
                  <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  <button onClick={() => handleSaveEdit(album)}>Save</button>
                  <button onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              ) : (
                <>
                  <span style={{ marginLeft: '10px' }}>{album.title}</span>

                  <button
                    onClick={() => navigate(`/users/${user.id}/albums/${album.id}/photos`)}
                    style={{ marginLeft: '10px' }}
                  >
                    Open Photos
                  </button>

                  <button onClick={() => startEdit(album)} style={{ marginLeft: '10px' }}>
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteAlbum(album.id)}
                    style={{ marginLeft: '10px', background: 'red', color: 'white' }}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))}

          {visibleAlbums.length === 0 && <p>No albums found.</p>}
        </section>
      )}
    </main>
  );
}

export default Albums;