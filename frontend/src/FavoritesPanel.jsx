import { useEffect, useState } from "react";
import { apiRequest } from "./cartApi.js";

export default function FavoritesPanel({ ids, renderProduct, onCatalog, onRemove }) {
  const [products, setProducts] = useState([]);
  const [missing, setMissing] = useState([]);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!ids.length) { setProducts([]); setMissing([]); setState("ready"); return; }
    const controller = new AbortController();
    setState("loading");
    Promise.allSettled(ids.map((id) => apiRequest("/api/products/" + id, { signal: controller.signal })))
      .then((results) => {
        if (controller.signal.aborted) return;
        setProducts(results.filter((item) => item.status === "fulfilled").map((item) => item.value));
        setMissing(ids.filter((_, index) => results[index].status === "rejected" && results[index].reason?.status === 404));
        setState(results.some((item) => item.status === "rejected" && item.reason?.status !== 404) ? "partial" : "ready");
      });
    return () => controller.abort();
  }, [ids, retry]);

  return <section className="catalog favorites-page" aria-labelledby="favorites-title">
    <div className="section-kicker">KİŞİSEL LİSTEN</div>
    <h1 id="favorites-title">Favorilerim</h1>
    <p className="muted">Kaydettiğin ürünleri burada bulabilirsin.</p>
    {state === "loading" && <div className="message" role="status">Favoriler yükleniyor...</div>}
    {state === "partial" && <div className="message" role="alert">Bazı ürünler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
    {state === "ready" && !products.length && !missing.length && <div className="message">
      <h2>Henüz favorin yok</h2><p>Ürün kartlarındaki kalbe dokunarak ürün kaydedebilirsin.</p>
      <button className="primary-button" onClick={onCatalog}>Mağazaya git</button>
    </div>}
    {state !== "loading" && missing.map((id) => <p className="notice" key={id}>
      Ürün #{id} artık bulunmuyor. <button onClick={() => onRemove(id)}>Listeden kaldır</button>
    </p>)}
    {state !== "loading" && <div className="product-grid">{products.map(renderProduct)}</div>}
  </section>;
}
