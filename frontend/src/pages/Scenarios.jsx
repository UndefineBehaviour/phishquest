import { useEffect, useState } from "react";
import Panel from "../components/Panel.jsx";
import { ListChecks } from "../icons.js";

const API = "/api/instructor/scenarios";
const TYPES = { EMAIL: "Phishing email", SMS: "SMS / UPI scam", LOGIN_PAGE: "Fake login page", CHAT: "Chat" };
const HINTS = {
  EMAIL: "The email body. Optional: [link text](real address), and lines starting Reply-To: or Attachment:",
  SMS: "The message text.",
  LOGIN_PAGE: "First line: page heading. Each next line: one form field.",
  CHAT: 'One message per line, starting with "Them:" or "You:".',
};
const BLANK = {
  type: "EMAIL", difficulty: 1, title: "", sender: "", subject: "", url: "",
  content: "", phishing: true, explanation: "", redFlags: [],
};

// Red flags are typed one per line as "Label | why it matters".
const toText = (flags) => flags.map((f) => `${f.label} | ${f.explanation}`).join("\n");
const toFlags = (text) =>
  text.split("\n").filter((line) => line.trim()).map((line) => {
    const [label, ...why] = line.split("|");
    return { label: label.trim(), explanation: why.join("|").trim() };
  });

async function request(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export default function Scenarios() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null); // null means the editor is closed
  const [error, setError] = useState("");

  const load = () => request(API).then(setItems).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const open = (item) => {
    setError("");
    const data = item ? item.data : BLANK;
    setForm({ ...data, id: item?.id, flagText: toText(data.redFlags) });
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const { id, flagText, ...data } = form;
    const redFlags = toFlags(flagText);
    if (data.phishing && redFlags.some((f) => !f.label || !f.explanation)) {
      setError('Write each red flag as "Label | explanation"');
      return;
    }
    try {
      await request(id ? `${API}/${id}` : API, id ? "PUT" : "POST", {
        ...data, difficulty: Number(data.difficulty), redFlags,
      });
      setForm(null);
      setError("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggle = async (item) => {
    try {
      await request(`${API}/${item.id}/retired`, "PUT", { retired: !item.retired });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const field = (key, label, extra) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <input id={key} value={form[key] ?? ""} onChange={set(key)} {...extra} />
    </div>
  );

  const area = (key, label, rows) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <textarea id={key} rows={rows} value={form[key] ?? ""} onChange={set(key)} />
    </div>
  );

  return (
    <div>
      <div className="page-head">
        <h1>Scenarios</h1>
        <p>Add, edit and retire game cases. Retired cases are hidden from players but their results are kept.</p>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      {form ? (
        <Panel title={form.id ? "Edit scenario" : "New scenario"} icon={ListChecks}>
          <form onSubmit={save}>
            <div className="field">
              <label htmlFor="type">Type</label>
              <select id="type" value={form.type} onChange={set("type")}>
                {Object.entries(TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="difficulty">Difficulty</label>
              <select id="difficulty" value={form.difficulty} onChange={set("difficulty")}>
                {[1, 2, 3].map((n) => <option key={n} value={n}>Level {n}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="answer">Correct answer</label>
              <select id="answer" value={String(form.phishing)} onChange={(e) => setForm({ ...form, phishing: e.target.value === "true" })}>
                <option value="true">Phishing</option>
                <option value="false">Safe</option>
              </select>
            </div>
            {field("title", "Title", { required: true })}
            {form.type !== "LOGIN_PAGE" && field("sender", "Sender", { required: true, maxLength: 120 })}
            {form.type === "EMAIL" && field("subject", "Subject", { required: true, maxLength: 200 })}
            {form.type === "LOGIN_PAGE" && field("url", "Address (use a .example domain)", { required: true, maxLength: 300 })}
            {area("content", `Content. ${HINTS[form.type]}`, 6)}
            {area("explanation", "Explanation shown after the answer", 3)}
            {form.phishing && area("flagText", "Red flags, one per line: Label | explanation", 4)}
            <div className="filters">
              <button className="btn" type="submit">Save</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setForm(null); setError(""); }}>Cancel</button>
            </div>
          </form>
        </Panel>
      ) : (
        <>
          <div className="filters">
            <button className="btn" onClick={() => open(null)}>Add scenario</button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Title</th><th>Type</th><th>Level</th><th>Answer</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.data.title}</td>
                    <td>{TYPES[item.data.type]}</td>
                    <td>{item.data.difficulty}</td>
                    <td>{item.data.phishing ? "Phishing" : "Safe"}</td>
                    <td>{item.retired ? "Retired" : "Active"}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => open(item)}>Edit</button>{" "}
                      <button className={`btn btn-sm ${item.retired ? "btn-safe" : "btn-danger"}`} onClick={() => toggle(item)}>
                        {item.retired ? "Restore" : "Retire"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
