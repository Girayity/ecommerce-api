const KEY = "mercek-demo-profile";

export function normalizeName(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 60) : "";
}

export function readDemoProfile(storage) {
  try { return normalizeName((storage ?? globalThis.localStorage).getItem(KEY)); }
  catch { return ""; }
}

export function saveDemoProfile(value, storage) {
  const name = normalizeName(value);
  if (!name) return "";
  try { (storage ?? globalThis.localStorage).setItem(KEY, name); } catch { /* Storage may be unavailable. */ }
  return name;
}

export function clearDemoProfile(storage) {
  try { (storage ?? globalThis.localStorage).removeItem(KEY); } catch { /* Storage may be unavailable. */ }
}
