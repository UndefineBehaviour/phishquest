import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import GameProvider from "./GameProvider.jsx";
import ThemeProvider from "./ThemeProvider.jsx";
import Shell from "./components/Shell.jsx";
import Agent from "./pages/Agent.jsx";
import Assessment from "./pages/Assessment.jsx";
import Instructor from "./pages/Instructor.jsx";
import Login from "./pages/Login.jsx";
import Play from "./pages/Play.jsx";
import Register from "./pages/Register.jsx";
import Scenarios from "./pages/Scenarios.jsx";
import Threats from "./pages/Threats.jsx";
import Compare from "./pages/Compare.jsx";
import Respond from "./pages/Respond.jsx";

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

  const handleLogout = useCallback(() => setUser(null), []);

  return (
    <ThemeProvider>
      {checking ? (
        <p className="muted" style={{ padding: "2rem" }}>Loading...</p>
      ) : (
        <BrowserRouter>
          <GameProvider key={user ? user.username : "guest"} user={user}>
            <Routes>
              
              <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={setUser} />} />
              <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
              {user ? (
                <Route element={<Shell user={user} onLogout={handleLogout} />}>
                  <Route path="/" element={<Play user={user} onLogout={handleLogout} />} />
                  <Route path="/threats" element={<Threats />} />
                  <Route path="/threats/:id" element={<Threats />} />
                  <Route path="/compare" element={<Compare />} />
                  <Route path="/agent" element={<Agent user={user} />} />
                  <Route path="/respond" element={<Respond />} />
                  <Route path="/assessment/:type" element={<Assessment />} />
                  <Route path="/instructor" element={user.role === "INSTRUCTOR" ? <Instructor /> : <Navigate to="/" />} />
                  <Route path="/scenarios" element={user.role === "INSTRUCTOR" ? <Scenarios /> : <Navigate to="/" />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Route>
              ) : (
                <Route path="*" element={<Navigate to="/login" />} />
              )}
            </Routes>
          </GameProvider>
        </BrowserRouter>
      )}
    </ThemeProvider>
  );
}
