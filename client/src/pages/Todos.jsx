import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function Todos() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('loggedUser'));

  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [searchId, setSearchId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [searchStatus, setSearchStatus] = useState('all');

  useEffect(() => {
    fetch(`http://localhost:3001/todos?userId=${userId}`)
      .then(res => res.json())
      .then(data => setTodos(data));
  }, [userId]);

  if (!user) { navigate('/login'); return null; }

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    const res = await fetch('http://localhost:3001/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: Number(userId), title: newTitle, completed: false })
    });
    const saved = await res.json();
    setTodos([...todos, saved]);
    setNewTitle('');
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:3001/todos/${id}`, { method: 'DELETE' });
    setTodos(todos.filter(t => t.id !== id));
  };

  const handleToggle = async (todo) => {
    const res = await fetch(`http://localhost:3001/todos/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...todo, completed: !todo.completed })
    });
    const updated = await res.json();
    setTodos(todos.map(t => t.id === updated.id ? updated : t));
  };

  const handleEditTitle = async (todo, newTodoTitle) => {
    const res = await fetch(`http://localhost:3001/todos/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...todo, title: newTodoTitle })
    });
    const updated = await res.json();
    setTodos(todos.map(t => t.id === updated.id ? updated : t));
  };

  const filtered = todos
    .filter(t => searchId ? String(t.id) === String(searchId) : true)
    .filter(t => t.title.toLowerCase().includes(searchText.toLowerCase()))
    .filter(t => {
      if (searchStatus === 'completed') return t.completed;
      if (searchStatus === 'active') return !t.completed;
      return true;
    });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'id') return a.id - b.id;
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'completed') return a.completed - b.completed;
    return 0;
  });

  return (
    <div style={{ padding: '20px', maxWidth: '700px', margin: '0 auto' }}>
      <button onClick={() => navigate('/home')} style={{ marginBottom: '10px' }}>← Back</button>
      <h1>{user.name}'s Todos</h1>

      {/* Add new todo */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="New todo title..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          style={{ flex: 1, padding: '8px' }}
        />
        <button onClick={handleAdd}>Add</button>
      </div>

      {/* Search and sort */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          type="number"
          placeholder="Search by ID..."
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={{ width: '130px', padding: '8px' }}
        />
        <input
          type="text"
          placeholder="Search by title..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, padding: '8px' }}
        />
        <select value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)} style={{ padding: '8px' }}>
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="active">Active</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: '8px' }}>
          <option value="id">Sort by ID</option>
          <option value="title">Sort by Title</option>
          <option value="completed">Sort by Status</option>
        </select>
      </div>

      {/* Todos list */}
      {sorted.map(todo => (
        <div key={todo.id} style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px', marginBottom: '8px',
          background: todo.completed ? '#e8f5e9' : '#fff',
          border: '1px solid #ddd', borderRadius: '6px'
        }}>
          <span style={{ minWidth: '30px', color: '#999' }}>#{todo.id}</span>
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => handleToggle(todo)}
          />
          <input
            type="text"
            defaultValue={todo.title}
            onBlur={(e) => {
              if (e.target.value !== todo.title)
                handleEditTitle(todo, e.target.value);
            }}
            style={{
              flex: 1, border: 'none', background: 'transparent',
              textDecoration: todo.completed ? 'line-through' : 'none',
              fontSize: '14px'
            }}
          />
          <button
            onClick={() => handleDelete(todo.id)}
            style={{ background: 'red', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}
          >Delete</button>
        </div>
      ))}

      {sorted.length === 0 && <p>No todos found</p>}
    </div>
  );
}

export default Todos;