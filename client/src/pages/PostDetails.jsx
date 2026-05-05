import { useEffect, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';

function PostDetails() {
  const { userId, postId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentBody, setNewCommentBody] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        setError('');

        const postRes = await fetch(`http://localhost:3001/posts/${postId}`);
        const postData = await postRes.json();

        const commentsRes = await fetch(`http://localhost:3001/comments?postId=${postId}`);
        const commentsData = await commentsRes.json();

        setPost(postData);
        setComments(commentsData);
      } catch {
        setError('שגיאה בטעינת הפוסט או התגובות');
      }
    }

    fetchData();
  }, [postId]);

  if (!user) return <Navigate to="/login" />;

  if (String(user.id) !== String(userId)) {
    return <Navigate to="/home" />;
  }

  async function handleAddComment(e) {
    e.preventDefault();

    if (!newCommentName.trim() || !newCommentBody.trim()) {
      setError('יש למלא כותרת ותוכן לתגובה');
      return;
    }

    try {
      const newComment = {
        postId: isNaN(Number(postId)) ? postId : Number(postId),
        name: newCommentName.trim(),
        email: user.email,
        body: newCommentBody.trim()
      };

      const res = await fetch('http://localhost:3001/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComment)
      });

      const savedComment = await res.json();

      setComments([...comments, savedComment]);
      setNewCommentName('');
      setNewCommentBody('');
      setError('');
    } catch {
      setError('שגיאה בהוספת תגובה');
    }
  }

  async function handleDeleteComment(comment) {
    if (comment.email !== user.email) {
      setError('אפשר למחוק רק תגובה ששייכת למשתמש הפעיל');
      return;
    }

    try {
      await fetch(`http://localhost:3001/comments/${comment.id}`, {
        method: 'DELETE'
      });

      setComments(comments.filter((c) => c.id !== comment.id));
    } catch {
      setError('שגיאה במחיקת תגובה');
    }
  }

  function startEdit(comment) {
    if (comment.email !== user.email) {
      setError('אפשר לערוך רק תגובה ששייכת למשתמש הפעיל');
      return;
    }

    setEditingId(comment.id);
    setEditBody(comment.body);
  }

  async function handleSaveEdit(comment) {
    if (!editBody.trim()) {
      setError('תגובה לא יכולה להיות ריקה');
      return;
    }

    try {
      const updatedComment = { ...comment, body: editBody.trim() };

      const res = await fetch(`http://localhost:3001/comments/${comment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedComment)
      });

      const saved = await res.json();

      setComments(comments.map((c) => (c.id === saved.id ? saved : c)));
      setEditingId(null);
      setEditBody('');
    } catch {
      setError('שגיאה בעדכון תגובה');
    }
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate(`/users/${user.id}/posts`)}>
        ← Back to Posts
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {post && (
        <section style={{ border: '2px solid #333', padding: '15px', marginTop: '20px' }}>
          <h1>Post #{post.id}</h1>
          <h2>{post.title}</h2>
          <p>{post.body}</p>
        </section>
      )}

      <section style={{ marginTop: '30px' }}>
        <h2>Comments</h2>

        <form onSubmit={handleAddComment}>
          <input
            placeholder="Comment title"
            value={newCommentName}
            onChange={(e) => setNewCommentName(e.target.value)}
          />

          <br />

          <textarea
            placeholder="Comment body"
            value={newCommentBody}
            onChange={(e) => setNewCommentBody(e.target.value)}
          />

          <br />

          <button type="submit">Add Comment</button>
        </form>

        {comments.map((comment) => (
          <div
            key={comment.id}
            style={{
              border: '1px solid #ccc',
              padding: '12px',
              marginBottom: '10px',
              background: comment.email === user.email ? '#e8f5e9' : 'white'
            }}
          >
            <h4>{comment.name}</h4>
            <p><strong>Email:</strong> {comment.email}</p>

            {editingId === comment.id ? (
              <>
                <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} />
                <br />
                <button onClick={() => handleSaveEdit(comment)}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <p>{comment.body}</p>

                {comment.email === user.email && (
                  <>
                    <button onClick={() => startEdit(comment)}>Edit</button>
                    <button
                      onClick={() => handleDeleteComment(comment)}
                      style={{ marginLeft: '8px', background: 'red', color: 'white' }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        ))}

        {comments.length === 0 && <p>No comments found.</p>}
      </section>
    </div>
  );
}

export default PostDetails;