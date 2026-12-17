import { useState } from "react";
import { Link } from "react-router-dom";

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
    <main className="auth">
      <h1 className="brand">PhishQuest</h1>
      <h2>Create an account</h2>
      {done ? (
        <p>Account created. <Link to="/login">Log in now</Link></p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Username (3 to 30 letters, digits or underscores)</label>
            <input id="username" autoComplete="username" value={username}
                   onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Password (at least 8 characters)</label>
            <input id="password" type="password" autoComplete="new-password" value={password}
                   onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn" type="submit">Register</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </main>
  );
}