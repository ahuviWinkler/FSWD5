import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getUsersByUsername, createUser } from '../services/api';

export default function Register() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleStep1(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const users = await getUsersByUsername(username);
      if (users.length > 0) {
        setError('Username already taken. Please choose another.');
        return;
      }
      setStep(2);
    } catch {
      setError('Could not connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleStep2(e) {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }
    setLoading(true);
    try {
      const newUser = {
        username,
        password,
        name: name.trim(),
        email: email.trim(),
        phone,
        website,
      };
      const saved = await createUser(newUser);
      localStorage.setItem('loggedUser', JSON.stringify(saved));
      navigate('/home');
    } catch {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (step === 1) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="eyebrow">Step 1 of 2</p>
          <h1>Create account</h1>
          <form className="form" onSubmit={handleStep1}>
            <label>
              Username
              <input
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                placeholder="Choose a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <label>
              Confirm password
              <input
                type="password"
                placeholder="Repeat your password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </label>
            {error && <p className="error">{error}</p>}
            <button className="btn primary full" type="submit" disabled={loading}>
              {loading ? 'Checking…' : 'Continue →'}
            </button>
          </form>
          <p className="auth-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Step 2 of 2</p>
        <h1>Your profile</h1>
        <form className="form" onSubmit={handleStep2}>
          <label>
            Full name *
            <input
              type="text"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label>
            Email *
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Phone
            <input
              type="text"
              placeholder="Phone number (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label>
            Website
            <input
              type="text"
              placeholder="Website (optional)"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn primary full" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Finish registration'}
          </button>
        </form>
      </div>
    </div>
  );
}
