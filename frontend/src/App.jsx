import { useEffect, useRef, useState } from "react";
import { productQuery } from "./productQuery.js";
import { useCart } from "./useCart.js";
import CartPanel from "./CartPanel.jsx";
import CheckoutPanel from "./CheckoutPanel.jsx";
import OrderConfirmation from "./OrderConfirmation.jsx";
import CustomerOrders from "./CustomerOrders.jsx";
import AccountPanel from "./AccountPanel.jsx";
import StoreFooter from "./StoreFooter.jsx";
import InfoPage from "./InfoPage.jsx";
import SupportWidget from "./SupportWidget.jsx";
import SupportDesk from "./SupportDesk.jsx";
import ProductAdmin from "./ProductAdmin.jsx";
import FavoritesPanel from "./FavoritesPanel.jsx";
import ProductDetail from "./ProductDetail.jsx";
import { productIdFromPath, productPath } from "./productRoute.js";
import { readFavorites, saveFavorites, toggleFavoriteIds } from "./favorites.js";
import { clearDemoProfile, readDemoProfile, saveDemoProfile } from "./demoProfile.js";
import { copyGuestOrders } from "./orderHistory.js";
import OrdersPanel from "./OrdersPanel.jsx";
import ReportsPanel from "./ReportsPanel.jsx";
import ProductArt from "./ProductArt.jsx";
import StoreHero from "./StoreHero.jsx";
import StoreIcon from "./StoreIcon.jsx";

const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
const PAGE_SIZE = 12;

function Brand() {
  return <span className="brand"><span className="brand-icon"><StoreIcon name="logo" size={25}/></span>
    <span>Mercek <small>STORE</small></span></span>;
}

function ProductCard({ product, categoryName, index, onAdd, disabled, inCart, favorite, onFavorite }) {
  return <article className="product-card">
    <div className={"product-art tone-" + (index % 4)}>
      <a className="product-art-link" href={productPath(product.id)} aria-label={product.name + " detayını aç"}><ProductArt name={product.name}/></a>
      <span className={"availability " + (product.stock > 0 ? "" : "unavailable")}>
        <i/> {product.stock > 0 ? "Stokta" : "Tükendi"}
      </span>
      <button className={"favorite-button " + (favorite ? "is-favorite" : "")} aria-pressed={favorite}
        aria-label={product.name + (favorite ? " favorilerden çıkar" : " favorilere ekle")}
        onClick={() => onFavorite(product.id)}><StoreIcon name="heart" size={19}/></button>
    </div>
    <div className="card-content">
      <div className="category-label">{categoryName || "Kategori"}</div>
      <h3><a className="product-name-link" href={productPath(product.id)}>{product.name}</a></h3>
      <p>{product.description || "Ürün açıklaması henüz eklenmedi."}</p>
      <div className="card-bottom">
        <strong>{money.format(Number(product.price))}</strong>
        <button className="add-button primary-button" disabled={disabled || product.stock <= inCart} onClick={() => onAdd(product.id)}>
          <StoreIcon name="plus" size={16}/>{product.stock <= inCart ? "Stok sınırı" : "Sepete ekle"}
        </button>
      </div>
    </div>
  </article>;
}

function AdminApp() {
  const [view, setView] = useState("reports");
  return <>
    <header className="topbar"><div className="shell header-inner">
      <div className="admin-brand"><Brand/><span className="admin-label">Yönetim</span></div>
      <nav className="header-nav" aria-label="Yönetim menüsü">
        <button className={view === "reports" ? "nav-active" : ""} onClick={() => setView("reports")}>Raporlar</button>
        <button className={view === "orders" ? "nav-active" : ""} onClick={() => setView("orders")}>Siparişler</button>
        <button className={view === "products" ? "nav-active" : ""} onClick={() => setView("products")}>Ürünler</button>
        <button className={view === "support" ? "nav-active" : ""} onClick={() => setView("support")}>Destek</button>
      </nav>
    </div></header>
    <main className="shell">{view === "reports" ? <ReportsPanel money={money}/> : view === "orders" ? <OrdersPanel money={money}/>
      : view === "products" ? <ProductAdmin money={money}/> : <SupportDesk/>}</main>
    <footer className="shell footer"><a href="/">Mağazaya dön</a></footer>
  </>;
}

