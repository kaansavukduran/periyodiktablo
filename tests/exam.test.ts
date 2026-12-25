import test from "node:test";
import assert from "node:assert/strict";
import {
  topics,
  practice,
  bank,
  units,
  boundary,
  sample,
  validBook,
  countFor,
} from "../src/exam/data.ts";
import { families, comparisons } from "../src/families.ts";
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
  assert.equal(bank.length, 194);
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
            (!first || (q.id >= topics.length && q.id < 107)),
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
    { misses: [bank.length] },
    { scores: [{ ...book.scores[0], blank: 2 }] },
  ])
    assert.ok(!validBook({ ...book, ...change }));
});
test("All families have two different atoms and an explained comparison", () => {
  assert.equal(comparisons.length, cats.length);
  comparisons.forEach((c, i) => {
    assert.ok(elements[c.other - 1] && c.other !== families[i].example);
    assert.equal(new Set(c.choices).size, 3);
    assert.ok(c.question && c.why);
  });
});
test("Practice questions have hints and do not replace old review IDs", () => {
  assert.equal(practice.length, topics.length);
  assert.equal(bank[106].lesson, 83);
  practice.forEach((q, i) => {
    assert.equal(q.lesson, i);
    assert.equal(q.id, 107 + i);
    assert.ok(q.hint.length > 14);
  });
});
test("Only complete, resumable tests with matching stages and valid answers are restored", () => {
  const data = {
    last: 1,
    done: [],
    misses: [192],
    scores: [],
    unitScores: [null, 2],
  };
  const items = units[0].ids.map((i) => ({
    id: practice[i].id,
    order: [4, 3, 1, 2, 0],
    pick: -1,
  }));
  const draft = { paper: 0, cursor: 4, items };
  assert.ok(validBook({ ...data, drafts: [draft] }));
  for (const change of [
    { cursor: items.length },
    { paper: 1 },
    { items: items.slice(1) },
    { items: [...items].fill(items[0]) },
    ...[{ order: [1, 1, 2, 3, 4] }, { id: 4 }, { pick: 5 }, { pick: null }].map(
      (c) => ({ items: [{ ...items[0], ...c }, ...items.slice(1)] }),
    ),
  ])
    assert.ok(!validBook({ ...data, drafts: [{ ...draft, ...change }] }));
  assert.ok(!validBook({ ...data, drafts: [draft, draft] }));
  assert.ok(!validBook({ ...data, unitScores: [7] }));
});
