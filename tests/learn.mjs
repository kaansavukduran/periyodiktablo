import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { clues } from "../src/clues.ts";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--no-sandbox"],
});
const base = process.env.SITE || "http://127.0.0.1:4182/";
try {
  for (const width of [390, 1366, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: true,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    page.setDefaultTimeout(6500);
    const tap = (a) =>
      page
        .locator('[data-do="' + a + '"]')
        .first()
        .tap();
    const go = async (r, s) => {
      await page.goto(base + "#/" + r);
      await page.waitForSelector(s);
    };
    const check = async (label) => {
      await page.waitForTimeout(280);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
        label,
      );
      if (process.env.SHOTS && width === 390)
        await page.screenshot({ path: "/tmp/test" + label + ".png" });
    };
    await go("temel/atom-nedir", "#firstSteps");
    await tap("part:0");
    assert.match(await page.innerText("#firstSteps"), /mavi/);
    await tap("part:2");
    assert.match(await page.innerText("#firstSteps"), /dengede/);
    for (let i = 0; i < 4; i++) await tap("zoom:" + i);
    await tap("close");
    await go("tablo", ".periodic");
    await tap("chooseClues");
    await tap("clue:1");
    for (let j = 0; j < 5; j++) {
      const q = await page.innerText("dialog h3");
      const k = clues.findIndex(([s]) => s === q);
      assert.ok(k >= 5 && k < 10);
      await tap("guessElement:" + k);
      await tap("anotherClue");
    }
    assert.match(await page.innerText("dialog"), /5 tanesini/);
    await tap("close");
    await go("sandbox/serbest", "#scene");
    await tap("presets");
    await tap("setup:ions");
    await go("sandbox/formul", "#chem");
    await check("formula");
    assert.match(await page.innerText("#out"), /peroksit grubu/);
    await tap("fillBond:H2O2,0");
    assert.equal(await page.locator(".vacant").count(), 2);
    await tap("fillBond:H2O2,1");
    await check("bond");
    await tap("fillBond:H2O2,2");
    assert.match(await page.innerText("dialog"), /en basit oran/);
    const answers = [1, 0, 0, 1, 1];
    for (const [i, answer] of answers.entries()) {
      await page.locator('dialog [data-do="contrast:' + i + '"]').tap();
      await tap("pickPair:" + i + "," + answer);
      await check("pair");
      assert.match(await page.innerText("#reason"), /Buldun/);
    }
    await tap("close");
    await tap("tryPeroxide");
    await tap("predictO:2");
    await tap("loadPeroxide");
    await page.waitForSelector("#scene");
    assert.match(await page.innerText("#inventory"), /H₂O₂/);
    await tap("warm");
    await page.waitForFunction(() =>
      document.querySelector("#latest").textContent.includes("korundu"),
    );
    assert.match(await page.innerText("#inventory"), /H₂O/);
    await tap("run");
    await tap("rewind");
    await tap("rewind");
    assert.match(await page.innerText("#inventory"), /Na⁺/);
    await go("sandbox/formul", "#challenge");
    await page.selectOption("#challenge", "1");
    await check("training");
    await page.fill("#chem", "H₂O");
    await tap("fcheck");
    await tap("fnext");
    await page.fill("#chem", "2H2O");
    await tap("fcheck");
    assert.match(await page.innerText("#fmsg"), /iki ayrı su/);
    await tap("key:clear");
    await tap("keypad");
    for (const k of "H2O2") await tap("key:" + k);
    await tap("fcheck");
    assert.match(await page.innerText("#fmsg"), /Doğru/);
    await check("success");
    await tap("token:subO");
    assert.match(await page.innerText("#out"), /Küçük sayı/);
    await page.selectOption("#challenge", "3");
    await tap("reveal");
    await tap("fnext");
    assert.match(await page.innerText("#prompt"), /Hidrojen peroksit/);
    await tap("fhint");
    await page.fill("#chem", "H2O2");
    await tap("fcheck");
    assert.match(await page.innerText("#fmsg"), /Doğru/);
    await page.selectOption("#challenge", "0");
    await tap("examples");
    await tap("formula:SO4^2-");
    assert.match(await page.innerText("#out"), /Sülfat iyonu/);
    await page.fill("#chem", "NaCl");
    assert.match(await page.innerText("#out"), /Sodyum klorür/);
    assert.deepEqual(errors, []);
    console.log(width, "px OK");
    await page.close();
  }
} finally {
  await browser.close();
}
