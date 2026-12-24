import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
page.on("pageerror", (err) => console.log(err));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
await page.goto(process.env.SITE || "http://127.0.0.1:5173/");
await page.waitForSelector("h1", { timeout: 5000 });
for (const w of [1366, 390, 320, 768, 900, 1024, 1440, 1920, 430]) {
  await page.setViewportSize({
    width: w,
    height: w < 500 ? 844 : w === 1366 ? 768 : 940,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "/tmp/app" + w + ".png", fullPage: true });
  console.log(
    w,
    await page.evaluate(() => [
      document.body.scrollWidth,
      document.body.scrollHeight,
      ...[...document.querySelectorAll(".counter,.lessonText,.workspace")].map(
        (e) => e.scrollWidth - e.clientWidth,
      ),
    ]),
  );
}
await browser.close();
