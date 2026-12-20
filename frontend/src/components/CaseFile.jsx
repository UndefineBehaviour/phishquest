import { ChatCircleDots, DeviceMobile, Envelope, Globe, Star } from "../icons.js";

function EmailView({ s }) {
  return (
    <>
      <dl className="meta">
        <dt>From</dt>
        <dd>{s.sender}</dd>
        <dt>Subject</dt>
        <dd>{s.subject}</dd>
      </dl>
      <p className="message-text">{s.content}</p>
    </>
  );
}

function SmsView({ s }) {
  return (
    <>
      <p className="sender">{s.sender}</p>
      <p className="bubble">{s.content}</p>
    </>
  );
}

function ChatView({ s }) {
  const lines = s.content.split("\n").filter(Boolean);
  return (
    <>
      <p className="sender">{s.sender}</p>
      <div className="chat">
        {lines.map((line, i) => {
          const mine = line.startsWith("You:");
          return (
            <p key={i} className={`bubble ${mine ? "you" : "them"}`}>
              <span className="sr-only">{mine ? "You: " : "They: "}</span>
              {line.replace(/^(You|Them):\s*/, "")}
            </p>
          );
        })}
      </div>
    </>
  );
}

function LoginPageView({ s }) {
  const [heading, ...fields] = s.content.split("\n");
  return (
    <>
      <p className="address-label">Address in the browser</p>
      <p className="address-url">{s.url}</p>
      <div className="fake-page">
        <h3>{heading}</h3>
        {fields.map((label, i) => (
          <div className="field" key={label}>
            <label htmlFor={`fake-${i}`}>{label}</label>
            <input id={`fake-${i}`} disabled type={/password|pin/i.test(label) ? "password" : "text"} />
          </div>
        ))}
        <button className="btn btn-ghost" disabled>Sign in</button>
      </div>
    </>
  );
}

const VIEWS = { EMAIL: EmailView, SMS: SmsView, LOGIN_PAGE: LoginPageView, CHAT: ChatView };
const NAMES = { EMAIL: "Email", SMS: "SMS", LOGIN_PAGE: "Login page", CHAT: "Chat" };
const ICONS = { EMAIL: Envelope, SMS: DeviceMobile, LOGIN_PAGE: Globe, CHAT: ChatCircleDots };

// A scenario shown as a paper "case file". Message text is plain text, never a clickable link.
export default function CaseFile({ scenario, ref, children }) {
  const View = VIEWS[scenario.type] ?? EmailView;
  const Icon = ICONS[scenario.type] ?? Envelope;
  return (
    <section className="case" aria-label="Case file" ref={ref} tabIndex={-1}>
      <div className="case-tab">
        <Icon weight="bold" aria-hidden="true" />
        <span>{NAMES[scenario.type] ?? scenario.type}</span>
      </div>
      <div className="case-head">
        <span>Case #{String(scenario.id).padStart(3, "0")}</span>
        <span className="case-level" role="img" aria-label={`Level ${scenario.difficulty} of 3`}>
          {[1, 2, 3].map((n) => (
            <Star key={n} weight="fill" className={n <= scenario.difficulty ? "on" : ""} aria-hidden="true" />
          ))}
        </span>
      </div>
      <div className="case-body">
        <View s={scenario} />
      </div>
      {children}
    </section>
  );
}
