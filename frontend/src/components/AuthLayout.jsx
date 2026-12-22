import Brand from "./Brand.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// Title-screen layout shared by the sign-in and register pages.
export default function AuthLayout({ children }) {
  return (
    <main className="auth-screen">
      <div className="auth-theme">
        <ThemeToggle />
      </div>
      <section className="hero">
        <Brand large />
        <h1>
          Catch the phish <em>before it catches you.</em>
        </h1>
        <p>
          Read real-looking emails, texts, chats and login pages. Decide what is a scam, learn the warning signs, and
          climb the ranks.
        </p>
        <div className="hero-cards" aria-hidden="true">
          <div className="mini-case">
            <p>Email</p>
            <div className="mini-line" />
            <div className="mini-line short" />
            <span className="mini-stamp bad">Phishing</span>
          </div>
          <div className="mini-case">
            <p>SMS</p>
            <div className="mini-line" />
            <div className="mini-line short" />
            <span className="mini-stamp good">Safe</span>
          </div>
          <div className="mini-case">
            <p>Login page</p>
            <div className="mini-line" />
            <div className="mini-line short" />
            <span className="mini-stamp bad">Phishing</span>
          </div>
        </div>
      </section>
      <section className="auth-card">{children}</section>
    </main>
  );
}
