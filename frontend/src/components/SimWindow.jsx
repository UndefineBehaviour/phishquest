import { ArrowClockwise, CaretLeft, CaretRight, Crosshair, DotsThreeVertical, Eye, Globe, LockSimple, LockSimpleOpen, Plus, X } from "../icons.js";

function Dots() {
  return (
    <span className="dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function SimpleChrome({ title }) {
  return (
    <div className="sim-chrome">
      <Dots />
      <span className="sim-title">{title}</span>
    </div>
  );
}

function BrowserChrome({ url }) {
  const secure = url?.startsWith("https://");
  return (
    <>
      <div className="sim-chrome">
        <Dots />
        <span className="sim-tab">
          <Globe aria-hidden="true" />
          <span>Sign in</span>
          <X aria-hidden="true" />
        </span>
        <Plus aria-hidden="true" />
      </div>
      <div className="sim-address">
        <span className="sim-nav" aria-hidden="true">
          <CaretLeft />
          <CaretRight />
          <ArrowClockwise />
        </span>
        <p className="sim-url">
          {secure ? <LockSimple weight="fill" aria-hidden="true" /> : <LockSimpleOpen weight="fill" aria-hidden="true" />}
          <span className="sr-only">{secure ? "Secure connection" : "Not secure"}</span>
          <span>{url}</span>
        </p>
        <DotsThreeVertical weight="bold" aria-hidden="true" />
      </div>
    </>
  );
}

function EmailBody({ s }) {
  return (
    <div className="sim-page">
      <dl className="meta">
        <dt>From</dt>
        <dd>{s.sender}</dd>
        <dt>Subject</dt>
        <dd>{s.subject}</dd>
      </dl>
      <p className="message-text">{s.content}</p>
    </div>
  );
}

function SmsBody({ s }) {
  return (
    <div className="sim-page">
      <p className="sender">{s.sender}</p>
      <p className="bubble">{s.content}</p>
    </div>
  );
}

function ChatBody({ s }) {
  const lines = s.content.split("\n").filter(Boolean);
  return (
    <div className="sim-page">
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
    </div>
  );
}

function LoginBody({ s }) {
  const [heading, ...fields] = s.content.split("\n");
  return (
    <div className="sim-page sim-login">
      <div className="login-card">
        <h3>{heading}</h3>
        {fields.map((label, i) => {
          const secret = /password|pin/i.test(label);
          return (
            <div className="field" key={label}>
              <label htmlFor={`fake-${i}`}>{label}</label>
              <div className="field-wrap">
                <input id={`fake-${i}`} disabled type={secret ? "password" : "text"} />
                {secret ? <Eye aria-hidden="true" /> : <Crosshair aria-hidden="true" />}
              </div>
            </div>
          );
        })}
        <button className="btn btn-ghost" disabled>Sign in</button>
      </div>
    </div>
  );
}

// The scenario drawn inside a mock app window. Message text is plain text, never a clickable link.
export default function SimWindow({ scenario, ref, children }) {
  let chrome;
  let body;
  switch (scenario.type) {
    case "LOGIN_PAGE":
      chrome = <BrowserChrome url={scenario.url} />;
      body = <LoginBody s={scenario} />;
      break;
    case "SMS":
      chrome = <SimpleChrome title="Messages" />;
      body = <SmsBody s={scenario} />;
      break;
    case "CHAT":
      chrome = <SimpleChrome title="Chat" />;
      body = <ChatBody s={scenario} />;
      break;
    default:
      chrome = <SimpleChrome title="Inbox" />;
      body = <EmailBody s={scenario} />;
  }
  return (
    <div className={`sim sim-${scenario.type.toLowerCase()}`} role="region" aria-label="Simulated message" ref={ref} tabIndex={-1}>
      {chrome}
      {body}
      {children}
    </div>
  );
}
