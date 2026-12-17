import { useState } from "react";
import { Link } from "react-router-dom";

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
    <div style={{ maxWidth: 360, margin: "3rem auto", fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>PhishQuest</h1>
      <h3>Log in</h3>
      <form onSubmit={handleSubmit}>
        <p>
          <input placeholder="Username" value={username}
                 onChange={(e) => setUsername(e.target.value)} style={{ width: "100%" }} />
        </p>
        <p>
          <input type="password" placeholder="Password" value={password}
                 onChange={(e) => setPassword(e.target.value)} style={{ width: "100%" }} />
        </p>
        <button type="submit">Log in</button>
      </form>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <p>New here? <Link to="/register">Create an account</Link></p>
    </div>
  );
}