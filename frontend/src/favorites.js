const MAX_FAVORITES = 100;

function key(name) {
  return "mercek-favorites:" + (name || "").toLocaleLowerCase("tr-TR");
}

function validId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

export function readFavorites(name = "", storage) {
  try {
    const ids = JSON.parse((storage ?? globalThis.localStorage).getItem(key(name)) || "[]");
    return Array.isArray(ids) ? [...new Set(ids.filter(validId))].slice(0, MAX_FAVORITES) : [];
  } catch { return []; }
}

export function saveFavorites(ids, name = "", storage) {
  try { (storage ?? globalThis.localStorage).setItem(key(name), JSON.stringify(ids)); }
  catch { /* Storage may be unavailable. */ }
}

export function toggleFavoriteIds(ids, id) {
  if (!validId(id)) return ids;
  return ids.includes(id) ? ids.filter((item) => item !== id) : [id, ...ids].slice(0, MAX_FAVORITES);
}

export function toggleFavorite(id, name = "", storage) {
  const ids = toggleFavoriteIds(readFavorites(name, storage), id);
  saveFavorites(ids, name, storage);
  return ids;
}
