const KEY = "mercek-order-history";
const MAX_ORDERS = 100;

function historyKey(profileName) {
  return profileName ? KEY + ":" + profileName.toLocaleLowerCase("tr-TR") : KEY;
}

function validId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

export function readOrderHistory(storage, profileName = "") {
  try {
    const values = JSON.parse((storage ?? globalThis.localStorage).getItem(historyKey(profileName)) || "[]");
    return Array.isArray(values) ? [...new Set(values.filter(validId))].slice(0, MAX_ORDERS) : [];
  } catch { return []; }
}

export function rememberOrder(id, storage, profileName = "") {
  if (!validId(id)) return;
  try {
    const target = storage ?? globalThis.localStorage;
    const ids = [id, ...readOrderHistory(target, profileName).filter((item) => item !== id)];
    target.setItem(historyKey(profileName), JSON.stringify(ids.slice(0, MAX_ORDERS)));
  } catch { /* Storage may be unavailable. */ }
}

export function copyGuestOrders(profileName, storage) {
  if (!profileName) return;
  const existing = readOrderHistory(storage, profileName);
  const guest = readOrderHistory(storage);
  [...existing, ...guest.filter((id) => !existing.includes(id))].reverse()
    .forEach((id) => rememberOrder(id, storage, profileName));
}
