// Call the custom tools directly - no AI, no API key. Run: npm run try-tools
import { searchProductTool, filterProductsTool, checkStockTool, calculateCombinedPriceTool } from "../src/tools.js";

console.log("search MacBook Air ->", await searchProductTool.invoke({ productName: "MacBook Air" }));
console.log("laptops <= 60000   ->", await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000 }));
console.log("16GB <= 60000      ->", await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 }));
console.log("stock Dell         ->", await checkStockTool.invoke({ productName: "Dell Inspiron" }));
console.log("bundle             ->", await calculateCombinedPriceTool.invoke({ items: [{ productName: "ASUS Vivobook" }, { productName: "Logitech Mouse" }], budget: 60000 }));
try {
  await filterProductsTool.invoke({ category: "laptop", maxPrice: -1 });
} catch (error) {
  console.log("invalid maxPrice   ->", error.constructor.name);
}
