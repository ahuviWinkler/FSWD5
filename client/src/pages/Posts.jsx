import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';

export default function Posts() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [posts, setPosts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [searchField, setSearchField] = useState('title');
  const [searchTerm, setSearchTerm] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const visiblePosts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return posts;

    return posts.filter((post) => {
      if (searchField === 'id') return String(post.id).includes(term);
      return post.title.toLowerCase().includes(term);
    });
  }, [posts, searchField, searchTerm]);

  const selectedPost = posts.find((post) => post.id === selectedId);

  useEffect(() => {
    async function fetchPosts() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch(`http://localhost:3001/posts?userId=${userId}`);
        if (!res.ok) throw new Error();

        const data = await res.json();
        setPosts(data);
      } catch {
        setError('שגיאה בטעינת הפוסטים');
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, [userId]);

  if (!user) return <Navigate to="/login" />;

  if (String(user.id) !== String(userId)) {
    return <Navigate to="/home" />;
  }

  async function handleAdd(e) {
    e.preventDefault();
    setActionError('');

    if (!newTitle.trim() || !newBody.trim()) {
      setActionError('יש למלא כותרת ותוכן');
      return;
    }

    try {
      const newPost = {
        userId: isNaN(Number(userId)) ? userId : Number(userId),
        title: newTitle.trim(),
        body: newBody.trim()
      };

      const res = await fetch('http://localhost:3001/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPost)
      });

      if (!res.ok) throw new Error();

      const createdPost = await res.json();
      setPosts([...posts, createdPost]);
      setNewTitle('');
      setNewBody('');
    } catch {
      setActionError('שגיאה בהוספת פוסט');
    }
  }

  async function handleDelete(id) {
    setActionError('');

    try {
      const res = await fetch(`http://localhost:3001/posts/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error();

      setPosts(posts.filter((post) => post.id !== id));
      if (selectedId === id) setSelectedId(null);
    } catch {
      setActionError('שגיאה במחיקת פוסט');
    }
  }

  function startEdit(post) {
    setEditingId(post.id);
    setEditTitle(post.title);
    setEditBody(post.body);
  }

  async function saveEdit() {
    setActionError('');

    if (!editTitle.trim() || !editBody.trim()) {
      setActionError('יש למלא כותרת ותוכן');
      return;
    }

    try {
      const postToUpdate = posts.find((post) => post.id === editingId);

      const updatedPost = {
        ...postToUpdate,
        title: editTitle.trim(),
        body: editBody.trim()
      };

      const res = await fetch(`http://localhost:3001/posts/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPost)
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setPosts(posts.map((post) => (post.id === editingId ? data : post)));
      setEditingId(null);
      setEditTitle('');
      setEditBody('');
    } catch {
      setActionError('שגיאה בעדכון פוסט');
    }
  }

  return (
    <main style={{ padding: '20px' }}>
      <h1>My Posts</h1>
      <button onClick={() => navigate('/home')}>Back Home</button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {actionError && <p style={{ color: 'red' }}>{actionError}</p>}

      <div style={{ marginTop: '20px' }}>
        <select value={searchField} onChange={(e) => setSearchField(e.target.value)}>
          <option value="id">Search by id</option>
          <option value="title">Search by title</option>
        </select>

        <input
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <form onSubmit={handleAdd} style={{ marginTop: '20px' }}>
        <h3>Add Post</h3>

        <input
          placeholder="New post title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />

        <br />

        <textarea
          placeholder="Post body"
          value={newBody}
          onChange={(e) => setNewBody(e.target.value)}
        />

        <br />

        <button type="submit">Add Post</button>
      </form>

      {loading ? (
        <p>Loading posts...</p>
      ) : (
        <ul>
          {visiblePosts.map((post) => (
            <li
              key={post.id}
              onClick={() => setSelectedId(post.id)}
              style={{
                border: '1px solid black',
                margin: '10px 0',
                padding: '10px',
                cursor: 'pointer',
                backgroundColor: selectedId === post.id ? '#e0e0e0' : 'white'
              }}
            >
              <strong>#{post.id}</strong>

              {editingId === post.id ? (
                <div onClick={(e) => e.stopPropagation()}>
                  <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  <br />
                  <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} />
                  <br />
                  <button type="button" onClick={saveEdit}>Save</button>
                  <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              ) : (
                <>
                  <span style={{ marginLeft: '10px' }}>{post.title}</span>

                  <button type="button" onClick={(e) => {
                    e.stopPropagation();
                    startEdit(post);
                  }} style={{ marginLeft: '10px' }}>
                    Edit
                  </button>

                  <button type="button" onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(post.id);
                  }} style={{ marginLeft: '10px' }}>
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}

          {visiblePosts.length === 0 && <p>No posts to show.</p>}
        </ul>
      )}

      {selectedPost && (
        <section style={{ border: '2px solid #333', padding: '15px', marginTop: '20px' }}>
          <h3>Selected Post</h3>
          <h4>{selectedPost.title}</h4>
          <p>{selectedPost.body}</p>

          <button onClick={() => navigate(`/users/${user.id}/posts/${selectedPost.id}`)}>
            View / Comments
          </button>
        </section>
      )}
    </main>
  );
}