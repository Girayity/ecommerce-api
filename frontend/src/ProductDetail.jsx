import { useEffect, useState } from "react";
import { apiRequest } from "./cartApi.js";
import ProductArt from "./ProductArt.jsx";
import StoreIcon from "./StoreIcon.jsx";

export default function ProductDetail({ id, categoryNames, money, favoriteIds, onFavorite, onAdd, inCart, busy, onCatalog }) {
  const [product, setProduct] = useState(null);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    apiRequest("/api/products/" + id, { signal: controller.signal })
      .then((data) => { setProduct(data); setState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setState(error.status === 404 ? "missing" : "error"); });
    return () => controller.abort();
  }, [id, retry]);

  const favorite = product && favoriteIds.includes(product.id);
  return <section className="product-detail">
    <button className="text-button" onClick={onCatalog}>← Kataloğa dön</button>
    {state === "loading" && <div className="message" role="status">Ürün yükleniyor...</div>}
    {state === "missing" && <div className="message"><h2>Ürün bulunamadı</h2><p>Bu ürün kaldırılmış olabilir.</p></div>}
    {state === "error" && <div className="message" role="alert">Ürün yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
    {state === "ready" && product && <div className="product-detail-grid">
      <div className="detail-art"><ProductArt name={product.name}/></div>
      <div className="detail-product-info">
        <div className="section-kicker">{categoryNames.get(product.category_id) || "ÜRÜN"}</div>
        <h1>{product.name}</h1>
        <p className="detail-description">{product.description || "Ürün açıklaması henüz eklenmedi."}</p>
        <strong className="detail-price">{money.format(Number(product.price))}</strong>
        <p className="detail-stock">{product.stock > 0 ? `Stokta ${product.stock} adet` : "Stokta yok"}</p>
        <div className="detail-actions">
          <button className="primary-button" disabled={busy || product.stock <= inCart} onClick={() => onAdd(product.id)}>
            <StoreIcon name="cart"/> {product.stock <= inCart ? "Stok sınırı" : "Sepete ekle"}
          </button>
          <button aria-pressed={Boolean(favorite)} onClick={() => onFavorite(product.id)}>
            <StoreIcon name="heart"/> {favorite ? "Favoriden çıkar" : "Favoriye ekle"}
          </button>
        </div>
      </div>
    </div>}
  </section>;
}
