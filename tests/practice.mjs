import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { practice, units } from "../src/exam/data.ts";
import { comparisons } from "../src/families.ts";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--no-sandbox"],
});
const base = process.env.SITE || "http://127.0.0.1:4182/";
try {
  for (const width of process.env.SMOKE ? [390] : [320, 390, 1366]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 320 ? 690 : 820 },
      reducedMotion: "reduce",
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(9000);
    const errs = [];
    p.on("pageerror", (e) => {
      errs.push(e.message);
      console.error(e);
    });
    const click = (a) =>
      p
        .locator('[data-do="' + a + '"]:visible')
        .first()
        .click();
    const check = async (label) => {
      assert.ok(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            (!document.querySelector("dialog[open]") ||
              document.querySelector("dialog").scrollWidth <=
                document.querySelector("dialog").clientWidth + 1),
        ),
        label,
      );
      if (process.env.SHOTS)
        await p.screenshot({ path: "/tmp/pp" + width + label + ".png" });
    };
    await p.goto(base + "#/tablo/renkler");
    await click("pair");
    await check("pair");
    await click("familyAnswer:2");
    assert.match(await p.innerText("#pairProgress"), /0 \/ 10/);
    await click("pair:0");
    for (let i = 0; i < 10; i++) {
      assert.equal(
        await p.innerText("dialog .inside h3"),
        comparisons[i].question,
      );
      if (i === 9) await check("uranium");
      await click("familyAnswer:0");
      assert.ok(
        (await p.innerText("#pairResult")).includes(comparisons[i].why),
      );
      if (i < 9) await click("pair:" + (i + 1));
    }
    await click("close");
    await p.reload();
    assert.match(await p.innerText("#pairCount"), /10 \/ 10/);
    await click("go:/tyt/11");
    await click("xStep:2");
    await click("xChoice:1");
    await p.locator(".xHint summary").click();
    assert.equal(await p.innerText(".xHint p"), practice[10].hint);
    await check("extra");
    await click("xAnswer:1");
    await click("xRetry");
    await click("xAnswer:0");
    assert.match(await p.innerText(".xProgress"), /0 \/ 40/);
    await click("xChoice:0");
    await click("xAnswer:0");
    assert.match(await p.innerText(".xProgress"), /1 \/ 40/);
    await click("xPractice");
    await click("xStart:1");
    await click("xJump:3");
    await click("xPick:1");
    const contents = await p.innerText("dialog .xAnswers");
    await check("draft");
    await p.reload();
    await click("xPractice");
    await check("resume");
    await click("xStart:1");
    assert.match(await p.innerText("dialog"), /Soru 4 \/ 6/);
    assert.equal(await p.innerText("dialog .xAnswers"), contents);
    assert.equal(
      await p.getAttribute("dialog .xAnswers .on", "data-do"),
      "xPick:1",
    );
    await click("xJump:5");
    await click("xPick:0");
    await click("xFinish");
    assert.match(await p.innerText("dialog"), /1 doğru · 1 yanlış · 4 boş/);
    await click("close");
    await click("xPractice");
    assert.match(await p.innerText("dialog"), /Son sonuç · 1\/6 doğru/);
    await click("xStart:TYT");
    await click("xJump:6");
    await click("xPick:0");
    await p.reload();
    await click("xPractice");
    await click("xStart:TYT");
    assert.match(await p.innerText("dialog"), /Soru 7 \/ 7/);
    assert.equal(
      await p.getAttribute("dialog .xAnswers .on", "data-do"),
      "xPick:0",
    );
    await click("xFinish");
    await click("close");
    if (width === 320) {
      const errors = await p.evaluate(
        async ({ hints, counts }) => {
          const issues = [];
          const tap = (a) =>
            document.querySelector('[data-do="' + a + '"]').click();
          for (let i = 0; i < hints.length; i++) {
            const changed = new Promise((r) =>
              window.addEventListener("hashchange", r, { once: true }),
            );
            location.hash = "#/tyt-ayt/" + (i + 1);
            await changed;
            tap("xStep:2");
            tap("xChoice:1");
            document.querySelector(".xHint summary").click();
            if (
              document.documentElement.scrollWidth > innerWidth ||
              document.querySelector(".xHint p").innerText !== hints[i]
            )
              issues.push(i + 1);
            tap("xAnswer:0");
            if (
              document.documentElement.scrollWidth > innerWidth ||
              !document.querySelector(".xWhy .good")
            )
              issues.push(i + 1);
          }
          for (let i = 0; i < counts.length; i++) {
            tap("xPractice");
            const details = document.querySelector("dialog details");
            if (details) details.open = true;
            document
              .querySelector('dialog [data-do="xStart:' + i + '"]')
              .click();
            if (document.querySelectorAll(".xJump button").length !== counts[i])
              issues.push("unit " + i);
            for (let j = 0; j < counts[i]; j++) {
              tap("xPick:0");
              tap(j + 1 === counts[i] ? "xFinish" : "xMove:1");
            }
            if (
              !document
                .querySelector("dialog h3")
                .innerText.includes(counts[i] + " net")
            )
              issues.push("score " + i);
            document.querySelector("dialog").close();
          }
          return issues;
        },
        {
          hints: practice.map((q) => q.hint),
          counts: units.map((u) => u.ids.length),
        },
      );
      assert.deepEqual(errors, []);
    }
    assert.deepEqual(errs, []);
    await p.close();
    console.log(width, "px · comparison, practice, review, resume OK");
  }
} finally {
  await browser.close();
}
