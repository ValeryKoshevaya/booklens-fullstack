
require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Pool } = require("pg");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// PostgreSQL pool
const pool = new Pool({
  host: process.env.PGHOST || "db",
  port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
  user: process.env.PGUSER || "booklens",
  password: process.env.PGPASSWORD || "booklens",
  database: process.env.PGDATABASE || "booklens",
});

// Initialize DB schema
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      bio TEXT,
      avatar_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      author TEXT,
      description TEXT,
      cover_url TEXT,
      is_favorite BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
}

initDb().then(() => {
  console.log("Database initialized");
}).catch((err) => {
  console.error("DB init error", err);
});

// Auth middleware
async function auth(req, res, next) {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ error: "No authorization header" });

  const parts = header.split(" ");
  const token = parts.length === 2 ? parts[1] : null;

  if (!token) return res.status(401).json({ error: "No token" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { id }
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// -------- AUTH --------

// Register
app.post("/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const hash = await bcrypt.hash(password, 10);

    try {
      await pool.query(
        "INSERT INTO users(email, password, name) VALUES($1, $2, $3)",
        [email, hash, name || ""]
      );
      return res.json({ ok: true });
    } catch (e) {
      if (e.code === "23505") {
        return res.status(400).json({ error: "User already exists" });
      }
      console.error(e);
      return res.status(500).json({ error: "DB error" });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Login
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id }, JWT_SECRET);
    return res.json({ token });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// -------- PROFILE --------

// Get profile
app.get("/profile", auth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, email, name, bio, avatar_url FROM users WHERE id = $1",
      [req.user.id]
    );
    return res.json(result.rows[0] || null);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Update profile
app.put("/profile", auth, async (req, res) => {
  try {
    const { name, bio, avatar_url } = req.body;
    await pool.query(
      "UPDATE users SET name = $1, bio = $2, avatar_url = $3 WHERE id = $4",
      [name || "", bio || "", avatar_url || null, req.user.id]
    );
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// -------- BOOKS (CRUD) --------

// Get my books
app.get("/books", auth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, title, author, description, cover_url, is_favorite, created_at, updated_at FROM books WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Create book
app.post("/books", auth, async (req, res) => {
  try {
    const { title, author, description, cover_url, is_favorite } = req.body;
    if (!title) return res.status(400).json({ error: "Title required" });

    const result = await pool.query(
      "INSERT INTO books(user_id, title, author, description, cover_url, is_favorite) VALUES($1, $2, $3, $4, $5, $6) RETURNING id",
      [req.user.id, title, author || "", description || "", cover_url || "", !!is_favorite]
    );

    return res.json({ ok: true, id: result.rows[0].id });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Update book
app.put("/books/:id", auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, author, description, cover_url, is_favorite } = req.body;

    await pool.query(
      "UPDATE books SET title = $1, author = $2, description = $3, cover_url = $4, is_favorite = $5, updated_at = NOW() WHERE id = $6 AND user_id = $7",
      [title || "", author || "", description || "", cover_url || "", !!is_favorite, id, req.user.id]
    );

    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Delete book
app.delete("/books/:id", auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await pool.query("DELETE FROM books WHERE id = $1 AND user_id = $2", [id, req.user.id]);
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// -------- SEARCH & RECOMMENDATIONS --------

// Simple search by title/author
app.get("/search", auth, async (req, res) => {
  try {
    const q = (req.query.q || "").toString();
    if (!q) return res.json([]);

    const like = `%${q}%`;
    const result = await pool.query(
      "SELECT id, title, author, description, cover_url, is_favorite FROM books WHERE user_id = $1 AND (title ILIKE $2 OR author ILIKE $2) ORDER BY created_at DESC",
      [req.user.id, like]
    );
    return res.json(result.rows);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Simple recommendations: return favorite books or last added
app.get("/recommendations", auth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, title, author, description, cover_url, is_favorite FROM books WHERE user_id = $1 ORDER BY is_favorite DESC, created_at DESC LIMIT 10",
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

// Demo social feed (static for now)
app.get("/social/feed", auth, (req, res) => {
  res.json([
    {
      id: 1,
      user_name: "Аня",
      avatar_url: null,
      text: "Закінчила читати «Гордість і упередження» — 10/10 💖",
      created_at: new Date(),
    },
    {
      id: 2,
      user_name: "Олег",
      avatar_url: null,
      text: "Почав нову фентезі-серію, хтось читав «Місто Химер»?",
      created_at: new Date(),
    },
  ]);
});

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "booklens-backend-pg" });
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
