import { test } from "node:test";
import assert from "node:assert/strict";
import { story, stories, drills, hint, writing } from "../src/naming.ts";
import { models, parse, pretty } from "../src/core.ts";
import { clues } from "../src/clues.ts";

test("Model and formula explanations cover every catalog entry", () => {
  for (const { f, name } of models) {
    assert.equal(story(f)?.[0], name);
    assert.doesNotMatch(story(f)![1], /undefined/);
  }
  for (const key of Object.keys(stories)) {
    assert.doesNotMatch(writing(parse(key)), /undefined/);
  }
  assert.equal(story("H4O2"), undefined);
  assert.equal(story("H2O2+"), undefined);
  assert.match(story("H2O2")![1], /tek bağ/);
  assert.match(story("CO2")![1], /O=C=O/);
  assert.match(story("C2H6O")![1], /dimetil eter/);
  assert.equal(clues.length, 20);
});
test("Prompts accept chemical subscripts and keep coefficients separate", () => {
  for (const f of drills) {
    assert.ok(story(f));
    assert.equal(hint(pretty(f), f), "");
    assert.equal(hint(f, f), "");
    assert.ok(hint("2" + f, f));
    assert.ok(hint(f + "+", f));
  }
  assert.match(hint("2H₂O", "H2O2"), /iki ayrı su/);
  assert.match(hint("Co", "CO"), /kobalt/);
  assert.match(hint("H₂O", "H2O2"), /İkinci oksijeni/);
  assert.match(hint("CaO2H2", "Ca(OH)2"), /paranteze/);
  assert.match(writing(parse("2H2O")), /4 H/);
});
