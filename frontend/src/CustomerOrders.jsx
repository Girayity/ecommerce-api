import { useEffect, useState } from "react";
import { getOrder, statusLabel } from "./orderApi.js";
import { readOrderHistory } from "./orderHistory.js";
import OrderTracking from "./OrderTracking.jsx";

const dates = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" });

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tarih bilinmiyor" : dates.format(date);
}

export default function CustomerOrders({ money, onCatalog, profileName }) {
  const [ids] = useState(() => readOrderHistory(undefined, profileName));
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState(ids.length ? "loading" : "ready");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!ids.length) return;
    const controller = new AbortController();
    setState("loading");
    Promise.allSettled(ids.map((id) => getOrder(id, (url, options) =>
      fetch(url, { ...options, signal: controller.signal }))))
      .then((results) => {
        if (controller.signal.aborted) return;
        setOrders(results.filter((result) => result.status === "fulfilled").map((result) => result.value));
        setState(results.some((result) => result.status === "rejected" && result.reason?.status !== 404) ? "partial" : "ready");
      });
    return () => controller.abort();
  }, [ids, retry]);

  return <section className="customer-orders checkout-page" aria-labelledby="customer-orders-title">
    <div className="section-kicker">ALIŞVERİŞ GEÇMİŞİ</div>
    <h1 id="customer-orders-title">Siparişlerim</h1>
    <p className="muted">Bu tarayıcıda tamamladığın siparişleri ve durumlarını görebilirsin.</p>
    {ids.length > 0 && <button onClick={() => setRetry(retry + 1)}>Durumları yenile</button>}
    {state === "loading" && <div className="message" role="status">Siparişlerin yükleniyor...</div>}
    {state === "partial" && <div className="message" role="alert">Bazı siparişler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
    {state === "ready" && !orders.length && <div className="message"><h2>Henüz siparişin yok</h2><p>İlk siparişinden sonra burada görünecek.</p><button className="primary-button" onClick={onCatalog}>Mağazaya git</button></div>}
    <div className="customer-order-list">{orders.map((order) => <article className="checkout-card" key={order.id}>
      <div className="detail-heading"><div><h2>Sipariş #{order.id}</h2><span className="muted">{formatDate(order.created_at)}</span></div>
        <span className={"status-badge status-" + order.status}>{statusLabel(order.status)}</span></div>
      <OrderTracking status={order.status}/>
      {order.items.map((item, index) => <div className="detail-item" key={index}>
        <span>{item.product_name} · {item.quantity} adet</span><strong>{money.format(Number(item.unit_price) * item.quantity)}</strong>
      </div>)}
      <div className="summary-total checkout-total"><span>Toplam</span><strong>{money.format(Number(order.total))}</strong></div>
    </article>)}</div>
  </section>;
}
