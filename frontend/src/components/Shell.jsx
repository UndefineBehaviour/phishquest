import { NavLink, Outlet } from "react-router-dom";
import { BookOpenText, ChartBar, GameController, Globe, IdentificationCard, ListChecks, SignOut, SpeakerHigh, SpeakerSlash, ShieldCheck } from "../icons.js";
import { copyFor } from "../copy.js";
import { rankFor } from "../game.js";
import { useGame } from "../gameContext.js";
import { useTheme } from "../theme.js";
import Brand from "./Brand.jsx";
import RankEmblem from "./RankEmblem.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const tabClass = ({ isActive }) => (isActive ? "tab is-active" : "tab");

export default function Shell({ user, onLogout }) {
  const { stats, soundOn, toggleSound } = useGame();
  const { theme } = useTheme();
  const words = copyFor(theme).nav;
  const rank = rankFor(stats.points);

  const logout = () => {
    fetch("/api/auth/logout", { method: "POST" }).finally(onLogout);
  };

  return (
    <div className="shell">
      <header className="topbar">
        <Brand />
        <nav className="tabs" aria-label="Main">
          <NavLink to="/" end className={tabClass}>
            <GameController weight="fill" aria-hidden="true" />
            <span>{words.play}</span>
          </NavLink>
          <NavLink to="/threats" className={tabClass}>
            <BookOpenText weight="fill" aria-hidden="true" />
            <span>{words.threats}</span>
          </NavLink>
          <NavLink to="/compare" className={tabClass}>
            <Globe weight="fill" aria-hidden="true" />
            <span>Spot the Fake</span>
          </NavLink>

          <NavLink to="/respond" className={tabClass}>
            <ShieldCheck weight="fill" aria-hidden="true" />
            <span>Respond</span>
          </NavLink>

          <NavLink to="/agent" className={tabClass}>
            <IdentificationCard weight="fill" aria-hidden="true" />
            <span>{words.agent}</span>
          </NavLink>
          {user.role === "INSTRUCTOR" && (
            <NavLink to="/scenarios" className={tabClass}>
              <ListChecks weight="fill" aria-hidden="true" />
              <span>Scenarios</span>
            </NavLink>
          )}
          {user.role === "INSTRUCTOR" && (
            <NavLink to="/instructor" className={tabClass}>
              <ChartBar weight="fill" aria-hidden="true" />
              <span>{words.dash}</span>
            </NavLink>
          )}
        </nav>
        <div className="top-actions">
          <button
            className="btn btn-ghost icon-btn"
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label="Sound effects"
            title="Sound effects"
          >
            {soundOn ? <SpeakerHigh weight="fill" aria-hidden="true" /> : <SpeakerSlash weight="fill" aria-hidden="true" />}
          </button>
          <ThemeToggle />
          <NavLink to="/agent" className="agent-chip" aria-label={`${user.username}, ${rank.name}`}>
            <RankEmblem index={rank.index} size={26} />
            <span className="agent-name">{user.username}</span>
          </NavLink>
          <button className="btn btn-ghost btn-sm" onClick={logout}>
            <SignOut weight="bold" aria-hidden="true" />
            <span className="btn-label">{words.logout}</span>
          </button>
        </div>
      </header>
        
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
