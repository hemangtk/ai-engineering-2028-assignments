import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseRamGB, searchProduct, filterProducts, checkStock, calculateCombinedPrice, normalizeCategory, BusinessRuleError,
} from "../src/catalog.js";
import { products } from "../src/data.js";

const names = (r) => r.products.map((p) => p.name);

test("parseRamGB parses '16GB' variants and returns null when missing", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB(" 8 gb "), 8);
  assert.equal(parseRamGB("16"), 16);
  assert.equal(parseRamGB(undefined), null);
  assert.equal(parseRamGB("lots"), null);
});

test("search_product: exact, case-insensitive, partial and unknown", () => {
  const mac = searchProduct("MacBook Air");
  assert.equal(mac.found, true);
  assert.equal(mac.products[0].price, 90000);
  assert.equal(searchProduct("  macbook   air ").products[0].name, "MacBook Air");
  assert.equal(searchProduct("vivobook").products[0].name, "ASUS Vivobook");
  assert.equal(searchProduct("ASUS Vivobook 15 X1504").products[0].name, "ASUS Vivobook");
  const none = searchProduct("ThinkPad X1");
  assert.equal(none.found, false);
  assert.ok(none.availableProducts.includes("Lenovo IdeaPad"));
});

test("filter: laptops <= 60000 -> Lenovo, ASUS, Dell (maxPrice inclusive) with stock disclosed", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(names(r), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  const dell = r.products.find((p) => p.name === "Dell Inspiron");
  assert.equal(dell.price, 60000); // equal to budget -> included
  assert.equal(dell.inStock, false);
  assert.equal(dell.purchasable, false);
  assert.equal(r.inStockCount, 2);
  assert.deepEqual(names(filterProducts({ category: "laptop", maxPrice: 59999 })), ["Lenovo IdeaPad", "ASUS Vivobook"]);
});

test("filter: 16GB within 60000 -> ASUS (in stock) + Dell (out of stock); inStockOnly -> ASUS only", () => {
  assert.deepEqual(names(filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 })), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(names(filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16, inStockOnly: true })), ["ASUS Vivobook"]);
});

test("filter: accessories without RAM are excluded when minRamGB is set, included otherwise", () => {
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  assert.deepEqual(names(filterProducts({ category: "accessories" })), ["Logitech Mouse", "Mechanical Keyboard"]);
});

test("filter: unavailable RAM requirement, zero budget, aliases and unknown category", () => {
  assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).count, 0);
  assert.equal(filterProducts({ category: "laptop", maxPrice: 0 }).count, 0);
  assert.equal(normalizeCategory("Laptops"), "laptop");
  assert.equal(filterProducts({ category: "Laptops", maxPrice: 45000 }).products[0].name, "Lenovo IdeaPad");
  const unknown = filterProducts({ category: "phones" });
  assert.equal(unknown.count, 0);
  assert.deepEqual(unknown.availableCategories, ["laptop", "accessories"]);
  assert.throws(() => filterProducts({ category: "laptop", maxPrice: -1 }), BusinessRuleError);
  assert.throws(() => filterProducts({ category: "laptop", maxPrice: Infinity }), BusinessRuleError);
  assert.throws(() => filterProducts({ category: "laptop", minRamGB: 0 }), BusinessRuleError);
});

test("check_stock: Dell Inspiron is out of stock; unknown product not found", () => {
  const dell = checkStock("Dell Inspiron");
  assert.equal(dell.results[0].inStock, false);
  assert.equal(dell.results[0].stock, 0);
  assert.equal(checkStock("ASUS Vivobook").results[0].stock, 5);
  assert.equal(checkStock("iPhone").found, false);
});

test("combined price (bonus): totals, budget check, stock issues and invalid selections", () => {
  const ok = calculateCombinedPrice({ items: [{ productName: "ASUS Vivobook" }, { productName: "Logitech Mouse", quantity: 2 }], budget: 60000 });
  assert.equal(ok.total, 58000);
  assert.equal(ok.withinBudget, true);
  assert.equal(ok.remaining, 2000);
  const over = calculateCombinedPrice({ items: [{ productName: "ASUS Vivobook" }, { productName: "Mechanical Keyboard" }, { productName: "Logitech Mouse" }], budget: 60000 });
  assert.equal(over.total, 60000);
  assert.equal(over.withinBudget, true); // equal to budget fits
  const over2 = calculateCombinedPrice({ items: [{ productName: "Dell Inspiron" }, { productName: "Logitech Mouse" }], budget: 60000 });
  assert.equal(over2.exceedsBy, 1500);
  assert.equal(over2.allPurchasable, false);
  assert.equal(over2.items[0].stockIssue, "out of stock");
  assert.equal(calculateCombinedPrice({ items: [{ productName: "MacBook Air", quantity: 4 }] }).items[0].stockIssue, "only 3 in stock");
  const bad = calculateCombinedPrice({ items: [{ productName: "Pixel" }] });
  assert.equal(bad.ok, false);
  assert.equal(bad.total, undefined);
});

test("catalogue data is frozen", () => {
  assert.throws(() => { products[0].price = 1; });
});
