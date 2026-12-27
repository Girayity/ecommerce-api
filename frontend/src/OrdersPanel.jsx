import { useEffect, useState } from "react";
import { getOrder, listOrders, statusLabel, updateOrderStatus } from "./orderApi.js";
import { nextStatuses } from "./orderTracking.js";

const LIMIT = 10;
const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
const dateFormat = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" });

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tarih bilinmiyor" : dateFormat.format(date);
}

export default function OrdersPanel({ money, initialOrderId }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(initialOrderId || null);
  const [detail, setDetail] = useState(null);
  const [listState, setListState] = useState("loading");
  const [detailState, setDetailState] = useState("idle");
  const [retry, setRetry] = useState(0);
  const [updateError, setUpdateError] = useState("");
  const [updating, setUpdating] = useState(false);

  async function changeStatus(next) {
    if (!detail || updating) return;
    setUpdating(true); setUpdateError("");
    try {
      const updated = await updateOrderStatus(detail.id, next);
      setDetail(updated);
      setOrders((items) => status && updated.status !== status
        ? items.filter((item) => item.id !== updated.id)
        : items.map((item) => item.id === updated.id ? updated : item));
    } catch (error) { setUpdateError(error.message || "Durum güncellenemedi."); }
    finally { setUpdating(false); }
  }

  useEffect(() => {
    const controller = new AbortController();
    setListState("loading");
    listOrders({ page, limit: LIMIT, status }, (url, options) => fetch(url, { ...options, signal: controller.signal }))
      .then((data) => { setOrders(data); setListState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setListState("error"); });
    return () => controller.abort();
  }, [page, status, retry]);

  useEffect(() => {
    setUpdateError("");
    if (!selected) { setDetail(null); setDetailState("idle"); return; }
    const controller = new AbortController();
    setDetailState("loading");
    getOrder(selected, (url, options) => fetch(url, { ...options, signal: controller.signal }))
      .then((data) => { setDetail(data); setDetailState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setDetailState("error"); });
    return () => controller.abort();
  }, [selected, retry]);

  return (
    <section className="catalog" aria-labelledby="orders-title">
      <div className="section-kicker">SİPARİŞ YÖNETİMİ</div>
      <h2 id="orders-title">Siparişler</h2>
      <p className="muted">Sistemdeki siparişleri ve durumlarını görüntüle.</p>
      <div className="orders-filter">
        <select aria-label="Sipariş durumu" value={status} onChange={(event) => {
          setStatus(event.target.value); setPage(1); setSelected(null);
        }}>
          <option value="">Tüm durumlar</option>
          {STATUSES.map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
        </select>
      </div>
      {listState === "loading" && <div className="message" role="status">Siparişler yükleniyor...</div>}
      {listState === "error" && <div className="message" role="alert">Siparişler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
      {listState === "ready" && orders.length === 0 && <div className="message">Sipariş bulunamadı.</div>}
      {listState === "ready" && orders.length > 0 && <div className="orders-list">
        {orders.map((order) => <article className="order-row" key={order.id}>
          <div><h3>Sipariş #{order.id}</h3><span className="muted">{formatDate(order.created_at)}</span></div>
          <span className={"status-badge status-" + order.status}>{statusLabel(order.status)}</span>
          <strong>{money.format(Number(order.total))}</strong>
          <button onClick={() => setSelected(order.id)}>Detay</button>
        </article>)}
      </div>}
      {listState === "ready" && (page > 1 || orders.length === LIMIT) && <div className="pagination">
        <button disabled={page === 1} onClick={() => { setPage(page - 1); setSelected(null); }}>Önceki</button>
        <span>Sayfa {page}</span>
        <button disabled={orders.length < LIMIT} onClick={() => { setPage(page + 1); setSelected(null); }}>Sonraki</button>
      </div>}
      {detailState === "loading" && <div className="message" role="status">Detay yükleniyor...</div>}
      {detailState === "error" && <div className="message" role="alert">Detay yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
      {detailState === "ready" && detail && <aside className="order-detail">
        <div className="detail-heading"><h3>Sipariş #{detail.id} detayı</h3><button onClick={() => setSelected(null)}>Kapat</button></div>
        <span className={"status-badge status-" + detail.status}>{statusLabel(detail.status)}</span>
        <div className="order-status-actions">
          {nextStatuses(detail.status).map((next) => <button key={next} disabled={updating}
            onClick={() => changeStatus(next)}>{statusLabel(next)} olarak güncelle</button>)}
        </div>
        {updateError && <p className="support-error" role="alert">{updateError}</p>}
        {detail.items.map((item, index) => <div className="detail-item" key={index}>
          <span>{item.product_name} · {item.quantity} adet</span>
          <strong>{money.format(Number(item.unit_price) * item.quantity)}</strong>
        </div>)}
        <div className="summary-total"><span>Toplam</span><strong>{money.format(Number(detail.total))}</strong></div>
      </aside>}
    </section>
  );
}