function Storefront() {
  const [profileName, setProfileName] = useState(readDemoProfile);
  const [favoriteState, setFavoriteState] = useState(() => ({ name: profileName, ids: readFavorites(profileName) }));
  const favoriteIds = favoriteState.name === profileName ? favoriteState.ids : readFavorites(profileName);
  const cart = useCart(profileName);
  const [productId] = useState(() => productIdFromPath(window.location.pathname));
  const [view, setView] = useState(productId ? "product" : "catalog");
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
  const catalogRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/categories", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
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
    fetch("/api/products?" + productQuery({ search, category, sort, page, limit: PAGE_SIZE }), { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data) => { setProducts(data); setState("ready"); })
      .catch((error) => { if (error.name !== "AbortError") setState("error"); });
    return () => controller.abort();
  }, [search, category, sort, page, retry]);

  useEffect(() => {
    if (cart.orderId && view === "checkout") {
      setView("confirmation"); setRetry((value) => value + 1); window.scrollTo(0, 0);
    }
  }, [cart.orderId, view]);

  function navigate(next) {
    if (productIdFromPath(window.location.pathname)) window.history.replaceState(null, "", "/");
    cart.clearError();
    if (next === "checkout") cart.clearOrder();
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function enterProfile(name, copyOrders) {
    if (copyOrders) copyGuestOrders(name);
    setProfileName(saveDemoProfile(name));
    setFavoriteState({ name, ids: readFavorites(name) });
  }

  function leaveProfile() {
    clearDemoProfile();
    setProfileName("");
    setFavoriteState({ name: "", ids: readFavorites("") });
  }

  function toggleFavorite(id) {
    const ids = toggleFavoriteIds(favoriteIds, id);
    saveFavorites(ids, profileName);
    setFavoriteState({ name: profileName, ids });
  }

  function resetFilters() {
    setSearchInput(""); setSearch(""); setCategory(""); setSort("id"); setPage(1);
  }

  const categoryNames = new Map(categories.map((item) => [item.id, item.name]));
  const quantities = new Map((cart.cart?.items || []).map((item) => [item.product_id, item.quantity]));
  const count = [...quantities.values()].reduce((sum, quantity) => sum + quantity, 0);
  function renderProduct(product, index) {
    return <ProductCard key={product.id} product={product} index={index}
      categoryName={categoryNames.get(product.category_id)} onAdd={cart.add} disabled={cart.busy || cart.loading}
      inCart={quantities.get(product.id) || 0} favorite={favoriteIds.includes(product.id)} onFavorite={toggleFavorite}/>;
  }

  return <>
    <header className="topbar"><div className="shell header-inner">
      <button className="brand-button" onClick={() => navigate("catalog")} aria-label="Mercek Store ana sayfa"><Brand/></button>
      <nav className="header-nav" aria-label="Mağaza menüsü">
        <button className={view === "catalog" ? "nav-active" : ""} onClick={() => navigate("catalog")}>Mağaza</button>
        <button className={view === "orders" ? "nav-active" : ""} onClick={() => navigate("orders")}>Siparişlerim</button>
        <button className={view === "favorites" ? "nav-active" : ""} onClick={() => navigate("favorites")}>
          <StoreIcon name="heart"/> Favorilerim ({favoriteIds.length})
        </button>
        <button className={view === "account" ? "nav-active" : ""} onClick={() => navigate("account")}><StoreIcon name="user"/> Hesabım</button>
        <button className={"cart-nav " + (view === "cart" ? "nav-active" : "")} onClick={() => navigate("cart")}>
          <StoreIcon name="cart"/> Sepetim ({count})
        </button>
      </nav>
    </div></header>
    <main className="shell">
      {cart.error && <div className="cart-alert" role="alert">{cart.error} <button onClick={cart.clearError}>Kapat</button></div>}
      {view === "catalog" && <>
        <StoreHero onExplore={() => catalogRef.current?.scrollIntoView({ behavior: "smooth" })}/>
        <section className="catalog" ref={catalogRef} aria-labelledby="catalog-title">
          <div className="section-heading"><div><div className="section-kicker">ÜRÜN SEÇKİSİ</div><h2 id="catalog-title">Kataloğu keşfet</h2></div></div>
          <div className="category-tabs" aria-label="Kategoriler">
            <button className={!category ? "selected" : ""} onClick={() => { setCategory(""); setPage(1); }}>Tümü</button>
            {categories.map((item) => <button key={item.id} className={category === String(item.id) ? "selected" : ""}
              onClick={() => { setCategory(String(item.id)); setPage(1); }}>{item.name}</button>)}
          </div>
          {categoryError && <p className="notice">Kategoriler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></p>}
          <div className="filters">
            <label className="search-field"><StoreIcon name="search"/><input aria-label="Ürün ara" placeholder="Ürün ara..."
              value={searchInput} onChange={(event) => setSearchInput(event.target.value)}/></label>
            <select aria-label="Sıralama" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
              <option value="id">Önerilen sıralama</option>
              <option value="price_asc">Fiyat artan</option><option value="price_desc">Fiyat azalan</option>
              <option value="name_asc">Ada göre A-Z</option><option value="name_desc">Ada göre Z-A</option>
            </select>
          </div>
          {state === "loading" && <div className="message" role="status">Ürünler yükleniyor...</div>}
          {state === "error" && <div className="message" role="alert">Ürünler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></div>}
          {state === "ready" && !products.length && <div className="message"><h3>Ürün bulunamadı</h3>
            <button onClick={resetFilters}>Filtreleri temizle</button></div>}
          {state === "ready" && products.length > 0 && <div className="product-grid">
            {products.map(renderProduct)}
          </div>}
          {state === "ready" && (page > 1 || products.length === PAGE_SIZE) && <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>Önceki</button><span>Sayfa {page}</span>
            <button disabled={products.length < PAGE_SIZE} onClick={() => setPage(page + 1)}>Sonraki</button>
          </div>}
        </section>
      </>}
      {view === "cart" && <CartPanel cart={cart.cart} busy={cart.busy} loading={cart.loading}
        change={cart.change} onCheckout={() => navigate("checkout")} money={money} onCatalog={() => navigate("catalog")}/>}
      {view === "checkout" && <CheckoutPanel cart={cart.cart} money={money} busy={cart.busy}
        onBack={() => navigate("cart")} onConfirm={cart.checkout}/>}
      {view === "confirmation" && <OrderConfirmation orderId={cart.orderId} money={money} onCatalog={() => navigate("catalog")}/>}
      {view === "orders" && <CustomerOrders key={profileName} profileName={profileName} money={money} onCatalog={() => navigate("catalog")}/>}
      {view === "product" && <ProductDetail id={productId} categoryNames={categoryNames} money={money}
        favoriteIds={favoriteIds} onFavorite={toggleFavorite} onAdd={cart.add} inCart={quantities.get(productId) || 0}
        busy={cart.busy || cart.loading} onCatalog={() => navigate("catalog")}/>}
      {view === "favorites" && <FavoritesPanel ids={favoriteIds} renderProduct={renderProduct}
        onRemove={toggleFavorite} onCatalog={() => navigate("catalog")}/>}
      {view === "account" && <AccountPanel profileName={profileName} onEnter={enterProfile} onLeave={leaveProfile}
        onOrders={() => navigate("orders")} onCatalog={() => navigate("catalog")}/>}
    </main>
    <StoreFooter brand={<Brand/>}/>
    <SupportWidget key={profileName} profileName={profileName}/>
  </>;
}

export default function App() {
  if (window.location.pathname.startsWith("/bilgi/")) {
    return <InfoPage slug={window.location.pathname.split("/")[2]} brand={<Brand/>}/>;
  }
  return window.location.pathname.startsWith("/admin") ? <AdminApp/> : <Storefront/>;
}
