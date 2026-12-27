import { useEffect, useState } from "react";
import { apiRequest } from "./cartApi.js";

export default function CartPanel({ cart, busy, loading, change, onCheckout, money, onCatalog }) {
  const [products, setProducts] = useState({});
  const items = cart?.items;

  useEffect(() => {
    if (!items?.length) return;
    const controller = new AbortController();
    Promise.all(items.map(async (item) => {
      try {
        return await apiRequest("/api/products/" + item.product_id, { signal: controller.signal });
      } catch { return null; }
    })).then((rows) => {
      if (!controller.signal.aborted) {
        setProducts(Object.fromEntries(rows.filter(Boolean).map((product) => [product.id, product])));
      }
    });
    return () => controller.abort();
  }, [items]);

  return (
    <section className="catalog cart-panel" aria-labelledby="cart-title">
      <div className="section-kicker">ALIŞVERİŞ</div>
      <h2 id="cart-title">Sepetim</h2>
      {loading ? <div className="message" role="status">Sepet yükleniyor...</div> :
        !items?.length ? <div className="message"><h3>Sepetin boş</h3><button onClick={onCatalog}>Kataloğa dön</button></div> :
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const product = products[item.product_id];
              return <article className="cart-row" key={item.product_id}>
                <div className="cart-item-info">
                  <h3>{product?.name || "Ürün #" + item.product_id}</h3>
                  <span>{money.format(Number(item.unit_price))} / adet</span>
                </div>
                <div className="quantity-controls">
                  <button aria-label="Miktarı azalt" disabled={busy} onClick={() => change(item.product_id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button aria-label="Miktarı artır" disabled={busy || (product && item.quantity >= product.stock)} onClick={() => change(item.product_id, item.quantity + 1)}>+</button>
                </div>
                <strong>{money.format(Number(item.line_total))}</strong>
                <button disabled={busy} onClick={() => change(item.product_id, 0)}>Kaldır</button>
              </article>;
            })}
          </div>
          <aside className="cart-summary">
            <h3>Sipariş özeti</h3>
            <div className="summary-total"><span>Toplam</span><strong>{money.format(Number(cart.total))}</strong></div>
            <button className="primary-button" disabled={busy} onClick={onCheckout}>Ödemeye geç</button>
            <button disabled={busy} onClick={onCatalog}>Alışverişe devam et</button>
          </aside>
        </div>}
    </section>
  );
}
