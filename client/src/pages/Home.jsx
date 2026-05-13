import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

function initials(name) {
  if (!name) return '?';
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

export default function Home() {
  const user = JSON.parse(localStorage.getItem('loggedUser'));
  const [showInfo, setShowInfo] = useState(false);
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" />;

  function handleLogout() {
    localStorage.removeItem('loggedUser');
    navigate('/login', {  replace: true });
  }

  const av = initials(user.name);

  return (
    <div className="app-shell">
      {/* Sticky top nav */}
      <div className="topbar">
        <h1>SocialHub</h1>
        <div className="nav-actions">
          <button className="btn ghost" onClick={() => setShowInfo(true)}>
            Info
          </button>
          <Link to={`/users/${user.id}/todos`}>
            <button className="btn ghost">Todos</button>
          </Link>
          <Link to={`/users/${user.id}/posts`}>
            <button className="btn ghost">Posts</button>
          </Link>
          <Link to={`/users/${user.id}/albums`}>
            <button className="btn ghost">Albums</button>
          </Link>
          <button className="btn danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Profile hero */}
      <div className="hero-card">
        <div className="avatar-lg">{av}</div>
        <p className="eyebrow" style={{ marginTop: 16 }}>Your dashboard</p>
        <h2>Hello, {user.name}!</h2>
        <p className="muted">@{user.username} · {user.email}</p>
      </div>

      {/* Feature cards */}
      <div className="dashboard-grid">
        <Link to={`/users/${user.id}/todos`}>
          <div className="feature-card">
            <span>✓</span>
            <h3>Todos</h3>
            <p className="muted">Track and manage your tasks</p>
          </div>
        </Link>
        <Link to={`/users/${user.id}/posts`}>
          <div className="feature-card">
            <span>✍</span>
            <h3>Posts</h3>
            <p className="muted">Share your thoughts with the world</p>
          </div>
        </Link>
        <Link to={`/users/${user.id}/albums`}>
          <div className="feature-card">
            <span>🖼</span>
            <h3>Albums</h3>
            <p className="muted">Browse and manage your photos</p>
          </div>
        </Link>
      </div>

      {/* Info modal */}
      {showInfo && (
        <div className="modal-backdrop" onClick={() => setShowInfo(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowInfo(false)}>
              ✕
            </button>
            <div className="avatar-lg" style={{ marginBottom: 12 }}>{av}</div>
            <h2 style={{ margin: '0 0 4px' }}>{user.name}</h2>
            <p className="muted" style={{ margin: '0 0 16px' }}>@{user.username}</p>
            <div className="info-list">
              <p><strong>Email:</strong> {user.email}</p>
              {user.phone && <p><strong>Phone:</strong> {user.phone}</p>}
              {user.website && <p><strong>Website:</strong> {user.website}</p>}
              {user.address?.city && <p><strong>City:</strong> {user.address.city}</p>}
              {user.company?.name && <p><strong>Company:</strong> {user.company.name}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
