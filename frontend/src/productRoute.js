export function productPath(id) {
  return "/urun/" + id;
}

export function productIdFromPath(path) {
  const match = /^\/urun\/([1-9]\d*)\/?$/.exec(path);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) ? id : null;
}
