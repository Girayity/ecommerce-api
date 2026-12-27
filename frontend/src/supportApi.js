import { apiRequest } from "./cartApi.js";

export function createThread(name, fetcher = fetch) {
  return apiRequest("/api/support/threads", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name || "Misafir" }),
  }, fetcher);
}

export function getThread(id, fetcher = fetch) {
  return apiRequest("/api/support/threads/" + id, {}, fetcher);
}

export function listThreads(fetcher = fetch) {
  return apiRequest("/api/support/threads", {}, fetcher);
}

export function sendSupportMessage(id, body, reply = false, fetcher = fetch) {
  return apiRequest(`/api/support/threads/${id}/${reply ? "replies" : "messages"}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }),
  }, fetcher);
}

function threadKey(name) {
  return "mercek-support-thread:" + (name || "misafir").toLocaleLowerCase("tr-TR");
}

export function readThreadId(name) {
  try {
    const id = Number(localStorage.getItem(threadKey(name)));
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch { return null; }
}

export function saveThreadId(name, id) {
  try { localStorage.setItem(threadKey(name), String(id)); } catch { /* Storage may be unavailable. */ }
}

export function forgetThreadId(name) {
  try { localStorage.removeItem(threadKey(name)); } catch { /* Storage may be unavailable. */ }
}
