import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchProduct, filterProducts, checkStock, calculateCombinedPrice } from "./catalog.js";

const json = (value) => JSON.stringify(value);

const productNameSchema = z.string().trim().min(1).max(100);

export const searchProductTool = tool(async ({ productName }) => json(searchProduct(productName)), {
  name: "search_product",
  description:
    "Looks up a specific product in OUR store catalogue by name (exact or partial, e.g. 'MacBook Air'). Returns store price (INR), RAM, stock and purchasability. Use for questions about one named product.",
  schema: z.object({ productName: productNameSchema.describe("Product name, e.g. 'ASUS Vivobook'") }),
});

export const filterProductsTool = tool(async (input) => json(filterProducts(input)), {
  name: "filter_products",
  description:
    "Filters OUR store catalogue by category with an optional maximum price (inclusive, INR) and optional minimum RAM in GB. Returns every match WITH stock information (out-of-stock items are included and flagged purchasable=false unless inStockOnly=true). Categories: laptop, accessories.",
  schema: z.object({
    category: z.string().trim().min(1).max(40).describe("Product category: 'laptop' or 'accessories'"),
    maxPrice: z.number().nonnegative().max(10_000_000).optional().describe("Maximum price in INR, inclusive (price <= maxPrice)"),
    minRamGB: z.number().int().positive().max(1024).optional().describe("Minimum RAM in GB, e.g. 16. Products without RAM are excluded."),
    inStockOnly: z.boolean().optional().describe("If true, return only products currently in stock"),
  }),
});

export const checkStockTool = tool(async ({ productName }) => json(checkStock(productName)), {
  name: "check_stock",
  description:
    "Checks current availability of a product in OUR store (stock count, in stock / out of stock). Use for 'is X available?'. External websites cannot tell you our stock.",
  schema: z.object({ productName: productNameSchema.describe("Product name to check") }),
});

// BONUS tool: exact bundle arithmetic in JavaScript.
export const calculateCombinedPriceTool = tool(async (input) => json(calculateCombinedPrice(input)), {
  name: "calculate_combined_price",
  description:
    "Calculates the exact combined store price of several selected products (with quantities) and optionally checks it against a budget. Flags items that are out of stock or have insufficient stock. Use for bundles like 'laptop + mouse within 60000'.",
  schema: z.object({
    items: z
      .array(
        z.object({
          productName: productNameSchema.describe("Store product name"),
          quantity: z.number().int().min(1).max(20).optional().describe("Quantity, default 1"),
        })
      )
      .min(1)
      .max(10)
      .describe("Selected products"),
    budget: z.number().nonnegative().max(10_000_000).optional().describe("Optional total budget in INR"),
  }),
});

export function createCustomTools() {
  return [searchProductTool, filterProductsTool, checkStockTool, calculateCombinedPriceTool];
}
