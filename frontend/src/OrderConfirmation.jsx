import { useEffect, useState } from "react";
import { getOrder, statusLabel } from "./orderApi.js";
import { paymentLabels } from "./CheckoutPanel.jsx";
import OrderTracking from "./OrderTracking.jsx";

export default function OrderConfirmation({ orderId, money, onCatalog }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!orderId) return;
    const controller = new AbortController();
    setError(false); setOrder(null);
    getOrder(orderId, (url, options) => fetch(url, { ...options, signal: controller.signal }))
      .then(setOrder)
      .catch((err) => { if (err.name !== "AbortError") setError(true); });
    return () => controller.abort();
  }, [orderId, retry]);
  return <section className="checkout-page confirmation">
    <div className="confirmation-mark" aria-hidden="true">✓</div>
    <div className="section-kicker">SİPARİŞ ONAYI</div>
    <h1>Siparişin oluşturuldu.</h1>
    <p>Sipariş numaran #{orderId}. Detaylarını aşağıda görebilirsin.</p>
    {error && <div className="message" role="alert">Detay yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
    {!error && !order && <p role="status">Sipariş yükleniyor...</p>}
    {order && <div className="checkout-card">
      <div className="detail-heading"><h2>Sipariş #{order.id} detayı</h2><span className="status-badge">{statusLabel(order.status)}</span></div>
      <OrderTracking status={order.status}/>
      {order.items.map((item, index) => <div className="detail-item" key={index}>
        <span>{item.product_name} · {item.quantity} adet</span><strong>{money.format(Number(item.unit_price) * item.quantity)}</strong>
      </div>)}
      {order.payment_method && <p className="muted">Ödeme yöntemi · {paymentLabels[order.payment_method]}</p>}
      <div className="summary-total checkout-total"><span>Toplam</span><strong>{money.format(Number(order.total))}</strong></div>
    </div>}
    <button className="primary-button" onClick={onCatalog}>Alışverişe devam et</button>
  </section>;
}
