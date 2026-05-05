import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';

function Home() {
  const user = JSON.parse(localStorage.getItem('loggedUser'));
  const [showInfo, setShowInfo] = useState(false);

  // אם אין משתמש → חזרה ל־login
  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleLogout = () => {
    localStorage.removeItem('loggedUser');
    window.location.href = '/login'; // רענון מלא
  };

  return (
    <div>
      <header
        style={{
          background: '#333',
          color: 'white',
          padding: '10px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <h2>שלום, {user.name}</h2>

        <nav style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setShowInfo(true)}>Info</button>

          <Link to={`/users/${user.id}/todos`}>
            <button>Todos</button>
          </Link>

          <Link to={`/users/${user.id}/posts`}>
            <button>Posts</button>
          </Link>

          <Link to={`/users/${user.id}/albums`}>
            <button>Albums</button>
          </Link>

          <button
            onClick={handleLogout}
            style={{ background: 'red', color: 'white' }}
          >
            Logout
          </button>
        </nav>
      </header>

      <main style={{ padding: '20px' }}>
        <h3>ברוך הבא למערכת!</h3>
        <p>בחר אחת מהאפשרויות בתפריט למעלה.</p>
      </main>

      {showInfo && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <div
            style={{
              background: 'white',
              padding: '30px',
              borderRadius: '10px',
              minWidth: '300px',
              position: 'relative'
            }}
          >
            <button
              onClick={() => setShowInfo(false)}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                border: 'none',
                background: 'none',
                fontSize: '18px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>

            <h2>פרטים אישיים</h2>
            <p><strong>שם:</strong> {user.name}</p>
            <p><strong>Username:</strong> {user.username}</p>
            <p><strong>אימייל:</strong> {user.email}</p>
            <p><strong>טלפון:</strong> {user.phone}</p>
            <p><strong>אתר:</strong> {user.website}</p>

            {user.address && (
              <p><strong>עיר:</strong> {user.address.city}</p>
            )}

            {user.company && (
              <p><strong>חברה:</strong> {user.company.name}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;