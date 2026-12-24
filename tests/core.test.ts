import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parse,
  elements,
  review,
  phase,
  gas,
  reactions,
  lessons,
  models,
} from "../src/core.ts";
test("118 elements", () => {
  assert.equal(elements.length, 118);
  assert.equal(new Set(elements.map((e) => e.s)).size, 118);
  elements.forEach((e, i) => {
    assert.equal(e.z, i + 1);
    assert.equal(
      e.shell.reduce((a, b) => a + b),
      e.z,
    );
  });
  assert.equal(elements[7].group, 16);
});
test("formula", () => {
  for (const [f, c, q] of [
    ["H₂O", { H: 2, O: 1 }, 0],
    ["H₂O₂", { H: 2, O: 2 }, 0],
    ["2H₂O", { H: 4, O: 2 }, 0],
    ["Ca(OH)₂", { Ca: 1, O: 2, H: 2 }, 0],
    ["SO₄²⁻", { S: 1, O: 4 }, -2],
    ["Na⁺", { Na: 1 }, 1],
    ["CO", { C: 1, O: 1 }, 0],
    ["Co", { Co: 1 }, 0],
  ] as const) {
    const a = parse(f);
    assert.deepEqual(a.count, c);
    assert.equal(a.charge, q);
  }
  for (const f of ["", "2", "o", "H0", "(H", "Qq", "H()2", "Na)2", "<script>"])
    assert.throws(() => parse(f));
});
test("review spacing", () => {
  let a = review(undefined, true, 0);
  assert.equal(a.due, 86400000);
  assert.equal(review(a, true, 100).stage, 1);
  assert.equal(review(a, true, a.due).stage, 2);
});
test("experiments", () => {
  assert.equal(phase(20, 1), "Sıvı");
  assert.equal(phase(105, 1), "Gaz");
  assert.equal(phase(105, 2), "Sıvı");
  assert.equal(gas(300, 10), 2 * gas(300, 20));
});
test("content", () => {
  assert.equal(lessons.length, 60);
  assert.ok(models.length >= 30);
  assert.equal(reactions.length, 12);
  for (const [left, right] of reactions) {
    const total = (side: string) =>
      parse(
        side
          .split(" + ")
          .map((part) => {
            let { count } = parse(part);
            return Object.entries(count)
              .map(([s, n]) => s + n)
              .join("");
          })
          .join(""),
      ).count;
    assert.deepEqual(total(left), total(right));
  }
});
import { applicationQuestions } from "../src/lessons.ts";
test("all lessons have 3 complete question types and real exercises", () => {
  assert.equal(applicationQuestions.length, lessons.length);
  lessons.forEach((l, i) => {
    assert.equal(Object.values(l).filter(Boolean).length, 9);
    assert.equal(applicationQuestions[i].filter(Boolean).length, 4);
    if (l.view.startsWith("m") && l.view !== "metal")
      assert.ok(models.find((m) => m.f === l.view.slice(1)));
    if (l.view.startsWith("f")) parse(l.view.slice(1));
  });
});
test("model compositions match all formulas", () => {
  for (const m of models) {
    assert.deepEqual(parse(m.atoms.join("")).count, parse(m.f).count);
    assert.equal(m.coords.length, m.atoms.length);
    for (const [a, b] of m.links) assert.ok(m.atoms[a] && m.atoms[b]);
  }
});
