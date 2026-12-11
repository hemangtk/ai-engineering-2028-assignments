# Evidence - 06 AI Shopping Advisor and Market Comparison Agent

- Generated: 2026-12-11T21:24:35.723Z
- Mode: ONLINE (real Gemini + Tavily)
- Model: gemini-3.5-flash-lite
- Endpoint: `POST /shopping/chat`
- Requests run: 9 / 10; status matched expectation: 9


Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Price of MacBook Air

**Expected behaviour:** Internal lookup only: INR 90,000 (no tavily_search).

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"What is the price of the MacBook Air?"}'
```

**HTTP 200** (expected 200) - 1969 ms

```json
{
  "response": "The MacBook Air is priced at **INR 90,000**. It has 16GB of RAM and is currently in stock (3 units available)."
}
```

Tool executions logged by the server:

```text
[tool] -> search_product args={"productName":"MacBook Air"}
[tool] <- search_product status=success (18 ms)
```

## 2. Laptops <= INR 60,000

**Expected behaviour:** Lenovo, ASUS and Dell; Dell disclosed as out of stock.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Which laptops are under or equal to INR 60,000?"}'
```

**HTTP 200** (expected 200) - 1343 ms

```json
{
  "response": "Here are the laptops in our store priced at or below INR 60,000:\n\n1. **Lenovo IdeaPad**\n   - Price: INR 45,000\n   - RAM: 8GB\n   - Status: In stock (8 available)\n\n2. **ASUS Vivobook**\n   - Price: INR 55,000\n   - RAM: 16GB\n   - Status: In stock (5 available)\n\n3. **Dell Inspiron**\n   - Price: INR 60,000\n   - RAM: 16GB\n   - Status: Out of stock (cannot be purchased right now)\n\nI recommend the **Lenovo IdeaPad** or **ASUS Vivobook** as they are currently available for purchase."
}
```

Tool executions logged by the server:

```text
[tool] -> filter_products args={"maxPrice":60000,"category":"laptop"}
[tool] <- filter_products status=success (1 ms)
```

## 3. Is Dell Inspiron available?

**Expected behaviour:** Out of stock (check_stock).

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Is the Dell Inspiron available?"}'
```

**HTTP 200** (expected 200) - 2738 ms

```json
{
  "response": "The Dell Inspiron is currently out of stock and unavailable to purchase in our store."
}
```

Tool executions logged by the server:

```text
[tool] -> check_stock args={"productName":"Dell Inspiron"}
[tool] <- check_stock status=success (1 ms)
```

## 4. Available 16GB laptop within 60,000

**Expected behaviour:** ASUS Vivobook (Dell excluded as out of stock).

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```

**HTTP 200** (expected 200) - 2067 ms

```json
{
  "response": "We have two laptops that fit your criteria of 16GB RAM and a maximum budget of INR 60,000:\n\n1. **ASUS Vivobook**\n   - **Price:** INR 55,000\n   - **RAM:** 16GB\n   - **Status:** In stock (5 available)\n\n2. **Dell Inspiron**\n   - **Price:** INR 60,000\n   - **RAM:** 16GB\n   - **Status:** Out of stock (cannot be purchased right now)\n\n**Recommendation:**\nFor your software engineering studies, the **ASUS Vivobook** is your best option. At INR 55,000 (well within your INR 60,000 budget), it features 16GB of RAM and is fully in stock and ready to buy."
}
```

Tool executions logged by the server:

```text
[tool] -> filter_products args={"minRamGB":16,"maxPrice":60000,"category":"laptop"}
[tool] <- filter_products status=success (0 ms)
```

## 5. Compare ASUS Vivobook with online prices

