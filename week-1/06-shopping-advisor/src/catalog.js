import { products as defaultProducts, CURRENCY } from "./data.js";

/**
 * Deterministic store business logic (no AI). Filtering, stock rules and
 * arithmetic live here; the model only explains and recommends.
 */

export function formatINR(amount) {
  const sign = amount < 0 ? "-" : "";
  return `${sign}${CURRENCY} ${Math.abs(amount).toLocaleString("en-IN")}`;
}

export function normalizeName(value) {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

/** "16GB" / "16 gb" / "16" -> 16; missing or unparsable -> null (never 0). */
export function parseRamGB(ram) {
  if (ram === undefined || ram === null) return null;
  const match = String(ram).trim().match(/^(\d+(?:\.\d+)?)\s*(gb)?$/i);
  return match ? Number(match[1]) : null;
}

const CATEGORY_ALIASES = Object.freeze({
  laptops: "laptop",
  notebook: "laptop",
  notebooks: "laptop",
  accessory: "accessories",
});

export function normalizeCategory(category) {
  const n = normalizeName(category);
  return CATEGORY_ALIASES[n] ?? n;
}

/** Public view of a product with explicit availability flags. */
export function toProductView(p) {
  const inStock = p.stock > 0;
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    formattedPrice: formatINR(p.price),
    ram: p.ram ?? null,
    ramGB: parseRamGB(p.ram),
    stock: p.stock,
    inStock,
    availability: inStock ? "in stock" : "out of stock - NOT available to purchase now",
    purchasable: inStock,
  };
}

/** Exact (normalised) name match first; otherwise substring match either way. */
export function findProducts(productName, catalog = defaultProducts) {
  const q = normalizeName(productName);
  if (!q) return [];
  const exact = catalog.filter((p) => normalizeName(p.name) === q);
  if (exact.length) return exact;
  return catalog.filter((p) => {
    const n = normalizeName(p.name);
    return n.includes(q) || q.includes(n);
  });
}

export function searchProduct(productName, catalog = defaultProducts) {
  const matches = findProducts(productName, catalog);
  if (matches.length === 0) {
    return {
      found: false,
      query: productName,
      message: `No product named "${productName}" in the store catalogue.`,
      availableProducts: catalog.map((p) => p.name),
    };
  }
  return { found: true, ambiguous: matches.length > 1, products: matches.map(toProductView) };
}

export function checkStock(productName, catalog = defaultProducts) {
  const matches = findProducts(productName, catalog);
  if (matches.length === 0) {
    return { found: false, query: productName, message: `No product named "${productName}" in the store catalogue.` };
  }
  return {
    found: true,
    ambiguous: matches.length > 1,
    results: matches.map((p) => {
      const v = toProductView(p);
      return { name: v.name, stock: v.stock, inStock: v.inStock, availability: v.availability, purchasable: v.purchasable };
    }),
  };
}

export class BusinessRuleError extends Error {}

/**
 * category (required), maxPrice (inclusive, optional), minRamGB (optional;
 * products WITHOUT a RAM value are excluded when it is set), inStockOnly
 * (optional). Out-of-stock items are returned with stock metadata unless
 * inStockOnly is true, so the agent can disclose them honestly.
 */
export function filterProducts({ category, maxPrice, minRamGB, inStockOnly = false }, catalog = defaultProducts) {
  if (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new BusinessRuleError("maxPrice must be a non-negative finite number");
  }
  if (minRamGB !== undefined && (!Number.isFinite(minRamGB) || minRamGB <= 0)) {
    throw new BusinessRuleError("minRamGB must be a positive number");
  }
  const wanted = normalizeCategory(category);
  const knownCategories = [...new Set(catalog.map((p) => p.category))];
  if (!knownCategories.includes(wanted)) {
    return { category: wanted, count: 0, products: [], message: `Unknown category "${category}".`, availableCategories: knownCategories };
  }
  const matches = catalog.filter((p) => {
    if (p.category !== wanted) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false; // inclusive: price === maxPrice passes
    if (minRamGB !== undefined) {
      const ram = parseRamGB(p.ram);
      if (ram === null || ram < minRamGB) return false;
    }
    if (inStockOnly && p.stock <= 0) return false;
    return true;
  });
  const views = matches.map(toProductView);
  return {
    category: wanted,
    filters: { maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null, inStockOnly },
    count: views.length,
    inStockCount: views.filter((v) => v.inStock).length,
    products: views,
    ...(views.length === 0 ? { message: "No products matched these filters." } : {}),
  };
}

/**
 * BONUS: combined price of selected products x quantities, checked against an
 * optional budget. Unknown / ambiguous names are rejected (no partial totals).
 */
export function calculateCombinedPrice({ items, budget }, catalog = defaultProducts) {
  const problems = [];
  const lines = [];
  for (const { productName, quantity = 1 } of items) {
    const matches = findProducts(productName, catalog);
    if (matches.length !== 1) {
      problems.push(matches.length === 0 ? `Unknown product "${productName}"` : `Ambiguous product "${productName}" (${matches.map((m) => m.name).join(", ")})`);
      continue;
    }
    const p = matches[0];
    const enoughStock = p.stock >= quantity;
    lines.push({
      name: p.name,
      unitPrice: p.price,
      quantity,
      lineTotal: p.price * quantity,
      formattedLineTotal: formatINR(p.price * quantity),
      stock: p.stock,
      purchasable: enoughStock,
      ...(enoughStock ? {} : { stockIssue: p.stock === 0 ? "out of stock" : `only ${p.stock} in stock` }),
    });
  }
  if (problems.length) {
    return { ok: false, error: "INVALID_SELECTION", problems, availableProducts: catalog.map((p) => p.name) };
  }
  const total = lines.reduce((s, l) => s + l.lineTotal, 0);
  const result = {
    ok: true,
    currency: CURRENCY,
    items: lines,
    total,
    formattedTotal: formatINR(total),
    allPurchasable: lines.every((l) => l.purchasable),
  };
  if (budget !== undefined) {
    const remaining = budget - total;
    Object.assign(result, {
      budget,
      withinBudget: remaining >= 0,
      remaining: remaining >= 0 ? remaining : 0,
      exceedsBy: remaining < 0 ? -remaining : 0,
      formattedBudget: formatINR(budget),
    });
  }
  return result;
}
