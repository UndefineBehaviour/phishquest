import { useState } from "react";

const HEADER = /^(Reply-To|Attachment):\s*(.+)$/i;
const LINK = /(\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s]*[^\s.,)])/g;
const NAMED = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

export default function EmailBody({ s }) {
  const [shown, setShown] = useState({});
  const lines = s.content.split("\n");
  const headers = lines.map((l) => l.trim().match(HEADER)).filter(Boolean);
  const parts = lines.filter((l) => !HEADER.test(l.trim())).join("\n").trim().split(LINK);
  const get = (name) => headers.find((h) => h[1].toLowerCase() === name)?.[2];
  const attachment = get("attachment");
  const reveal = (key) => setShown((old) => ({ ...old, [key]: true }));

  return (
    <div className="sim-page">
      <dl className="meta">
        <dt>From</dt>
        <dd>
          <button type="button" className="linkish" onClick={() => reveal("sender")}>
            {s.sender.split("@")[0]}
          </button>
          {shown.sender && <span className="found">Full address: {s.sender}</span>}
        </dd>
        <dt>Subject</dt>
        <dd>{s.subject}</dd>
      </dl>
      <p className="message-text">
        {parts.map((part, i) => {
          if (i % 2 === 0) return part; // odd positions are the links
          const [, text, url] = part.match(NAMED) ?? [null, part, part];
          return (
            <span key={i}>
              <button type="button" className="linkish" onClick={() => reveal(i)}>{text}</button>
              {shown[i] && <span className="found">Goes to: {url}</span>}
            </span>
          );
        })}
      </p>
      {attachment && (
        <p>
          <button type="button" className="linkish" onClick={() => reveal("file")}>Attachment</button>
          {shown.file && <span className="found">File name: {attachment}</span>}
        </p>
      )}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => reveal("headers")}>
        Show email headers
      </button>
      {shown.headers && (
        <span className="found">
          From: {s.sender}
          <br />
          Reply-To: {get("reply-to") ?? s.sender}
        </span>
      )}
      <p className="muted">Click the sender, links or attachment to inspect them. Nothing opens.</p>
    </div>
  );
}
