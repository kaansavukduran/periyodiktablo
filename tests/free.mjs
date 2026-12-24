import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ["--no-sandbox"],
});
const base = process.env.SITE || "http://127.0.0.1:4182/";
try {
  for (const width of [390, 1366, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 500 ? 844 : 850 },
      hasTouch: true,
    });
    const errors = [];
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => {
      console.log(e);
      errors.push(e.message);
    });
    const tap = async (a) =>
      page
        .locator('[data-do="' + a + '"]')
        .first()
        .tap();
    const snap = async (name) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/" + name + width + ".png",
          fullPage: true,
        });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
    };
    const room = () =>
      page.evaluate(() => JSON.parse(localStorage["periyodiktablo-v1"]).room);
    await page.goto(base + "#/sandbox/atom");
    await tap("adjust:0p");
    await tap("adjust:2p");
    for (let i = 0; i < 5; i++) await tap("adjust:1p");
    assert.match(await page.innerText(".elementBadge"), /Helyum-7/);
    await snap("he");
    await tap("compare:2,5,2");
    assert.match(await page.innerText("dialog"), /İzoton/);
    await snap("nuclear");
    await tap("close");
    await tap("sendAtom:2,5,2");
    await page.waitForSelector("#freeRoom");
    assert.equal((await room()).atoms[0].n, 5);
    await page.fill("#re", "1");
    await page.locator("#edit button").tap();
    assert.equal((await room()).atoms[0].e, 1);
    await tap("presets");
    await tap("setup:water");
    await page.evaluate(() => scrollTo(0, 0));
    await snap("free");
    await tap("warm");
    await page.waitForFunction(() =>
      document.querySelector("#inventory").textContent.includes("H₂O"),
    );
    await tap("run");
    assert.equal((await room()).links.length, 4);
    await tap("dimension:3");
    await tap("cam:rotate");
    await tap("tool:3");
    await page.evaluate(() => scrollTo(0, 0));
    await snap("three");
    await tap("empty");
    await tap("quick:H");
    await tap("quick:H");
    await tap("tool:2");
    await tap("linkPair");
    assert.equal((await room()).links.length, 1);
    await page.locator('[data-do^="cutPair:"]').tap();
    await tap("transferOne");
    assert.deepEqual((await room()).atoms.map((a) => a.e).sort(), [0, 2]);
    // The random second hydrogen could be at a fixed tap coordinate.
    // Keep one atom at the known center and verify both occupied and free taps.
    await tap("empty");
    await tap("dimension:2");
    await tap("quick:H");
    await page.selectOption("#elementChoice", "117");
    await tap("arrange");
    const c = page.locator("#scene canvas");
    await c.tap();
    assert.match(await page.innerText("#notice"), /boş bir nokta/);
    assert.equal((await room()).atoms.length, 1);
    const box = await c.boundingBox();
    await c.tap({ position: { x: box.width / 2 - 60, y: box.height / 2 } });
    assert.equal((await room()).atoms.at(-1).p, 118);
    assert.ok((await room()).atoms.at(-1).x < 0);
    await tap("quick:He");
    await tap("source:1");
    await page.selectOption("#modelChoice", "0");
    await page.fill("#amount", "2");
    await page.locator("#addForm button.primary").tap();
    assert.equal((await room()).atoms.length, 9);
    await page.reload();
    await page.waitForSelector("#freeRoom");
    assert.equal((await room()).atoms.length, 9);
    await tap("empty");
    await tap("rewind");
    assert.equal((await room()).atoms.length, 9);
    await tap("go:/sandbox/molekul");
    await page.selectOption("#models", "1");
    await tap("sendBoard");
    await page.waitForSelector("#freeRoom");
    assert.equal((await room()).atoms.length, 12);
    await tap("presets");
    await tap("setup:pair");
    await tap("tool:3");
    assert.match(await page.innerText("#totals"), /Etanol/);
    assert.match(await page.innerText("#totals"), /Dimetil eter/);
    await tap("go:/sandbox/atom");
    await tap("compare:1,0,1");
    await tap("isomerRoom");
    await page.waitForSelector("#freeRoom");
    assert.equal((await room()).atoms.length, 36);
    assert.deepEqual(errors, []);
    console.log(width, "px OK");
    await page.close();
  }
} finally {
  await browser.close();
}
