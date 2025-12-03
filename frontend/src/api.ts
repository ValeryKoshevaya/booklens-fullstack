const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export type Book = {
  id: number;
  title: string;
  author: string;
  description?: string;
  cover_url?: string;
  is_favorite: boolean;
  created_at?: string;
  updated_at?: string;
};

export type Profile = {
  id: number;
  email: string;
  name: string;
  bio: string;
  avatar_url: string | null;
};

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// -------- AUTH --------

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || "Invalid credentials");
  }

  return res.json();
}

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    const data