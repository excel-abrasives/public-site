const { chromium } = require("playwright");

const targets = [
  { name: "home", url: "/", full: true },
  { name: "products", url: "/products", full: true },
  { name: "product-honing", url: "/products/single-pass-honing-tools", full: true },
  { name: "product-grinding", url: "/products/grinding-wheels", full: true },
  { name: "about", url: "/about", full: true },
  { name: "contact", url: "/contact", full: true },
];

const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

(async () => {
  const browser = await chromium.launch();
  for (const [vpName, viewport] of Object.entries(viewports)) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    for (const t of targets) {
      await page.goto("http://localhost:3000" + t.url, { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      await page.screenshot({
        path: `scripts/.shots/${vpName}-${t.name}.png`,
        fullPage: vpName === "desktop" && t.full,
      });
      console.log("shot", vpName, t.name);
    }
    await context.close();
  }
  await browser.close();
})();
