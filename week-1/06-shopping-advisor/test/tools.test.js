import { test } from "node:test";
import assert from "node:assert/strict";
import { createCustomTools, searchProductTool, filterProductsTool, checkStockTool, calculateCombinedPriceTool } from "../src/tools.js";
import { createSearchTool } from "../src/searchTool.js";

const call = async (t, args) => JSON.parse(await t.invoke(args));

test("tool names match the contract", () => {
  assert.deepEqual(createCustomTools().map((t) => t.name), ["search_product", "filter_products", "check_stock", "calculate_combined_price"]);
  assert.equal(createSearchTool({ apiKey: "test-not-real" }).name, "tavily_search");
});

test("valid invocations", async () => {
  assert.equal((await call(searchProductTool, { productName: "MacBook Air" })).products[0].price, 90000);
  assert.equal((await call(filterProductsTool, { category: "laptop", maxPrice: 60000 })).count, 3);
  assert.equal((await call(checkStockTool, { productName: "Dell Inspiron" })).results[0].purchasable, false);
  assert.equal((await call(calculateCombinedPriceTool, { items: [{ productName: "ASUS Vivobook" }], budget: 50000 })).exceedsBy, 5000);
});

test("invalid arguments fail Zod validation", async () => {
  const bad = [
    [searchProductTool, { productName: 1 }],
    [searchProductTool, { productName: "  " }],
    [filterProductsTool, { maxPrice: 1000 }],
    [filterProductsTool, { category: "laptop", maxPrice: -5 }],
    [filterProductsTool, { category: "laptop", maxPrice: "60000" }],
    [filterProductsTool, { category: "laptop", minRamGB: 0 }],
    [filterProductsTool, { category: "laptop", minRamGB: 7.5 }],
    [checkStockTool, {}],
    [calculateCombinedPriceTool, { items: [] }],
    [calculateCombinedPriceTool, { items: [{ productName: "ASUS Vivobook", quantity: 0 }] }],
  ];
  for (const [t, args] of bad) {
    await assert.rejects(() => t.invoke(args), /expected schema/, `${t.name} ${JSON.stringify(args)}`);
  }
});
