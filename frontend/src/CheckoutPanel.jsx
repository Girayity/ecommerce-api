import { useState } from "react";

export const paymentLabels = {
  demo_card: "Demo kart ödemesi",
  cash_on_delivery: "Kapıda ödeme",
};

export default function CheckoutPanel({ cart, money, busy, onBack, onConfirm }) {
  const [method, setMethod] = useState("demo_card");
  if (!cart?.items.length) return <section className="checkout-empty"><h2>Sepetin boş</h2><button onClick={onBack}>Sepete dön</button></section>;
  return <section className="checkout-page">
    <button className="text-button" onClick={onBack} disabled={busy}>← Sepete dön</button>
    <div className="checkout-heading"><div className="section-kicker">SİPARİŞİ TAMAMLA</div><h1>Ödeme adımı</h1>
      <p>Ödeme yöntemini seç ve siparişini onayla.</p></div>
    <div className="checkout-grid">
      <form className="checkout-card" onSubmit={(event) => { event.preventDefault(); onConfirm(method); }}>
        <h2>Ödeme yöntemi</h2>
        <p className="muted">Bu bir demo mağazadır. Gerçek ödeme alınmaz.</p>
        {Object.entries(paymentLabels).map(([value, label]) => <label className={"payment-option " + (method === value ? "selected" : "")} key={value}>
          <input type="radio" name="payment" value={value} checked={method === value} onChange={() => setMethod(value)}/>
          <span><strong>{label}</strong><small>{value === "demo_card" ? "Kart bilgisi gerektirmeyen örnek ödeme." : "Teslimatta ödeme tercihi."}</small></span>
        </label>)}
        <button className="primary-button checkout-submit" disabled={busy}>{busy ? "Oluşturuluyor..." : "Siparişi onayla"}</button>
      </form>
      <aside className="checkout-card">
        <h2>Sipariş özeti</h2>
        {cart.items.map((item) => <div className="detail-item" key={item.product_id}>
          <span>Ürün #{item.product_id} · {item.quantity} adet</span><strong>{money.format(Number(item.line_total))}</strong>
        </div>)}
        <div className="summary-total checkout-total"><span>Toplam</span><strong>{money.format(Number(cart.total))}</strong></div>
      </aside>
    </div>
  </section>;
}
