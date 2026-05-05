const BASE_URL = "http://localhost:3001";

export const getUsers = async () => {
  const res = await fetch(`${BASE_URL}/users`);
  return res.json();
};

export const getTodosByUser = async (userId) => {
  const res = await fetch(`${BASE_URL}/todos?userId=${userId}`);
  return res.json();
};