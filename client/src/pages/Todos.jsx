import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import * as api from '../services/api';

export default function Todos() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [searchId, setSearchId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [searchStatus, setSearchStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getTodosByUser(userId)
      .then((data) => setTodos(data))
      .catch(() => setError('Failed to load todos.'))
      .finally(() => setLoading(false));
  }, [userId]);

  // Hooks must all be declared before any conditional returns
  const filtered = useMemo(() => {
    return [...todos]
      .filter((t) => (searchId ? String(t.id) === String(searchId) : true))
      .filter((t) => t.title.toLowerCase().includes(searchText.toLowerCase()))
      .filter((t) => {
        if (searchStatus === 'completed') return t.completed;
        if (searchStatus === 'active') return !t.completed;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'id') return a.id - b.id;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'completed') return Number(b.completed) - Number(a.completed);
        return 0;
      });
  }, [todos, searchId, searchText, searchStatus, sortBy]);

  const doneCount = todos.filter((t) => t.completed).length;

  if (!user) return <Navigate to="/login" />;
  if (String(user.id) !== String(userId)) return <Navigate to="/home" />;

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const numId = Number(userId);
      const saved = await api.createTodo({
        userId: isNaN(numId) ? userId : numId,
        title: newTitle.trim(),
        completed: false,
      });
      setTodos([...todos, saved]);
      setNewTitle('');
    } catch {
      setError('Failed to add todo.');
    }
  }

  async function handleToggle(todo) {
    try {
      const updated = await api.updateTodo(todo.id, {
        ...todo,
        completed: !todo.completed,
      });
      setTodos(todos.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      setError('Failed to update todo.');
    }
  }

  async function handleEditTitle(todo, newTodoTitle) {
    if (newTodoTitle.trim() === todo.title) return;
    try {
      const updated = await api.updateTodo(todo.id, {
        ...todo,
        title: newTodoTitle.trim(),
      });
      setTodos(todos.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      setError('Failed to update todo.');
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteTodo(id);
      setTodos(todos.filter((t) => t.id !== id));
    } catch {
      setError('Failed to delete todo.');
    }
  }

  return (
    <div className="app-shell narrow">
      {/* Header */}
      <div className="topbar">
        <div className="actions">
          <button className="btn ghost" onClick={() => navigate('/home')}>
            ← Home
          </button>
          <h1 style={{ margin: 0 }}>{user.name}'s Todos</h1>
        </div>
        <span className="muted" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>
          {doneCount} / {todos.length} done
        </span>
      </div>

      {error && <p className="error" style={{ margin: '12px 0' }}>{error}</p>}

      {/* Add todo */}
      <form className="toolbar card" onSubmit={handleAdd} style={{ marginTop: 16 }}>
        <input
          type="text"
          placeholder="Add a new task…"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button className="btn primary" type="submit">
          Add
        </button>
      </form>

      {/* Search + sort controls */}
      <div className="toolbar card">
        <input
          type="number"
          placeholder="ID"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={{ maxWidth: 72 }}
        />
        <input
          type="text"
          placeholder="Search by title…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="id">Sort: ID</option>
          <option value="title">Sort: Title</option>
          <option value="completed">Sort: Status</option>
        </select>
      </div>

      {/* Todo list */}
      {loading ? (
        <p className="empty">Loading todos…</p>
      ) : (
        <div className="list">
          {filtered.map((todo) => (
            <div key={todo.id} className={`todo-row${todo.completed ? ' done' : ''}`}>
              <span className="id-badge">#{todo.title}</span>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo)}
              />
              <input
                className="inline-edit"
                type="text"
                defaultValue={todo.title}
                key={todo.title}
                onBlur={(e) => handleEditTitle(todo, e.target.value)}
              />
              <button
                className="btn danger small"
                onClick={() => handleDelete(todo.id)}
              >
                Delete
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="empty">No todos match your filters.</p>
          )}
        </div>
      )}
    </div>
  );
}
