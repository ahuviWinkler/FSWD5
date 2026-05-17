import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

export default function Posts() {
  const { userId } = useParams();
  const navigate = useNavigate();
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

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getPostsByUser(userId)
      .then((data) => setPosts([...data].sort((a, b) => b.id - a.id)))
      .catch(() => setError('Failed to load posts.'))
      .finally(() => setLoading(false));
  }, [userId]);

  // All hooks must be declared before any conditional returns
  const selectedPost = posts.find((p) => p.id === selectedId) || null;

  const visible = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter((p) =>
      searchField === 'id'
        ? String(p.id).includes(term)
        : p.title.toLowerCase().includes(term)
    );
  }, [posts, searchField, searchTerm]);

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) {
      setError('Title and body are required.');
      return;
    }
    try {
      const numId = Number(userId);
      const created = await api.createPost({
        userId: isNaN(numId) ? userId : numId,
        title: newTitle.trim(),
        body: newBody.trim(),
      });
      setPosts([created, ...posts]);
      setNewTitle('');
      setNewBody('');
      setError('');
    } catch {
      setError('Failed to add post.');
    }
  }

  async function handleDelete(id) {
     setError('');

  try {
    const comments = await api.getCommentsByPost(id);

    await Promise.all(
      comments.map((comment) => api.deleteComment(comment.id))
    );

    await api.deletePost(id);

    setPosts(posts.filter((post) => post.id !== id));

    if (selectedId === id) {
      setSelectedId(null);
    }
  } catch {
    setError('Failed to delete post.');
  }
  }

  function startEdit(post) {
    setEditingId(post.id);
    setEditTitle(post.title);
    setEditBody(post.body);
  }

  async function saveEdit() {
    if (!editTitle.trim() || !editBody.trim()) {
      setError('Title and body are required.');
      return;
    }
    try {
      const post = posts.find((p) => p.id === editingId);
      const updated = await api.updatePost(editingId, {
        ...post,
        title: editTitle.trim(),
        body: editBody.trim(),
      });
      setPosts(posts.map((p) => (p.id === updated.id ? updated : p)));
      setEditingId(null);
      setError('');
    } catch {
      setError('Failed to update post.');
    }
  }

  function toggleSelect(id) {
    setSelectedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="app-shell">
      {/* Top nav */}
      <div className="topbar">
        <div className="actions">
          <button className="btn ghost" onClick={() => navigate('/home')}>
            ← Home
          </button>
          <h1 style={{ margin: 0 }}>My Posts</h1>
        </div>
        <div className="actions">
          <select
            value={searchField}
            onChange={(e) => setSearchField(e.target.value)}
          >
            <option value="title">Search by title</option>
            <option value="id">Search by ID</option>
          </select>
          <input
            type="text"
            placeholder="Search…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ minWidth: 180 }}
          />
        </div>
      </div>

      {error && <p className="error" style={{ margin: '12px 0' }}>{error}</p>}

      {/* New post composer */}
      <div className="card" style={{ margin: '16px 0' }}>
        <form className="form compact" onSubmit={handleAdd}>
          <h3 style={{ margin: '0 0 10px' }}>New Post</h3>
          <input
            placeholder="Post title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <textarea
            placeholder="What's on your mind?"
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
          />
          <div>
            <button className="btn primary" type="submit">
              Publish
            </button>
          </div>
        </form>
      </div>

      {/* Two-column layout: feed + detail panel */}
      <div className="two-columns">
        {/* Left: post feed */}
        <div className="list">
          {loading && <p className="empty">Loading posts…</p>}
          {!loading && visible.length === 0 && (
            <p className="empty">No posts found.</p>
          )}
          {visible.map((post) => (
            <div
              key={post.id}
              className={`item-card${selectedId === post.id ? ' selected' : ''}`}
              onClick={() => toggleSelect(post.id)}
            >
              {editingId === post.id ? (
                /* Inline edit form */
                <div
                  className="form compact"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  <textarea
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                  <div className="actions">
                    <button className="btn primary small" onClick={saveEdit}>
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
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="id-badge">#{post.title}</span>
                    <h3 style={{ margin: '8px 0 4px' }}>{post.title}</h3>
                    <p
                      className="muted"
                      style={{
                        margin: 0,
                        fontSize: 13,
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {post.body}
                    </p>
                  </div>
                  <div
                    className="actions"
                    style={{ flexShrink: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="btn ghost small"
                      onClick={() => startEdit(post)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn danger small"
                      onClick={() => handleDelete(post.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right: selected post detail panel */}
        <div className="sticky-card">
          {selectedPost ? (
            <div className="card post-hero">
              <span className="id-badge">#{selectedPost.id}</span>
              <h2 style={{ margin: '10px 0 8px' }}>{selectedPost.title}</h2>
              <p style={{ lineHeight: 1.75, color: 'var(--muted)' }}>
                {selectedPost.body}
              </p>
              <button
                className="btn primary"
                style={{ marginTop: 16 }}
                onClick={() =>
                  navigate(`/users/${user.id}/posts/${selectedPost.id}`)
                }
              >
                View Comments
              </button>
            </div>
          ) : (
            <div className="card">
              <p className="empty" style={{ padding: '40px 20px' }}>
                Click a post to preview it here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
