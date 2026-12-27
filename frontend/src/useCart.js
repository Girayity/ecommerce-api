import { useEffect, useRef, useState } from "react";
import { checkoutCart, createCart, getCart, removeCartItem, setItemQuantity } from "./cartApi.js";
import { rememberOrder } from "./orderHistory.js";

const STORAGE_KEY = "mercek-cart-id";

function readId() {
  try {
    const id = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch { return null; }
}

function rememberId(id) {
  try { localStorage.setItem(STORAGE_KEY, String(id)); } catch { /* Storage may be unavailable. */ }
}

function forgetId() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
}

export function useCart(profileName = "") {
  const [savedId] = useState(readId);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(Boolean(savedId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState(null);
  const lock = useRef(false);

  useEffect(() => {
    if (!savedId) return;
    let active = true;
    getCart(savedId)
      .then((data) => { if (active) setCart(data); })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) forgetId();
        else setError(err.message || "Sepet yüklenemedi.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [savedId]);

  async function run(action) {
    if (lock.current || loading) return;
    lock.current = true;
    setBusy(true); setError(""); setOrderId(null);
    try { await action(); }
    catch (err) { setError(err.message || "İşlem tamamlanamadı."); }
    finally { lock.current = false; setBusy(false); }
  }

  function add(productId) {
    return run(async () => {
      let current = cart;
      if (!current) {
        current = await createCart();
        rememberId(current.id);
        setCart(current);
      }
      const quantity = (current.items.find((item) => item.product_id === productId)?.quantity || 0) + 1;
      setCart(await setItemQuantity(current.id, productId, quantity));
    });
  }

  function change(productId, quantity) {
    return run(async () => {
      if (!cart) return;
      if (quantity <= 0) {
        await removeCartItem(cart.id, productId);
        setCart(await getCart(cart.id));
      } else {
        setCart(await setItemQuantity(cart.id, productId, quantity));
      }
    });
  }

  function checkout(paymentMethod) {
    return run(async () => {
      if (!cart || !cart.items.length) return;
      const order = await checkoutCart(cart.id, fetch, paymentMethod);
      rememberOrder(order.id, undefined, profileName);
      setCart({ id: cart.id, items: [], total: "0.00" });
      setOrderId(order.id);
    });
  }

  return { cart, loading, busy, error, orderId, add, change, checkout,
    clearError: () => setError(""), clearOrder: () => setOrderId(null) };
}
