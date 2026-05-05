import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVerify, setPasswordVerify] = useState('');
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');

  const navigate = useNavigate();

  const handleStep1 = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== passwordVerify) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    const res = await fetch(`http://localhost:3001/users?username=${username}`);
    const users = await res.json();

    if (users.length > 0) {
      setError('שם המשתמש כבר קיים במערכת');
      return;
    }

    setStep(2);
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email) {
      setError('שם ואימייל הם שדות חובה');
      return;
    }

   const newUser = {
  username,
  password,
  name,
  email,
  phone,
  website
};

    const res = await fetch('http://localhost:3001/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });

    const savedUser = await res.json();
    localStorage.setItem('loggedUser', JSON.stringify(savedUser));
    navigate('/home');
  };

  if (step === 1) {
    return (
      <div style={{ maxWidth: '400px', margin: '100px auto', textAlign: 'center' }}>
        <h1>Register</h1>
        <form onSubmit={handleStep1}>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ padding: '8px', width: '100%' }}
              required
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '8px', width: '100%' }}
              required
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="password"
              placeholder="Verify Password"
              value={passwordVerify}
              onChange={(e) => setPasswordVerify(e.target.value)}
              style={{ padding: '8px', width: '100%' }}
              required
            />
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit" style={{ padding: '8px 20px' }}>המשך</button>
        </form>
        <p>כבר יש לך חשבון? <Link to="/login">התחבר כאן</Link></p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', textAlign: 'center' }}>
      <h1>השלמת פרטים</h1>
      <form onSubmit={handleStep2}>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="שם מלא *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: '8px', width: '100%' }}
            required
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="email"
            placeholder="אימייל *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: '8px', width: '100%' }}
            required
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="טלפון"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ padding: '8px', width: '100%' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="אתר אינטרנט"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            style={{ padding: '8px', width: '100%' }}
          />
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ padding: '8px 20px' }}>סיום הרשמה</button>
      </form>
    </div>
  );
}

export default Register;