import { useEffect, useState } from "react";
import { createThread, forgetThreadId, getThread, readThreadId, saveThreadId, sendSupportMessage } from "./supportApi.js";
import SupportMessages from "./SupportMessages.jsx";

export default function SupportWidget({ profileName }) {
  const [open, setOpen] = useState(false);
  const [threadId, setThreadId] = useState(() => readThreadId(profileName));
  const [thread, setThread] = useState(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!open || !threadId) return;
    let active = true;
    const controller = new AbortController();
    async function refresh() {
      try {
        const next = await getThread(threadId, (url, options) => fetch(url, { ...options, signal: controller.signal }));
        if (active) {
          setThread((current) => !current || next.messages.length >= current.messages.length ? next : current);
          setMissing(false);
        }
      } catch (err) {
        if (active && err.name !== "AbortError") {
          setMissing(err.status === 404);
          setError("Destek görüşmesi yüklenemedi.");
        }
      }
    }
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => { active = false; controller.abort(); clearInterval(timer); };
  }, [open, threadId]);

  async function submit(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || busy) return;
    setBusy(true); setError("");
    try {
      let id = threadId;
      if (!id) {
        const created = await createThread(profileName);
        id = created.id;
        saveThreadId(profileName, id);
        setThreadId(id);
      }
      const next = await sendSupportMessage(id, body);
      setThread(next); setDraft("");
    } catch (err) { setError(err.message || "Mesaj gönderilemedi."); }
    finally { setBusy(false); }
  }

  function restart() {
    forgetThreadId(profileName);
    setThreadId(null); setThread(null); setMissing(false); setError("");
  }

  return <div className="support-widget">
    {open && <section className="support-window" aria-label="Canlı destek">
      <div className="support-window-header"><div><strong>Canlı destek</strong><small>Mercek Store · Demo</small></div>
        <button onClick={() => setOpen(false)} aria-label="Desteği kapat">×</button></div>
      <SupportMessages messages={thread?.messages || []}/>
      {error && <p className="support-error" role="alert">{error}</p>}
      {missing && <button onClick={restart}>Yeni görüşme başlat</button>}
      <form className="support-compose" onSubmit={submit}>
        <label className="visually-hidden" htmlFor="support-draft">Mesajın</label>
        <input id="support-draft" value={draft} onChange={(event) => setDraft(event.target.value)}
          placeholder="Mesajını yaz..." maxLength={2000}/>
        <button className="primary-button" disabled={busy || !draft.trim()}>Gönder</button>
      </form>
    </section>}
    <button className="support-toggle primary-button" aria-expanded={open} onClick={() => setOpen(!open)}>
      {open ? "Sohbeti küçült" : "Canlı destek"}
    </button>
  </div>;
}
