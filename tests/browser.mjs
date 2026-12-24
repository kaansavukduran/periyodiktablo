import { chromium } from "@playwright/test";
import { lessons } from "../src/lessons.ts";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  let errors = [];
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err);
  });
  page.setDefaultTimeout(5000);
  const base = process.env.SITE || "http://127.0.0.1:5173/";
  const click = (act) =>
    page
      .locator('[data-do="' + act + '"]')
      .first()
      .click();
  const snap = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: "/tmp/" + name + ".png", fullPage: true });
  };
  const route = async (r, selector) => {
    await page.goto(base + "#/" + r);
    await page.waitForFunction(
      (x) => document.querySelector(x) !== null,
      selector,
    );
    await page.waitForTimeout(60);
  };
  await route("temel/atom-nedir", ".atomWrap");
  await click("adjust:0p");
  assert.match(await page.innerText(".elementBadge"), /Helyum/);
  await click("atomreset");
  await click("part:2");
  await click("forward");
  for (let i = 0; i < 3; i++) {
    await click("choice:1");
    await click("forward");
  }
  await page.waitForSelector(".success");
  await click("forward");
  await page.getByText("Maddeden moleküle", { exact: true }).waitFor();
  await page.reload();
  await page.waitForSelector("h1");
  assert.match(await page.innerText("h1"), /Maddeden/);
  await route("tablo", ".periodic");
  assert.equal(await page.locator(".cell").count(), 118);
  await snap("grid");
  await page.fill("#search", "Oksijen");
  assert.equal(await page.locator(".cell:not(.dim)").count(), 1);
  await click("element:8");
  await click("inspect:8");
  await page.waitForSelector("dialog .atomStage");
  await click("close");
  await click("mode:study");
  await page.selectOption("#game", "1");
  await click("start");
  let title = await page.innerText("#study h2");
  const { elements } = await import("../src/core.ts");
  const e = elements.find((e) => title.startsWith(e.name + " "));
  await click("ans:" + e.z);
  await click("advance");
  await route("sandbox/molekul", "#builder");
  await click("node:H");
  await click("node:O");
  await click("node:H");
  for (let i of [0, 1, 1, 2])
    await page.locator('[data-node="' + i + '"]').click();
  await page.getByText("H₂O", { exact: true }).waitFor();
  await snap("build");
  await click("three:H2O");
  await page.waitForSelector("#three canvas", { timeout: 12000 });
  await page.waitForTimeout(300);
  await snap("d3");
  await click("close");
  await click("bookmark");
  await click("wipe");
  await click("undo");
  await page.reload();
  await page.waitForSelector("[data-node]");
  assert.equal(await page.locator("[data-node]").count(), 3);
  await route("sandbox/formul", "#chem");
  for (let [f, c] of [
    ["Ca(OH)2", 5],
    ["CO", 2],
    ["Co", 1],
    ["2H₂O", 6],
    ["SO4^2-", 5],
  ]) {
    await page.fill("#chem", f);
    assert((await page.innerText("#out")).includes(c + " atom"));
  }
  await route("sandbox/deney", "#exp");
  await page.selectOption("#xp", "1");
  await page.selectOption("#press", "0");
  assert.match(await page.innerText("#observation"), /Gaz/);
  await route("sandbox/tepkime", "#rx");
  for (let i = 0; i < 12; i++) {
    await page.selectOption("#reaction", "" + i);
    await click("solve");
    assert.match(await page.innerText("#equation h3"), /dengede\./);
  }
  console.log("Learning, table, practice, chemistry, 3D and persistence OK");
  for (const width of [390, 320, 1366]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 768 });
    for (let i = 0; i < 60; i++) {
      const l = lessons[i];
      await page.goto(base + "#/temel/" + (i + 1));
      await page.waitForFunction(
        (title) => document.querySelector("h1")?.textContent === title,
        l.title,
      );
      const result = await page.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        document.querySelector(".workspace").children.length,
      ]);
      if (result[0] > 1 || !result[1]) errors.push([width, i + 1, result]);
      if ([0, 11, 26, 35, 41, 45].includes(i))
        await snap("l" + width + "-" + i);
    }
    for (const r of [
      "tablo",
      "sandbox/molekul",
      "sandbox/deney",
      "sandbox/tepkime",
      "sandbox/formul",
      "sandbox/atom",
    ]) {
      await route(r, ".page");
      await snap("s" + width + r.split("/").pop());
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        errors.push([width, r]);
    }
  }
  console.log("Checked all lessons and sandbox pages", errors);
  assert.deepEqual(errors, []);
  if (process.env.OFFLINE) {
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector(".atomStage");
    console.log("Offline OK");
  }
} finally {
  await browser.close();
}
