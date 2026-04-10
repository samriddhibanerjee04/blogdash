const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const fetchUsers = async () => {
  try {
    const res = await fetch(`${API_URL}/users`);
    return await res.json();
  } catch (error) { return []; }
};

export const registerUser = async (name, email, password) => {
  const users = await fetchUsers();
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) return { success: false, message: "Email already exists!" };

  const newUser = { id: Date.now().toString(), name, email, password, badge: "Author" };
  await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newUser)
  });
  return { success: true, message: "Welcome to BlogDash!" };
};