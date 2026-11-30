/**
 * Funções puras de filtragem e ordenação (sem DOM) para facilitar os testes.
 */

export function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function filterRestaurants(list, { search = "", category = "", maxPrice = 0, onlyFavorites = false, favorites = [] } = {}) {
  const term = normalize(search);
  return list.filter((r) => {
    if (term && !normalize(`${r.name} ${r.neighborhood} ${r.category}`).includes(term)) return false;
    if (category && r.category !== category) return false;
    if (maxPrice && r.price > maxPrice) return false;
    if (onlyFavorites && !favorites.includes(r.id)) return false;
    return true;
  });
}

export function sortRestaurants(list, by = "rating") {
  const copy = [...list];
  if (by === "name") return copy.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  if (by === "price") return copy.sort((a, b) => a.price - b.price || b.rating - a.rating);
  return copy.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name, "pt-BR"));
}

export function getCategories(list) {
  return [...new Set(list.map((r) => r.category))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function priceLabel(level) {
  return "$".repeat(Math.min(Math.max(level, 1), 3));
}

export function toggleFavorite(favorites, id) {
  return favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
}
