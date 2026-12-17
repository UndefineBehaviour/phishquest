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
    <div style={{ maxWidth: 360, margin: "3rem auto", fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>PhishQuest</h1>
      <h3>Create an account</h3>
      {done ? (
        <p>Account created. <Link to="/login">Log in now</Link></p>
      ) : (
        <form onSubmit={handleSubmit}>
          <p>
            <input placeholder="Username (3-30 letters, digits, _)" value={username}
                   onChange={(e) => setUsername(e.target.value)} style={{ width: "100%" }} />
          </p>
          <p>
            <input type="password" placeholder="Password (min 8 characters)" value={password}
                   onChange={(e) => setPassword(e.target.value)} style={{ width: "100%" }} />
          </p>
          <button type="submit">Register</button>
        </form>
      )}
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </div>
  );
}