export default function SupportMessages({ messages }) {
  return <div className="support-messages" aria-live="polite">
    {!messages.length && <p className="muted">Henüz mesaj yok.</p>}
    {messages.map((message) => <div key={message.id} className={"support-message " + message.sender}>
      <strong>{message.sender === "agent" ? "Destek ekibi" : "Müşteri"}</strong>
      <p>{message.body}</p>
      <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })}</time>
    </div>)}
  </div>;
}
