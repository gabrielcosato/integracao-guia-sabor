import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, filterRestaurants, sortRestaurants, getCategories, priceLabel, toggleFavorite } from "../src/js/lib/filters.js";

const data = [
  { id: 1, name: "Cantina da Nonna", category: "Italiana", price: 2, rating: 4.6, neighborhood: "Centro" },
  { id: 2, name: "Sushi Sakura", category: "Japonesa", price: 3, rating: 4.8, neighborhood: "Jardins" },
  { id: 3, name: "Boteco do Zé", category: "Bar", price: 1, rating: 4.2, neighborhood: "Vila Nova" },
];

test("normalize remove acentos e caixa", () => {
  assert.equal(normalize("  ZÉ Ação "), "ze acao");
  assert.equal(normalize(null), "");
});

test("filterRestaurants por busca ignora acentos", () => {
  assert.deepEqual(filterRestaurants(data, { search: "ze" }).map((r) => r.id), [3]);
});

test("filterRestaurants por categoria, preço e favoritos", () => {
  assert.equal(filterRestaurants(data, { category: "Bar" }).length, 1);
  assert.equal(filterRestaurants(data, { maxPrice: 2 }).length, 2);
  assert.deepEqual(filterRestaurants(data, { onlyFavorites: true, favorites: [2] }).map((r) => r.id), [2]);
});

test("filterRestaurants sem filtros retorna tudo", () => {
  assert.equal(filterRestaurants(data).length, 3);
});

test("sortRestaurants por nota, nome e preço sem mutar o original", () => {
  assert.equal(sortRestaurants(data, "rating")[0].id, 2);
  assert.equal(sortRestaurants(data, "name")[0].id, 3);
  assert.equal(sortRestaurants(data, "price")[0].id, 3);
  assert.equal(data[0].id, 1);
});

test("getCategories retorna únicas e ordenadas", () => {
  assert.deepEqual(getCategories([...data, data[0]]), ["Bar", "Italiana", "Japonesa"]);
});

test("priceLabel limita entre 1 e 3", () => {
  assert.equal(priceLabel(2), "$$");
  assert.equal(priceLabel(9), "$$$");
  assert.equal(priceLabel(0), "$");
});

test("toggleFavorite adiciona e remove", () => {
  assert.deepEqual(toggleFavorite([], 1), [1]);
  assert.deepEqual(toggleFavorite([1, 2], 1), [2]);
});
