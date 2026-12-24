import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { topics } from "../src/exam/data.ts";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--no-sandbox"],
});
const base = process.env.SITE || "http://127.0.0.1:4182/";
try {
  for (const width of [320, 390, 1366]) {
    const page = await browser.newPage({
      viewport: { width, height: 812 },
      hasTouch: width < 600,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (err) => {
      errors.push(err.message);
      console.error(err);
    });
    const find = (s) => page.locator(s);
    const action = (a, root = "") =>
      find(root + ' [data-do="' + a + '"]:visible')
        .first()
        .click();
    const nav = (r) => find('nav a[href="#/' + r + '"]').click();
    const fit = async (label) =>
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
        label,
      );
    const title = async (n) =>
      page.waitForFunction(
        (title) => document.querySelector("#xLesson h2")?.textContent === title,
        topics[n - 1].title,
      );
    await page.goto(base);
    await page.waitForSelector("nav a");
    assert.deepEqual(
      await find("nav a").evaluateAll((as) => as.map((a) => a.hash)),
      ["#/tablo", "#/temel", "#/tyt", "#/tyt-ayt", "#/sandbox"],
    );
    await nav("tyt");
    await title(1);
    await action("xFigure:1,0");
    assert.match(await page.innerText(".xFig p"), /titreşir/);
    await action("xStep:1");
    assert.equal(await find(".xExample p").count(), 2);
    await action("xStep:2");
    await action("xAnswer:1");
    assert.match(await page.innerText(".xProgress"), /Tekrar \(1\)/);
    await fit("wrong");
    await action("xRetry");
    await action("xAnswer:0");
    await action("go:/tyt/2", ".xFoot");
    await title(2);
    await page.reload();
    await title(2);
    assert.match(await page.innerText(".xProgress"), /1 \/ 40/);
    await nav("tyt-ayt");
    await title(2);
    assert.match(await page.innerText(".xProgress"), /1 \/ 87/);
    await find(".xPhases button").last().click();
    await title(41);
    await action("xList");
    await find("#xSearch").fill("izomer");
    await find("#xMatches .xTopic").first().click();
    await page.waitForSelector("dialog", { state: "hidden" });
    await action("xPractice");
    await action("xStart:TYT", "dialog");
    const solve = async (n, wrong = false) => {
      for (let i = 0; i < n; i++) {
        if (!wrong || i !== 2)
          await action(wrong && i === 1 ? "xPick:1" : "xPick:0", "dialog");
        await action(i === n - 1 ? "xFinish" : "xMove:1", "dialog");
      }
    };
    await solve(7, true);
    assert.match(await page.innerText("dialog"), /4,75 net/);
    assert.equal(await find("dialog details").count(), 7);
    await find("dialog summary").nth(1).click();
    await fit("review");
    await action("xStart:review", "dialog");
    await solve(2);
    assert.match(await page.innerText("dialog"), /2 net/);
    await action("close", "dialog");
    assert.equal(await find(".xProgress button").count(), 0);
    await action("xPractice");
    await action("xStart:AYT", "dialog");
    await solve(13);
    assert.match(await page.innerText("dialog"), /13 net/);
    await action("close", "dialog");
    await nav("tablo");
    await page.waitForSelector(".familyRows");
    assert.equal(await find(".familyRows details").count(), 10);
    if (width < 600) {
      await action("go:/tablo/renkler");
      await page.waitForSelector(".families h2:focus");
      assert.ok(
        await find(".families h2").evaluate(
          (h) => h.getBoundingClientRect().top < 150,
        ),
      );
    }
    for (let i = 0; i < 10; i++) {
      await action("filter:" + i);
      assert.ok(await find("#family" + i + "[open]").count());
      await fit("family " + i);
    }
    await action("filter:8");
    await action("showClass:8");
    assert.equal(await find(".cell:not(.dim)").count(), 15);
    assert.equal(await page.innerText(".cell.selected b"), "Nd");
    await find("#category").selectOption("8");
    assert.match(await page.innerText(".classHint"), /Helyum/);
    await action("readFamily:7");
    await action("element:2", "#family7");
    await find("dialog .classDetail summary").click();
    assert.match(await page.innerText("dialog .classDetail"), /yoğunlu/);
    await action("close", "dialog");
    await action("go:/tyt/11", ".families");
    await title(11);
    await action("xFigure:0,1");
    assert.match(await page.innerText(".xIllustration"), /CaCl₂/);
    await fit("CaCl₂");
    if (width === 320 || width === 1366) {
      for (const n of [
        320, 360, 375, 390, 412, 536, 768, 820, 821, 851, 980, 1181, 1190, 1280,
        1366,
      ]) {
        await page.setViewportSize({ width: n, height: 812 });
        await fit("nav " + n);
        assert.ok(
          await page.evaluate(() =>
            [...document.querySelectorAll("header a")].every(
              (a) =>
                a.getBoundingClientRect().bottom <=
                document.querySelector("header").getBoundingClientRect()
                  .bottom +
                  1,
            ),
          ),
          n + " nav height",
        );
      }
      await page.setViewportSize({ width, height: 812 });
    }
    if (width === 320 && !process.env.SMOKE) {
      const failures = await page.evaluate(
        async (titles) => {
          const issues = [];
          for (const [i, t] of titles.entries()) {
            const ready = new Promise((resolve) =>
              window.addEventListener("hashchange", () => resolve(), {
                once: true,
              }),
            );
            location.hash = "#/tyt-ayt/" + (i + 1);
            await ready;
            if (document.querySelector("#xLesson h2")?.textContent !== t)
              issues.push(t);
            for (let step = 0; step <= 2; step++) {
              document.querySelector('[data-do="xStep:' + step + '"]').click();
              if (
                document.documentElement.scrollWidth > innerWidth ||
                document
                  .querySelector("#xLesson")
                  .innerText.includes("undefined")
              )
                issues.push(t + " " + step);
            }
          }
          return issues;
        },
        topics.map((t) => t.title),
      );
      assert.deepEqual(failures, []);
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(width, "px · YKS, mini exams, persistence, family guide OK");
  }
} finally {
  await browser.close();
}
