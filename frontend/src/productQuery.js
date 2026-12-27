export function productQuery({ search = "", category = "", sort = "id", page = 1, limit = 12 } = {}) {
  const params = new URLSearchParams({ sort, page: String(page), limit: String(limit) });
  if (search.trim()) params.set("search", search.trim());
  if (category) params.set("category_id", category);
  return params.toString();
}
