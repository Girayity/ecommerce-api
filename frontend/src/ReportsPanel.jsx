import { useEffect, useState } from "react";
import { getLowStockReport, getSalesReport } from "./reportApi.js";

export default function ReportsPanel({ money }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [thresholdInput, setThresholdInput] = useState("5");
  const [dates, setDates] = useState({ from: "", to: "" });
  const [threshold, setThreshold] = useState(5);
  const [sales, setSales] = useState(null);
  const [stock, setStock] = useState([]);
  const [salesState, setSalesState] = useState("loading");
  const [stockState, setStockState] = useState("loading");
  const [salesRetry, setSalesRetry] = useState(0);
  const [stockRetry, setStockRetry] = useState(0);
  const [dateError, setDateError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setSalesState("loading");
    getSalesReport(dates, (url, options) => fetch(url, { ...options, signal: controller.signal }))
      .then((data) => { setSales(data); setSalesState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setSalesState("error"); });
    return () => controller.abort();
  }, [dates, salesRetry]);

  useEffect(() => {
    const controller = new AbortController();
    setStockState("loading");
    getLowStockReport(threshold, (url, options) => fetch(url, { ...options, signal: controller.signal }))
      .then((data) => { setStock(data); setStockState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setStockState("error"); });
    return () => controller.abort();
  }, [threshold, stockRetry]);

  function applyDates(event) {
    event.preventDefault();
    if (from && to && from > to) {
      setDateError("Başlangıç tarihi bitiş tarihinden sonra olamaz.");
      return;
    }
    setDateError("");
    setDates({ from, to });
  }

  function applyThreshold(event) {
    event.preventDefault();
    const value = Number(thresholdInput);
    if (thresholdInput !== "" && Number.isSafeInteger(value) && value >= 0) setThreshold(value);
  }

  return <section className="catalog" aria-labelledby="reports-title">
    <div className="section-kicker">YÖNETİM</div>
    <h2 id="reports-title">Raporlar</h2>
    <div className="report-grid">
      <article className="report-card">
        <h3>Satış özeti</h3>
        <p className="muted">Teslim edilen siparişler, oluşturulma tarihine göre hesaplanır.</p>
        <form className="report-form" onSubmit={applyDates}>
          <label>Başlangıç <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}/></label>
          <label>Bitiş <input type="date" value={to} onChange={(e) => setTo(e.target.value)}/></label>
          <button className="primary-button">Uygula</button>
        </form>
        {dateError && <p role="alert" className="notice">{dateError}</p>}
        {salesState === "loading" && <p role="status">Satışlar yükleniyor...</p>}
        {salesState === "error" && <p role="alert">Satış raporu yüklenemedi. <button onClick={() => setSalesRetry(salesRetry + 1)}>Tekrar dene</button></p>}
        {salesState === "ready" && sales && <div className="report-metrics">
          <div><span>Teslim edilen sipariş</span><strong>{sales.order_count}</strong></div>
          <div><span>Toplam satış</span><strong>{money.format(Number(sales.total_sales))}</strong></div>
        </div>}
      </article>
      <article className="report-card">
        <h3>Düşük stok</h3>
        <p className="muted">Belirlenen eşik ve altındaki ürünler.</p>
        <form className="report-form" onSubmit={applyThreshold}>
          <label>Stok eşiği <input type="number" min="0" step="1" required value={thresholdInput} onChange={(e) => setThresholdInput(e.target.value)}/></label>
          <button className="primary-button">Uygula</button>
        </form>
        {stockState === "loading" && <p role="status">Stoklar yükleniyor...</p>}
        {stockState === "error" && <p role="alert">Stok raporu yüklenemedi. <button onClick={() => setStockRetry(stockRetry + 1)}>Tekrar dene</button></p>}
        {stockState === "ready" && (stock.length ? <ul className="stock-list">
          {stock.map((item) => <li key={item.id}><span>{item.name}</span><strong>{item.stock} adet</strong></li>)}
        </ul> : <p>Bu eşikte ürün bulunamadı.</p>)}
      </article>
    </div>
  </section>;
}
