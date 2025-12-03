import { useState, useContext } from "react";
import { login as loginRequest, registerUser } from "../api";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await loginRequest(email, password);
      login(res.token);
      navigate("/");
    } catch {
      setError("Невірний логін або пароль");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await registerUser(name, email, password);
      alert("Реєстрація успішна! Увійдіть у свій акаунт.");
      setMode("login");
    } catch {
      setError("Помилка створення акаунту");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center">
        {mode === "login" ? "Вхід" : "Реєстрація"}
      </h1>

      <div className="flex justify-center gap-4">
        <button
          onClick={() => setMode("login")}
          className={`px-4 py-2 rounded ${mode === "login" ? "bg-primary text-white" : "bg-gray-200"}`}
        >
          Вхід
        </button>

        <button
          onClick={() => setMode("register")}
          className={`px-4 py-2 rounded ${mode === "register" ? "bg-primary text-white" : "bg-gray-200"}`}
        >
          Реєстрація
        </button>
      </div>

      {error && <div className="text-red-500 text-center">{error}</div>}

      {mode === "login" && (
        <form onSubmit={handleLogin} className="space-y-3">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full border p-2 rounded" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Пароль" className="w-full border p-2 rounded" />
          <button className="w-full bg-primary text-white p-2 rounded">Увійти</button>
        </form>
      )}

      {mode === "register" && (
        <form onSubmit={handleRegister} className="space-y-3">
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ім’я" className="w-full border p-2 rounded" />
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full border p-2 rounded" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Пароль" className="w-full border p-2 rounded" />
          <button className="w-full bg-primary text-white p-2 rounded">Зареєструватися</button>
        </form>
      )}
    </div>
  );
}
