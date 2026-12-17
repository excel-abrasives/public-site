const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: "scripts/.shots/m-header.png" });

  await page.click('button[aria-label="Open menu"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: "scripts/.shots/m-menu.png" });

  await page.click('button[aria-label="Close menu"]');
  await page.waitForTimeout(300);

  await page.goto("http://localhost:3000/products", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: "scripts/.shots/m-products.png" });

  await page.goto("http://localhost:3000/contact", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: "scripts/.shots/m-contact.png" });

  // desktop: contact with form validation + success
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dp = await desk.newPage();
  await dp.goto("http://localhost:3000/contact", { waitUntil: "networkidle" });
  await dp.click('button[type="submit"]');
  await dp.waitForTimeout(400);
  await dp.screenshot({ path: "scripts/.shots/d-contact-errors.png" });
  await dp.fill("#name", "Rohit Sharma");
  await dp.fill("#email", "rohit@example.in");
  await dp.fill("#company", "Northline Autoparts");
  await dp.selectOption("#product", { index: 5 });
  await dp.fill("#message", "Burr on 316L needle tips after cutting; currently deburring manually.");
  await dp.click('button[type="submit"]');
  await dp.waitForTimeout(1600);
  await dp.screenshot({ path: "scripts/.shots/d-contact-success.png" });

  console.log("done");
  await browser.close();
})();
