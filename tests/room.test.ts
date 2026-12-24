import { test } from "node:test";
import assert from "node:assert/strict";
import { nucleus, relatives, compare } from "../src/isotopes.ts";
import {
  createRoom,
  add,
  parts,
  step,
  bond,
  validRoom,
  makeAtom,
} from "../src/room.ts";
test("He-7 and its relatives", () => {
  assert.equal(nucleus(2, 5).label, "Helyum-7");
  assert.equal(nucleus(2, 5).status, "U");
  assert.equal(nucleus(2, 2).status, "S");
  assert.equal(nucleus(2, 170).status, "-");
  assert.equal(compare(2, 5, 2, 2), "İzotop");
  assert.equal(compare(2, 5, 3, 5), "İzoton");
  assert.equal(compare(2, 5, 3, 4), "İzobar");
  assert.ok(relatives(2, 5, "İzoton").some((e) => e.p === 4 && e.n === 5));
});
test("heat and contact rearrange bonds and conserve each particle", () => {
  const r = createRoom();
  for (const f of ["H2", "O2", "H2"]) add(r, f, 0, 0);
  r.atoms[0].n = 1;
  const inventory = () => r.atoms.map(({ p, n, e }) => [p, n, e]);
  const original = inventory();
  step(r, 0.016);
  assert.equal(parts(r).length, 3);
  r.temp = 800;
  for (let i = 0; i < 900; i++) step(r, 1 / 60);
  assert.deepEqual(
    parts(r).map((g) => g.formula),
    ["H2O", "H2O"],
  );
  assert.deepEqual(inventory(), original);
  assert.ok(validRoom(r));
});
test("manual ion, bonds, backups", () => {
  const r = createRoom();
  add(r, makeAtom(2, 5, 1), 1, 1);
  add(r, "H", 0, 0);
  add(r, "H", 1, 0);
  bond(r, 1, 2, 1);
  assert.equal(parts(r)[1].formula, "H2");
  bond(r, 1, 2, 0);
  assert.equal(parts(r).length, 3);
  assert.ok(!validRoom({ ...r, links: [[0, 30, 1]] }));
});
import { transfer, rules, symbol, library } from "../src/room.ts";
test("an electron can transfer from sodium to chlorine", () => {
  const r = createRoom();
  add(r, "Na", -2, 0);
  add(r, "Cl", 2, 0);
  assert.equal(transfer(r, 0, 1), true);
  assert.deepEqual(
    r.atoms.map((a) => a.p - a.e),
    [1, -1],
  );
  assert.equal(transfer(r, 0, 0), false);
  r.atoms[0].e = 0;
  assert.equal(transfer(r, 0, 1), false);
});
test("each rule uses actual graph composition, preserves nuclei, and respects the switch", () => {
  for (const rule of rules) {
    const r = createRoom();
    for (const f of rule.from) add(r, f, 0, 0);
    const before = r.atoms.map((a) => [symbol(a), a.e, a.n]);
    r.auto = false;
    r.temp = 800;
    assert.equal(step(r, 0).event, "");
    r.auto = true;
    // Restore the same point of contact after the collision-only check.
    const fresh = createRoom();
    fresh.temp = 800;
    for (const f of rule.from) add(fresh, f, 0, 0);
    assert.equal(step(fresh, 0).event, rule.label);
    assert.deepEqual(
      parts(fresh)
        .map((g) => g.formula)
        .sort(),
      [...rule.to].sort(),
    );
    assert.deepEqual(
      fresh.atoms.map((a) => [symbol(a), a.e, a.n]),
      before,
    );
  }
});
test("3D custom structures, isomers and capacity stay valid", () => {
  const r = createRoom();
  r.depth = true;
  for (const m of library.slice(-2)) add(r, m, 0, 0);
  assert.deepEqual(
    parts(r).map((g) => g.name),
    ["Etanol", "Dimetil eter"],
  );
  assert.ok(r.atoms.some((a) => a.z !== 0));
  while (r.atoms.length < 96) add(r, "He", 0, 0);
  assert.equal(add(r, "Ne", 0, 0), -1);
  for (let i = 0; i < 6; i++) step(r, 1 / 60);
  assert.ok(validRoom(r));
});
