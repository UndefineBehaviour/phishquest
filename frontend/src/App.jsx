import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Play from "./pages/Play";
import Assessment from "./pages/Assessment";
import Instructor from "./pages/Instructor";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <p>Loading...</p>;

  return (
    <BrowserRouter>
    <main>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={setUser} />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
        <Route
          path="/"
          element={user ? <Play user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" />}
        />
        <Route path="/assessment/:type" element={user ? <Assessment /> : <Navigate to="/login" />} />
        <Route path="/instructor" element={user && user.role === "INSTRUCTOR" ? <Instructor /> : <Navigate to="/" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </main> 
    </BrowserRouter>
  );
}