**Expected behaviour:** search_product + tavily_search; store vs external separated; links; model-variant uncertainty disclosed.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Compare the ASUS Vivobook in your store with current online prices."}'
```

**HTTP 200** (expected 200) - 3776 ms

```json
{
  "response": "**Our Store Facts**\n- Product: ASUS Vivobook\n- Price: INR 55,000\n- RAM: 16GB\n- Status: In stock (5 available)\n\n**Online (External) Market Findings**\n- Online retail prices for various ASUS Vivobook configurations and recent models range widely depending on specs (such as Go, S-series, OLED, and processor tier). For example, entry-level models or specific promotions on the ASUS e-shop start around ₹30,990–₹38,990 (e.g., Vivobook Go variants), whereas newer 2025 standard and S-series configurations generally launch or list between ₹62,990 and ₹82,990+ across platforms like Amazon, Flipkart, and the [ASUS e-shop](https://www.asus.com/in/content/eshop-everyday-laptops) and [FoneArena](https://www.fonearena.com/blog/456587/asus-vivobook-s-16-s-16-oled-vivobook-s-14-price-india-features.html). \n- *Note:* Because online listings cover a broad family of Vivobook models with differing processors, displays (OLED vs. standard), and generation years, external price comparisons are approximate and may not be exact like-for-like configurations.\n\n**Recommendation**\nOur store offers the ASUS Vivobook (16GB RAM) at INR 55,000 and it is currently in stock. If the exact specifications match your requirements, our store price sits competitively within the broader online market range for mid-tier Vivobook models."
}
```

Tool executions logged by the server:

```text
[tool] -> search_product args={"productName":"ASUS Vivobook"}
[tool] -> tavily_search args={"query":"ASUS Vivobook price online India"}
[tool] <- search_product status=success (1 ms)
[tool] <- tavily_search status=success (1018 ms)
```

## 6. Laptop and accessories within 60,000

**Expected behaviour:** Multiple lookups + calculate_combined_price; budget-aware bundle.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"I need a laptop plus a mouse and keyboard, total within INR 60,000. What can I get?"}'
```

**HTTP 200** (expected 200) - 3489 ms

```json
{
  "response": "Here is a bundle option that fits within your INR 60,000 budget using items currently in stock in our store:\n\n- **Lenovo IdeaPad** (Laptop, 8GB RAM): INR 45,000 (In stock)\n- **Logitech Mouse** (Accessories): INR 1,500 (In stock)\n- **Mechanical Keyboard** (Accessories): INR 3,500 (In stock)\n\n**Total Combined Price:** INR 50,000 (leaving you with INR 10,000 remaining from your INR 60,000 budget).\n\n*(Note: The Dell Inspiron laptop is also available at INR 60,000, but it is currently out of stock.)*"
}
```

Tool executions logged by the server:

```text
[tool] -> filter_products args={"maxPrice":60000,"category":"laptop"}
[tool] -> filter_products args={"category":"accessories","maxPrice":60000}
[tool] <- filter_products status=success (1 ms)
[tool] <- filter_products status=success (1 ms)
[tool] -> calculate_combined_price args={"budget":60000,"items":[{"quantity":1,"productName":"Lenovo IdeaPad"},{"productName":"Logitech Mouse","quantity":1},{"quantity":1,"productName":"Mechanical Keyboard"}]}
[tool] <- calculate_combined_price status=success (2 ms)
```

## 7. What is an operating system?

**Expected behaviour:** Direct LLM answer, no tools.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"What is an operating system?"}'
```

**HTTP 200** (expected 200) - 1815 ms

```json
{
  "response": "An operating system (OS) is the foundational software that manages a computer's hardware and software resources, providing common services for computer programs. \n\nKey functions of an operating system include:\n- **Hardware Management:** Controlling and coordinating hardware components such as the CPU, memory, storage devices, and input/output peripherals.\n- **Process Management:** Allocating processor time to various running applications and ensuring they run smoothly without interfering with one another.\n- **Memory Management:** Tracking system memory (RAM) and allocating or deallocating space as applications require.\n- **User Interface:** Providing a way for users to interact with the device, either through a graphical user interface (GUI) with windows and icons or a command-line interface (CLI).\n- **File System Management:** Organizing, storing, and retrieving files on storage drives.\n\nCommon examples of operating systems include Microsoft Windows, macOS, Linux, Android, and iOS."
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 8. Empty prompt

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":""}'
```

**HTTP 400** (expected 400) - 6 ms

```json
{
  "error": "Invalid request",
  "details": [
    "prompt must not be empty"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 9. Missing prompt

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{}'
```

**HTTP 400** (expected 400) - 3 ms

```json
{
  "error": "Invalid request",
  "details": [
    "prompt is required and must be a string"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 10. Simulated upstream failure (offline stub)

**Expected behaviour:** HTTP 502.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Price of MacBook Air?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 502._
