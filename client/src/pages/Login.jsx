import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch(`http://localhost:3001/users?username=${username}`);
      const users = await res.json();

      if (users.length === 0 || users[0].password !== password) {
        setError('שם משתמש או סיסמה שגויים');
        return;
      }

      localStorage.setItem('loggedUser', JSON.stringify(users[0]));
      navigate('/home');

    } catch (err) {
      setError('שגיאה בהתחברות לשרת');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', textAlign: 'center' }}>
      <h1>Login</h1>
      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ padding: '8px', width: '100%' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: '8px', width: '100%' }}
          />
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ padding: '8px 20px' }}>כניסה</button>
      </form>
      <p>אין לך חשבון? <Link to="/register">הרשם כאן</Link></p>
    </div>
  );
}

export default Login;