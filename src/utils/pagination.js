export function getPagination(query) {
  const limit = Math.min(parseInt(query.limit) || 10, 100);
  const page = Math.max(parseInt(query.page) || 1, 1);
  const offset = (page - 1) * limit;
  return { limit, offset, page };
}
