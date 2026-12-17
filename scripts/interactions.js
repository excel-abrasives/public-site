const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.hover('button[aria-controls="product-mega-menu"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: "scripts/.shots/d-megamenu.png" });

  await page.goto("http://localhost:3000/products", { waitUntil: "networkidle" });
  await page.locator('main button[aria-pressed]:has-text("Finishing")').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "scripts/.shots/d-products-filter.png" });

  await page.fill("#product-search", "granite");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "scripts/.shots/d-products-search.png" });

  await page.fill("#product-search", "zzzz");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "scripts/.shots/d-products-empty.png" });

  await page.goto("http://localhost:3000/products/not-a-real-product", {
    waitUntil: "networkidle",
  });
  await page.screenshot({ path: "scripts/.shots/d-404.png" });
  console.log("status ready");
  await browser.close();
})();
