import { useEffect, useState } from "react";
import { apiRequest } from "./cartApi.js";
import { productQuery } from "./productQuery.js";
import { productFormData, saveProduct } from "./productAdmin.js";

const LIMIT = 10;
const emptyForm = { name: "", description: "", price: "", stock: "0", category_id: "" };

function ProductForm({ product, categories, onSave, onCancel }) {
  const [form, setForm] = useState(() => product ? {
    name: product.name, description: product.description || "", price: String(product.price),
    stock: String(product.stock), category_id: String(product.category_id),
  } : { ...emptyForm, category_id: categories[0] ? String(categories[0].id) : "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    try {
      const data = productFormData(form);
      setBusy(true);
      onSave(await saveProduct(data, product?.id));
    } catch (err) { setError(err.message || "Ürün kaydedilemedi."); }
    finally { setBusy(false); }
  }
  return <form className="admin-product-form checkout-card" onSubmit={submit}>
    <h3>{product ? "Ürünü düzenle" : "Yeni ürün"}</h3>
    <label>Ürün adı<input {...field("name")} required maxLength={200}/></label>
    <label>Açıklama<textarea {...field("description")} maxLength={500} rows={3}/></label>
    <div className="admin-form-row">
      <label>Fiyat (₺)<input {...field("price")} required inputMode="decimal" placeholder="125.50"/></label>
      <label>Stok<input {...field("stock")} required type="number" min="0" step="1"/></label>
      <label>Kategori<select {...field("category_id")} required>
        <option value="">Kategori seç</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select></label>
    </div>
    {error && <p className="support-error" role="alert">{error}</p>}
    <div className="detail-actions"><button className="primary-button" disabled={busy}>{busy ? "Kaydediliyor..." : "Ürünü kaydet"}</button>
      <button type="button" onClick={onCancel} disabled={busy}>Vazgeç</button></div>
  </form>;
}

export default function ProductAdmin({ money }) {
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState(false);
  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [state, setState] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiRequest("/api/categories", { signal: controller.signal }).then(setCategories)
      .catch((err) => { if (err.name !== "AbortError") setCategoryError(true); });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    apiRequest("/api/products?" + productQuery({ search, page, limit: LIMIT }), { signal: controller.signal })
      .then((data) => { setProducts(data); setState("ready"); })
      .catch((err) => { if (err.name !== "AbortError") setState("error"); });
    return () => controller.abort();
  }, [search, page, retry]);

  function saved(product) {
    setEditor(null); setNotice("Ürün kaydedildi.");
    setSearchInput(product.name); setSearch(product.name); setPage(1); setRetry((value) => value + 1);
  }

  return <section className="catalog">
    <div className="section-kicker">ÜRÜN YÖNETİMİ</div>
    <div className="detail-heading"><h2>Ürünler ve stok</h2>
      <button className="primary-button" onClick={() => { setEditor("new"); setNotice(""); }}>Yeni ürün ekle</button></div>
    {notice && <p role="status" className="admin-notice">{notice}</p>}
    {categoryError && <p role="alert">Kategoriler yüklenemedi. <button onClick={() => { setCategoryError(false); setRetry(retry + 1); }}>Tekrar dene</button></p>}
    {editor && <ProductForm key={editor === "new" ? "new" : editor.id} product={editor === "new" ? null : editor}
      categories={categories} onSave={saved} onCancel={() => setEditor(null)}/>}
    <form className="filters" onSubmit={(event) => { event.preventDefault(); setSearch(searchInput.trim()); setPage(1); setRetry(retry + 1); }}>
      <label className="search-field"><input aria-label="Yönetimde ürün ara" placeholder="Ürün ara..." value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}/></label>
      <button>Ara</button>
    </form>
    {state === "loading" && <p role="status">Ürünler yükleniyor...</p>}
    {state === "error" && <p role="alert">Ürünler yüklenemedi. <button onClick={() => setRetry(retry + 1)}>Tekrar dene</button></p>}
    {state === "ready" && !products.length && <div className="message">Ürün bulunamadı.</div>}
    {state === "ready" && <div className="admin-product-list">{products.map((product) => <article className="admin-product-row" key={product.id}>
      <div><strong>{product.name}</strong><small>{categories.find((item) => item.id === product.category_id)?.name || "Kategori"}</small></div>
      <span>{money.format(Number(product.price))}</span><span>Stok {product.stock}</span>
      <button onClick={() => { setEditor(product); setNotice(""); window.scrollTo(0, 0); }}>Düzenle</button>
    </article>)}</div>}
    {state === "ready" && (page > 1 || products.length === LIMIT) && <div className="pagination">
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Önceki</button><span>Sayfa {page}</span>
      <button disabled={products.length < LIMIT} onClick={() => setPage(page + 1)}>Sonraki</button></div>}
  </section>;
}
