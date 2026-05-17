import { useEffect, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

function avatarInitials(name) {
  if (!name) return '?';
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

export default function PostDetails() {
  const { userId, postId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentName, setCommentName] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([api.getPost(postId), api.getCommentsByPost(postId)])
      .then(([postData, commentsData]) => {
        setPost(postData);
        setComments(commentsData);
      })
      .catch(() => setError('Failed to load post.'))
      .finally(() => setLoading(false));
  }, [postId]);

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  const myInitials = avatarInitials(user.name);

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentName.trim() || !commentBody.trim()) {
      setError('Please fill in all comment fields.');
      return;
    }
    try {
      const numPostId = Number(postId);
      const saved = await api.createComment({
        postId: isNaN(numPostId) ? postId : numPostId,
        userId: user.id,
        name: commentName.trim(),
        email: user.email,
        body: commentBody.trim(),
      });
      setComments([...comments, saved]);
      setCommentName('');
      setCommentBody('');
      setError('');
    } catch {
      setError('Failed to add comment.');
    }
  }

  async function handleDeleteComment(comment) {
    if (comment.email !== user.email) return;
    try {
      await api.deleteComment(comment.id);
      setComments(comments.filter((c) => c.id !== comment.id));
    } catch {
      setError('Failed to delete comment.');
    }
  }

  async function handleSaveEdit(comment) {
    if (!editBody.trim()) {
      setError('Comment cannot be empty.');
      return;
    }
    try {
      const updated = await api.updateComment(comment.id, {
        ...comment,
        body: editBody.trim(),
      });
      setComments(comments.map((c) => (c.id === updated.id ? updated : c)));
      setEditingId(null);
      setEditBody('');
      setError('');
    } catch {
      setError('Failed to update comment.');
    }
  }

  return (
    <div className="app-shell narrow">
      {/* Header */}
      <div className="topbar">
        <div className="actions">
          <button
            className="btn ghost"
            onClick={() => navigate(`/users/${user.id}/posts`)}
          >
            ← Posts
          </button>
          <h1 style={{ margin: 0 }}>Post</h1>
        </div>
        <span className="muted" style={{ fontSize: 14 }}>
          {comments.length} comment{comments.length !== 1 ? 's' : ''}
        </span>
      </div>

      {error && <p className="error" style={{ margin: '12px 0' }}>{error}</p>}
      {loading && <p className="empty">Loading…</p>}

      {/* Post hero */}
      {post && (
        <div className="hero-card post-hero">
          <span className="id-badge">#{post.title}</span>
          <h2 style={{ margin: '10px 0 8px' }}>{post.title}</h2>
          <p style={{ lineHeight: 1.8, color: 'var(--muted)', margin: 0 }}>
            {post.body}
          </p>
        </div>
      )}

      {/* Comments section */}
      <section>
        <h2 style={{ margin: '24px 0 12px' }}>
          Comments ({comments.length})
        </h2>

        {/* Add comment composer */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div className="avatar-sm">{myInitials}</div>
            <form
              className="form compact"
              onSubmit={handleAddComment}
              style={{ flex: 1 }}
            >
              <input
                placeholder="Comment title"
                value={commentName}
                onChange={(e) => setCommentName(e.target.value)}
              />
              <textarea
                placeholder="Write a comment…"
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                style={{ minHeight: 72 }}
              />
              <div>
                <button className="btn primary small" type="submit">
                  Post comment
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Comment list */}
        <div className="list">
          {!loading && comments.length === 0 && (
            <p className="empty">No comments yet. Be the first!</p>
          )}
          {comments.map((comment) => {
            const isOwn = comment.email === user.email;
            const cInitials = avatarInitials(comment.name);
            return (
              <div
                key={comment.id}
                className={`comment-card${isOwn ? ' mine' : ''}`}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div className="avatar-sm" style={{ fontSize: 11 }}>
                    {cInitials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 4,
                      }}
                    >
                      <strong>{comment.name}</strong>
                      <span className="muted" style={{ fontSize: 12 }}>
                        {comment.email}
                      </span>
                    </div>

                    {editingId === comment.id ? (
                      <div className="form compact" style={{ marginTop: 8 }}>
                        <textarea
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          style={{ minHeight: 72 }}
                        />
                        <div className="actions">
                          <button
                            className="btn primary small"
                            onClick={() => handleSaveEdit(comment)}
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
                        <p style={{ margin: '6px 0', lineHeight: 1.6 }}>
                          {comment.body}
                        </p>
                        {isOwn && (
                          <div className="actions" style={{ marginTop: 6 }}>
                            <button
                              className="btn ghost small"
                              onClick={() => {
                                setEditingId(comment.id);
                                setEditBody(comment.body);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn danger small"
                              onClick={() => handleDeleteComment(comment)}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
