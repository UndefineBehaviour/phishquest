import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.status === 201) {
        setDone(true);
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Registration failed");
    } catch {
      setError("Server not reachable");
    }
  };

  return (
    <AuthLayout>
      <h2>Create your agent profile</h2>
      {done ? (
        <p>
          Profile created. <Link to="/login">Sign in now</Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <p className="hint">Use a nickname, not your real name. Your answers are used for learning statistics only.</p>
          <div className="field">
            <label htmlFor="username">Nickname (3 to 30 letters, digits or underscores)</label>
            <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Password (at least 8 characters)</label>
            <input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-lg" type="submit">Create profile</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <p className="auth-foot">
        Already an agent? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
