import { useEffect, useState } from "react";
import { productQuery } from "./productQuery.js";
import { useCart } from "./useCart.js";
import CartPanel from "./CartPanel.jsx";
import OrdersPanel from "./OrdersPanel.jsx";
import ReportsPanel from "./ReportsPanel.jsx";

const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
const PAGE_SIZE = 12;

function Icon({ name, size = 20 }) {
  const paths = {
    box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function ProductCard({ product, categoryName, index, onAdd, disabled, inCart }) {
  return (
    <article className="product-card">
      <div className={"product-art tone-" + (index % 4)}>
        <span className="art-ring" />
        <Icon name="box" size={62} />
      </div>
      <div className="card-content">
        <div className="category-label">{categoryName || "Kategori"}</div>
        <h3>{product.name}</h3>
        <p>{product.description || "Ürün açıklaması henüz eklenmedi."}</p>
        <div className="card-bottom">
          <strong>{money.format(Number(product.price))}</strong>
          <span className={product.stock > 0 ? "stock" : "stock empty"}>{product.stock > 0 ? "Stokta " + product.stock : "Tükendi"}</span>
        </div>
        <button className="primary-button add-button" disabled={disabled || product.stock <= inCart} onClick={() => onAdd(product.id)}>
          {product.stock <= inCart ? "Stok sınırına ulaşıldı" : "Sepete ekle"}
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const cart = useCart();
  const [view, setView] = useState("catalog");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("id");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/categories", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Kategori isteği başarısız");
        return response.json();
      })
      .then((data) => { setCategories(data); setCategoryError(false); })
      .catch((error) => { if (error.name !== "AbortError") setCategoryError(true); });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    const query = productQuery({ search, category, sort, page, limit: PAGE_SIZE });
    fetch("/api/products?" + query, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Ürün isteği başarısız");
        return response.json();
      })
      .then((data) => { setProducts(data); setState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setState("error"); });
    return () => controller.abort();
  }, [search, category, sort, page, retry]);

  function resetFilters() {
    setSearchInput(""); setSearch(""); setCategory(""); setSort("id"); setPage(1);
  }

  const categoryNames = new Map(categories.map((item) => [item.id, item.name]));
  const cartQuantities = new Map((cart.cart?.items || []).map((item) => [item.product_id, item.quantity]));
  const cartCount = [...cartQuantities.values()].reduce((sum, quantity) => sum + quantity, 0);
  return (
    <>
      <header className="topbar">
        <div className="shell header-inner">
          <div className="brand"><span className="brand-icon"><Icon name="box" size={25}/></span> Mercek Store</div>
          <nav className="header-nav" aria-label="Ana menü">
            <button className={view === "catalog" ? "nav-active" : ""} onClick={() => setView("catalog")}><Icon name="grid" size={16}/> Katalog</button>
            <button className={view === "cart" ? "nav-active" : ""} onClick={() => setView("cart")}>Sepetim ({cartCount})</button>
            <button className={view === "orders" ? "nav-active" : ""} onClick={() => { setSelectedOrderId(null); setView("orders"); }}>Siparişler</button>
            <button className={view === "reports" ? "nav-active" : ""} onClick={() => setView("reports")}>Raporlar</button>
          </nav>
        </div>
      </header>
      <main className="shell">
        {cart.error && <div className="cart-alert" role="alert">{cart.error} <button onClick={cart.clearError}>Kapat</button></div>}
        {cart.orderId && <div className="cart-alert success" role="status">Sipariş oluşturuldu. Sipariş numarası #{cart.orderId}
          <button onClick={() => { setSelectedOrderId(cart.orderId); setView("orders"); }}>Siparişi gör</button>
        </div>}
        {view === "catalog" ? <>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> E-TİCARET KATALOĞU</div>
            <h1>Ürünleri keşfet</h1>
            <p>Kategorilere göz at, ürünleri ara ve stok durumlarını incele.</p>
          </div>
          <div className="hero-graphic" aria-hidden="true"><div className="graphic-orbit orbit-one"/><div className="graphic-orbit orbit-two"/><div className="graphic-box"><Icon name="box" size={85}/></div></div>
        </section>
        <section className="catalog" aria-labelledby="catalog-title">
          <div className="section-heading"><div><div className="section-kicker">KATALOG</div><h2 id="catalog-title">Ürün listesi</h2></div></div>
          <div className="filters">
            <label className="search-field"><Icon name="search"/><input aria-label="Ürün ara" placeholder="Ürün ara..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} /></label>
            <select aria-label="Kategori" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
              <option value="">Tüm kategoriler</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <select aria-label="Sıralama" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="id">Varsayılan sıralama</option>
              <option value="price_asc">Fiyat artan</option>
              <option value="price_desc">Fiyat azalan</option>
              <option value="name_asc">Ada göre A-Z</option>
              <option value="name_desc">Ada göre Z-A</option>
            </select>
          </div>
          {categoryError && <p className="notice">Kategoriler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></p>}
          {state === "loading" && <div className="message" role="status">Ürünler yükleniyor...</div>}
          {state === "error" && <div className="message" role="alert"><h3>API’ye bağlanılamadı</h3><p>FastAPI uygulamasının çalıştığını kontrol et.</p><button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
          {state === "ready" && products.length === 0 && <div className="message"><h3>Ürün bulunamadı</h3><p>Filtreleri değiştir veya API’ye ürün ekle.</p><button onClick={resetFilters}>Filtreleri temizle</button></div>}
          {state === "ready" && products.length > 0 && <>
            <div className="product-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} categoryName={categoryNames.get(product.category_id)} index={index}
              onAdd={cart.add} disabled={cart.busy || cart.loading} inCart={cartQuantities.get(product.id) || 0}/>)}</div>
          </>}
          {state === "ready" && (page > 1 || products.length === PAGE_SIZE) && <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>Önceki</button>
            <span>Sayfa {page}</span>
            <button disabled={products.length < PAGE_SIZE} onClick={() => setPage(page + 1)}>Sonraki <Icon name="arrow" size={15}/></button>
          </div>}
        </section>
        </> : view === "cart" ? <CartPanel cart={cart.cart} busy={cart.busy} loading={cart.loading}
          change={cart.change} checkout={cart.checkout} money={money} onCatalog={() => setView("catalog")}/> :
          view === "orders" ? <OrdersPanel money={money} initialOrderId={selectedOrderId}/> : <ReportsPanel money={money}/>}
      </main>
      <footer className="shell footer">Mercek Store <span>·</span> Ürün yönetimi</footer>
    </>
  );
}
