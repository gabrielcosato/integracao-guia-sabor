import { filterRestaurants, sortRestaurants, getCategories, priceLabel, toggleFavorite } from "./lib/filters.js";

const STORAGE_KEY = "guia:favorites";
const state = { restaurants: [], favorites: loadFavorites() };

const $ = (id) => document.getElementById(id);

function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.favorites));
  } catch {
    /* localStorage indisponível: ignora */
  }
}

function createCard(r) {
  const isFav = state.favorites.includes(r.id);
  const card = document.createElement("article");
  card.className = "card";

  const title = document.createElement("h3");
  title.textContent = r.name;

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = `${r.category} · ${r.neighborhood} · ${priceLabel(r.price)} · ★ ${r.rating.toFixed(1)}`;

  const desc = document.createElement("p");
  desc.textContent = r.description;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "fav" + (isFav ? " active" : "");
  btn.dataset.id = String(r.id);
  btn.setAttribute("aria-pressed", String(isFav));
  btn.textContent = isFav ? "♥ Favorito" : "♡ Favoritar";

  card.append(title, meta, desc, btn);
  return card;
}

function render() {
  const list = sortRestaurants(
    filterRestaurants(state.restaurants, {
      search: $("search").value,
      category: $("category").value,
      maxPrice: Number($("price").value),
      onlyFavorites: $("only-fav").checked,
      favorites: state.favorites,
    }),
    $("sort").value,
  );

  const container = $("results");
  container.replaceChildren(...list.map(createCard));
  $("count").textContent = `${list.length} resultado(s)`;
  $("empty").hidden = list.length > 0;
}

function fillCategories() {
  const select = $("category");
  for (const c of getCategories(state.restaurants)) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.append(opt);
  }
}

async function init() {
  try {
    const res = await fetch("./data/restaurants.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.restaurants = await res.json();
  } catch (err) {
    $("error").hidden = false;
    console.error("Falha ao carregar dados", err);
    return;
  }

  fillCategories();
  for (const id of ["search", "category", "price", "sort", "only-fav"]) {
    $(id).addEventListener("input", render);
  }
  $("results").addEventListener("click", (e) => {
    const btn = e.target.closest("button.fav");
    if (!btn) return;
    state.favorites = toggleFavorite(state.favorites, Number(btn.dataset.id));
    saveFavorites();
    render();
  });
  render();
}

await init();
