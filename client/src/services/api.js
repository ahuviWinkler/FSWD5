const BASE_URL = "http://localhost:3001";
const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

const post = (path, body) =>
  request(path, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) });

const put = (path, body) =>
  request(path, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(body) });

const del = (path) =>
  request(path, { method: 'DELETE' });

// Users
export const getUsers = () => request('/users');
export const getUsersByUsername = (username) =>
  request(`/users?username=${encodeURIComponent(username)}`);
export const createUser = (user) => post('/users', user);

// Todos
export const getTodosByUser = (userId) => request(`/todos?userId=${userId}`);
export const createTodo = (todo) => post('/todos', todo);
export const updateTodo = (id, todo) => put(`/todos/${id}`, todo);
export const deleteTodo = (id) => del(`/todos/${id}`);

// Posts
export const getPostsByUser = (userId) => request(`/posts?userId=${userId}`);
export const getPost = (id) => request(`/posts/${id}`);
export const createPost = (p) => post('/posts', p);
export const updatePost = (id, p) => put(`/posts/${id}`, p);
export const deletePost = (id) => del(`/posts/${id}`);

// Comments
export const getCommentsByPost = (postId) => request(`/comments?postId=${postId}`);
export const createComment = (c) => post('/comments', c);
export const updateComment = (id, c) => put(`/comments/${id}`, c);
export const deleteComment = (id) => del(`/comments/${id}`);

// Albums
export const getAlbumsByUser = (userId) => request(`/albums?userId=${userId}`);
export const createAlbum = (a) => post('/albums', a);
export const updateAlbum = (id, a) => put(`/albums/${id}`, a);
export const deleteAlbum = (id) => del(`/albums/${id}`);
export const getAlbum = (id) => request(`/albums/${id}`);

// Photos
export const getPhotosByAlbum = (albumId) => request(`/photos?albumId=${albumId}`);
export const createPhoto = (p) => post('/photos', p);
export const updatePhoto = (id, p) => put(`/photos/${id}`, p);
export const deletePhoto = (id) => del(`/photos/${id}`);
export const getPhotosByAlbumPage = async (albumId, page = 1, limit = 6) => {
  const result = await request(
    `/photos?albumId=${encodeURIComponent(albumId)}&_page=${page}&_per_page=${limit}`
  );

  return Array.isArray(result) ? result : result.data || [];
};