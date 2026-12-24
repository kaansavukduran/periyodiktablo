import test from "node:test";
import assert from "node:assert/strict";
import {
  topics,
  bank,
  units,
  boundary,
  sample,
  validBook,
  countFor,
} from "../src/exam/data.ts";
import { families } from "../src/families.ts";
import { cats, elements, lessons } from "../src/core.ts";

test("Each table colour has an example in its own family", () => {
  assert.equal(families.length, cats.length);
  families.forEach((f, i) => {
    assert.equal(elements[f.example - 1].cat, i);
    assert.ok(f.fact && f.where && f.use && f.extra);
  });
});
test("Courses are ordered and all questions, examples and links are complete", () => {
  assert.equal(boundary, 40);
  assert.equal(topics.length, 87);
  assert.equal(units.length, 19);
  assert.deepEqual(
    units.flatMap((u) => u.ids),
    topics.map((t) => t.id),
  );
  for (const t of topics) {
    assert.equal(units[t.unit].stage, t.id < boundary ? "TYT" : "AYT");
    assert.ok(t.title && t.intro && t.concept);
    assert.equal(t.example.length, 3, t.title);
    assert.ok(t.example.every((s) => s.trim()));
    assert.ok(t.related === 0 || lessons[t.related - 1]);
  }
  assert.equal(bank.length, 107);
  assert.equal(new Set(bank.map((q) => q.question)).size, bank.length);
  bank.forEach((q, i) => {
    assert.equal(i, q.id);
    assert.ok(q.question && q.why && topics[q.lesson]);
    assert.equal(q.options.length, 5);
    assert.equal(new Set(q.options).size, 5);
    assert.ok(q.options.every((s) => s.trim()));
  });
});
test("First mini exams use separate questions, later exams stay in their stage", () => {
  for (const stage of ["TYT", "AYT"] as const) {
    for (const first of [true, false]) {
      const qs = sample(stage, first);
      assert.equal(new Set(qs).size, countFor(stage));
      assert.ok(
        qs.every(
          (q) =>
            units[topics[q.lesson].unit].stage === stage &&
            (!first || q.id >= topics.length),
        ),
      );
    }
  }
});
test("Exam backups reject unknown questions, duplicate lessons and incorrect score totals", () => {
  const book = {
    last: 1,
    done: [0],
    misses: [106],
    scores: [{ stage: "TYT" as const, right: 5, wrong: 1, blank: 1 }],
  };
  assert.ok(validBook(book));
  for (const change of [
    { last: 87 },
    { done: [0, 0] },
    { misses: [107] },
    { scores: [{ ...book.scores[0], blank: 2 }] },
  ])
    assert.ok(!validBook({ ...book, ...change }));
});
