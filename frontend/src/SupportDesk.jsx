import { useEffect, useState } from "react";
import { listThreads, sendSupportMessage } from "./supportApi.js";
import SupportMessages from "./SupportMessages.jsx";

export default function SupportDesk() {
  const [threads, setThreads] = useState([]);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function refresh() {
      try {
        const data = await listThreads((url, options) => fetch(url, { ...options, signal: controller.signal }));
        if (active) {
          setThreads((current) => data.map((next) => {
            const previous = current.find((item) => item.id === next.id);
            return previous && previous.messages.length > next.messages.length ? previous : next;
          }));
          setError("");
        }
      } catch (err) {
        if (active && err.name !== "AbortError") setError("Destek görüşmeleri yüklenemedi.");
      } finally { if (active) setLoading(false); }
    }
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => { active = false; controller.abort(); clearInterval(timer); };
  }, []);

  const current = threads.find((thread) => thread.id === selected);
  async function reply(event) {
    event.preventDefault();
    if (!current || !draft.trim() || busy) return;
    setBusy(true); setError("");
    try {
      const updated = await sendSupportMessage(current.id, draft.trim(), true);
      setThreads((items) => items.map((item) => item.id === updated.id ? updated : item));
      setDraft("");
    } catch (err) { setError(err.message || "Yanıt gönderilemedi."); }
    finally { setBusy(false); }
  }

  return <section className="catalog">
    <div className="section-kicker">DESTEK OPERASYONU</div>
    <h2>Canlı destek görüşmeleri</h2>
    <p className="muted">Müşteri mesajlarını görüntüle ve yanıtla.</p>
    {error && <p className="support-error" role="alert">{error}</p>}
    {loading && <p role="status">Görüşmeler yükleniyor...</p>}
    {!loading && !threads.length && !error && <div className="message">Henüz destek görüşmesi yok.</div>}
    <div className="support-desk">
      <nav className="support-thread-list" aria-label="Destek görüşmeleri">
        {threads.map((thread) => <button key={thread.id} className={selected === thread.id ? "selected" : ""}
          onClick={() => { setSelected(thread.id); setDraft(""); }}>
          <strong>{thread.name} · #{thread.id}</strong><small>{thread.messages.at(-1)?.body || "Mesaj yok"}</small>
        </button>)}
      </nav>
      {current && <div className="checkout-card">
        <h3>{current.name} · #{current.id}</h3>
        <SupportMessages messages={current.messages}/>
        <form className="support-compose" onSubmit={reply}>
          <input aria-label="Destek yanıtı" placeholder="Yanıtını yaz..." value={draft}
            onChange={(event) => setDraft(event.target.value)} maxLength={2000}/>
          <button className="primary-button" disabled={busy || !draft.trim()}>Yanıtla</button>
        </form>
      </div>}
    </div>
  </section>;
}
