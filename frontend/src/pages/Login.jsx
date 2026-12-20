import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ username, password }),
      });
      if (!res.ok) {
        setError("Wrong username or password");
        return;
      }
      const me = await fetch("/api/auth/me");
      onLogin(await me.json());
    } catch {
      setError("Server not reachable");
    }
  };

  return (
    <AuthLayout>
      <h2>Agent sign-in</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-lg" type="submit">Start mission</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="auth-foot">
        New agent? <Link to="/register">Create your profile</Link>
      </p>
    </AuthLayout>
  );
}
