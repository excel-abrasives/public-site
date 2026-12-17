const { chromium } = require("playwright");

const sections = [
  { name: "hero", url: "/", selector: "main > section" },
  { name: "range", url: "/", selector: "section.bg-paper" },
  { name: "families", url: "/", selector: "section:nth-of-type(4)" },
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const url = process.argv[2] || "/";
  await page.goto("http://localhost:3000" + url, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const count = await page.locator("main section").count();
  for (let i = 0; i < count; i++) {
    const el = page.locator("main section").nth(i);
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await el.screenshot({ path: `scripts/.shots/sec-${i}.png` });
  }
  console.log("sections:", count);
  await browser.close();
})();
