import { elements, bySymbol, models } from "./core.ts";
import { layout, type Model, type Link, type Point } from "./models.ts";
import type { Board } from "./ui.ts";

export type Species = { p: number; n: number; e: number };
export type Particle = Species & {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
};
export type Room = {
  atoms: Particle[];
  links: Link[];
  temp: number;
  depth: boolean;
  auto: boolean;
  volume: number;
};
export const LIMIT = 96;
export const createRoom = (): Room => ({
  atoms: [],
  links: [],
  temp: 25,
  depth: false,
  auto: true,
  volume: 100,
});
export const makeAtom = (
  p: number,
  n = elements[p - 1].iso - p,
  e = p,
): Species => ({ p, n, e });
export const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
export const symbol = (a: Species) => elements[a.p - 1].s;
export const radius = (a: Species) =>
  a.p === 1 ? 0.34 : a.p === 2 ? 0.39 : 0.46;
const inRange = (x: number, l: number, h: number) =>
  Number.isInteger(x) && l <= x && x <= h;
export function validRoom(r: Room) {
  if (
    !r ||
    !Array.isArray(r.atoms) ||
    r.atoms.length > LIMIT ||
    !Array.isArray(r.links) ||
    r.links.length > 3 * LIMIT ||
    !inRange(r.temp, -250, 1000) ||
    !inRange(r.volume, 40, 100) ||
    typeof r.depth !== "boolean" ||
    typeof r.auto !== "boolean"
  )
    return false;
  const seen = new Set<string>();
  return (
    r.atoms.every(
      (a) =>
        a &&
        inRange(a.p, 1, 118) &&
        inRange(a.n, 0, 180) &&
        inRange(a.e, 0, 120) &&
        [a.x, a.y, a.z, a.vx, a.vy, a.vz].every(
          (x) => Number.isFinite(x) && Math.abs(x) < 100,
        ),
    ) &&
    r.links.every((l) => {
      if (!Array.isArray(l) || l.length !== 3) return false;
      let [a, b, k] = l,
        id = [a, b].sort().join("-");
      if (
        !inRange(a, 0, r.atoms.length - 1) ||
        !inRange(b, 0, r.atoms.length - 1) ||
        a === b ||
        !inRange(k, 1, 3) ||
        seen.has(id)
      )
        return false;
      seen.add(id);
      return true;
    })
  );
}
const isomer = (ether: boolean): Model => ({
  name: ether ? "Dimetil eter" : "Etanol",
  f: "C2H6O",
  angle: 109.5,
  atoms: ether
    ? "C O C H H H H H H".split(" ")
    : "C C O H H H H H H".split(" "),
  links: [
    [0, 1, 1],
    [1, 2, 1],
    [0, 3, 1],
    [0, 4, 1],
    [0, 5, 1],
    [ether ? 2 : 1, 6, 1],
    [ether ? 2 : 1, 7, 1],
    [2, 8, 1],
  ],
  coords: [
    [-1, -0.3, 0],
    [0, 0.4, 0],
    [1, -0.3, 0],
    [-1.75, 0.15, 0.55],
    [-1.45, -1.15, -0.35],
    [-1.05, 0.05, -0.96],
    ...((ether
      ? [
          [1.75, 0.15, 0.55],
          [1.45, -1.15, -0.35],
        ]
      : [
          [0, 1, 0.84],
          [0, 1, -0.84],
        ]) as Point[]),
    ether ? [1.05, 0.05, -0.96] : [1.9, 0.2, 0],
  ],
});
export const library = [...models, isomer(false), isomer(true)];
const shorthand = (s: string[], links: Link[]) =>
  s
    .map(
      (el, i) =>
        el +
        ":" +
        links
          .filter(([a, b]) => a === i || b === i)
          .map(([a, b, o]) => o + s[a === i ? b : a])
          .sort()
          .join("."),
    )
    .sort()
    .join("/");
const known = new Map(library.map((m) => [shorthand(m.atoms, m.links), m]));
export function parts(r: Room) {
  const adjacent = r.atoms.map(() => [] as number[]);
  for (const [i, j] of r.links) {
    adjacent[i].push(j);
    adjacent[j].push(i);
  }
  const seen = new Set<number>(),
    groups: {
      ids: number[];
      formula: string;
      name: string;
      charge: number;
      known: boolean;
    }[] = [];
  r.atoms.forEach((a, i) => {
    if (seen.has(i)) return;
    const ids = [i];
    seen.add(i);
    for (const id of ids)
      for (const j of adjacent[id])
        if (!seen.has(j)) {
          seen.add(j);
          ids.push(j);
        }
    const symbols = ids.map((j) => symbol(r.atoms[j])),
      charge = ids.reduce((s, j) => s + r.atoms[j].p - r.atoms[j].e, 0);
    const links = r.links
      .filter(([a]) => ids.includes(a))
      .map(([a, b, k]): Link => [ids.indexOf(a), ids.indexOf(b), k]);
    const model = known.get(shorthand(symbols, links));
    const count = [...new Set(symbols)]
      .sort()
      .map((s) => {
        const n = symbols.filter((x) => x === s).length;
        return s + (n > 1 ? n : "");
      })
      .join("");
    groups.push({
      ids,
      formula: model?.f || count,
      name:
        ids.length === 1
          ? elements[a.p - 1].name
          : charge
            ? "Yüklü yapı"
            : model?.name || "Özel yapı",
      charge,
      known: ids.length === 1 || !!model,
    });
  });
  return groups;
}
export function bond(r: Room, i: number, j: number, k: number) {
  if (i === j || !r.atoms[i] || !r.atoms[j] || !inRange(k, 0, 3)) return;
  r.links = r.links.filter(
    ([a, b]) => !((a === i && b === j) || (a === j && b === i)),
  );
  if (k && r.links.length < LIMIT * 3) r.links.push([i, j, k]);
}
export function remove(r: Room, ids: number[]) {
  const keep = r.atoms.map((_, i) => i).filter((i) => !ids.includes(i));
  r.atoms = keep.map((i) => r.atoms[i]);
  r.links = r.links
    .filter(([a, b]) => keep.includes(a) && keep.includes(b))
    .map(([a, b, k]) => [keep.indexOf(a), keep.indexOf(b), k]);
}
export type Material = Species | string | Model | Board;
export function add(r: Room, what: Material, x: number, y: number, z = 0) {
  const start = r.atoms.length;
  const m =
    typeof what === "string"
      ? library.find((m) => m.f === what)
      : "coords" in what
        ? what
        : undefined;
  const b = typeof what === "object" && "nodes" in what ? what : undefined;
  const atoms: Species[] = m
    ? m.atoms.map((s) => makeAtom(bySymbol(s).z))
    : b
      ? b.nodes.map((a) => makeAtom(bySymbol(a.s).z))
      : [
          typeof what === "string"
            ? makeAtom(bySymbol(what).z)
            : (what as Species),
        ];
  if (!atoms.length || start + atoms.length > LIMIT) return -1;
  const links = m?.links || b?.links || [];
  if (r.links.length + links.length > 3 * LIMIT) return -1;
  let coords: Point[] = [[0, 0, 0]];
  if (m) {
    const flat =
      m.f === "C2H6O"
        ? [
            [-1, -0.25],
            [0, 0.4],
            [1, -0.25],
            [-1.95, 0.2],
            [-1.75, -1],
            [-0.72, -1.25],
            ...(m.atoms[1] === "O"
              ? [
                  [1.75, -1],
                  [0.72, -1.25],
                ]
              : [
                  [-0.48, 1.4],
                  [0.48, 1.4],
                ]),
            [1.95, 0.2],
          ]
        : layout(m).map(([u, v]) => [u / 82, v / 82]);
    coords = m.coords.map(([u, v, w], i) => {
      const scale = m.atoms.length === 5 ? 1 / Math.sqrt(3) : 1;
      return r.depth
        ? [u * scale, -v * scale, w * scale]
        : [flat[i][0], flat[i][1], w * scale];
    });
  } else if (b) coords = b.nodes.map((n) => [n.x / 85, n.y / 85, 0]);
  const center = [0, 1, 2].map(
    (k) => coords.reduce((s, v) => s + v[k], 0) / coords.length,
  );
  const angle = Math.random() * Math.PI * 2;
  atoms.forEach(({ p, n, e }, i) => {
    const [dx, dy, dz] = coords[i].map((d, k) => (d - center[k]) * 1.19);
    r.atoms.push({
      p,
      n,
      e,
      x: x + dx,
      y: y + dy,
      z: z + dz,
      vx: Math.cos(angle),
      vy: Math.sin(angle),
      vz: Math.sin(angle * 3) * 0.65,
    });
  });
  r.links.push(...links.map(([a, b, k]): Link => [a + start, b + start, k]));
  confine(r);
  return start;
}
export function bounds(r: Room) {
  return [(6 * r.volume) / 100, 4.4, 3.2] as const;
}
export function confine(r: Room) {
  const [w, h, d] = bounds(r);
  for (const a of r.atoms) {
    const size = radius(a);
    if (Math.abs(a.x) > w - size) {
      a.vx = -Math.sign(a.x) * Math.abs(a.vx);
      a.x = Math.sign(a.x) * (w - size);
    }
    if (Math.abs(a.y) > h - size) {
      a.vy = -Math.sign(a.y) * Math.abs(a.vy);
      a.y = Math.sign(a.y) * (h - size);
    }
    if (Math.abs(a.z) > d - size) {
      a.vz = -Math.sign(a.z) * Math.abs(a.vz);
      a.z = Math.sign(a.z) * (d - size);
    }
  }
}
export const rules = [
  {
    from: ["H2", "O2", "H2"],
    to: ["H2O", "H2O"],
    heat: true,
    label: "2H₂ + O₂ → 2H₂O",
  },
  {
    from: ["CH4", "O2", "O2"],
    to: ["CO2", "H2O", "H2O"],
    heat: true,
    label: "CH₄ + 2O₂ → CO₂ + 2H₂O",
  },
  { from: ["C", "O2"], to: ["CO2"], heat: true, label: "C + O₂ → CO₂" },
  {
    from: ["H2O2", "H2O2"],
    to: ["H2O", "H2O", "O2"],
    heat: true,
    label: "2H₂O₂ → 2H₂O + O₂",
  },
  { from: ["H", "H"], to: ["H2"], heat: false, label: "H + H → H₂" },
  { from: ["O", "O"], to: ["O2"], heat: false, label: "O + O → O₂" },
  { from: ["N", "N"], to: ["N2"], heat: false, label: "N + N → N₂" },
  { from: ["H", "Cl"], to: ["HCl"], heat: false, label: "H + Cl → HCl" },
  { from: ["Cl", "Cl"], to: ["Cl2"], heat: false, label: "Cl + Cl → Cl₂" },
];
export function distance(a: Particle, b: Particle, depth: boolean) {
  return Math.hypot(a.x - b.x, a.y - b.y, depth ? a.z - b.z : 0);
}
// A rule represents a net equation. Reuse actual atoms so isotope and electron counts survive.
function interact(r: Room, contacts: [number, number][]) {
  const groups = parts(r).filter(
    (g) => g.known && g.ids.every((i) => r.atoms[i].p === r.atoms[i].e),
  );
  for (const rule of rules) {
    if (rule.heat && r.temp < 300) continue;
    for (const [a, b] of contacts) {
      const left = groups.find((g) => g.ids.includes(a)),
        right = groups.find((g) => g.ids.includes(b));
      if (!left || !right || left === right) continue;
      const rest = [...rule.from];
      for (const g of [left, right]) {
        const i = rest.indexOf(g.formula);
        if (i >= 0) rest.splice(i, 1);
      }
      if (rest.length !== rule.from.length - 2) continue;
      const extra = rest.length
        ? groups.find((g) => g !== left && g !== right && g.formula === rest[0])
        : undefined;
      if (rest.length && !extra) continue;
      const pool = [...left.ids, ...right.ids, ...(extra?.ids || [])];
      const near = r.atoms[a],
        x = near.x,
        y = near.y,
        z = near.z;
      r.links = r.links.filter(([i]) => !pool.includes(i));
      rule.to.forEach((f, j) => {
        const model = library.find((m) => m.f === f)!;
        const ids = model.atoms.map(
          (s) =>
            pool.splice(
              pool.findIndex((i) => symbol(r.atoms[i]) === s),
              1,
            )[0],
        );
        const dir = (2 * Math.PI * j) / rule.to.length;
        const flat = layout(model);
        ids.forEach((i, k) => {
          const obj = r.atoms[i];
          obj.x = x + Math.cos(dir) + flat[k][0] / 70;
          obj.y = y + Math.sin(dir) + flat[k][1] / 70;
          obj.z = z;
          obj.vx = 1.8 * Math.cos(dir);
          obj.vy = 1.8 * Math.sin(dir);
        });
        r.links.push(
          ...model.links.map(([i, k, t]): Link => [ids[i], ids[k], t]),
        );
      });
      confine(r);
      return rule.label;
    }
  }
  return "";
}
// Fixed-time, bounded particle model. Distances, velocities and activation are illustrative.
export function step(r: Room, dt: number) {
  const atoms = r.atoms,
    depth = r.depth,
    heat = Math.sqrt((r.temp + 273.15) / 298.15),
    contacts: [number, number][] = [];
  let hits = 0;
  for (const a of atoms) {
    const target = 1.6 * heat * Math.sqrt(8 / (a.p + a.n + 7)),
      speed = Math.hypot(a.vx, a.vy, depth ? a.vz : 0);
    const scale = 1 + Math.min(2, target / Math.max(0.001, speed) - 1) * dt * 3;
    a.vx = clamp(a.vx * scale, -6, 6);
    a.vy = clamp(a.vy * scale, -6, 6);
    a.vz = clamp(a.vz * (depth ? scale : 1), -6, 6);
    a.x += dt * a.vx;
    a.y += dt * a.vy;
    if (depth) a.z += dt * a.vz;
  }
  const connected = new Set(
    r.links.map(([i, j]) => Math.min(i, j) * LIMIT + Math.max(i, j)),
  );
  for (let i = 0; i < atoms.length; i++)
    for (let j = i + 1; j < atoms.length; j++) {
      if (connected.has(i * LIMIT + j)) continue;
      const a = atoms[i],
        b = atoms[j];
      let x = b.x - a.x,
        y = b.y - a.y,
        z = depth ? b.z - a.z : 0;
      const d = Math.sqrt(x * x + y * y + z * z) || 0.0001,
        size = radius(a) + radius(b);
      if (d <= 0.0001) x = d;
      x /= d;
      y /= d;
      z /= d;
      const force =
        (clamp((a.p - a.e) * (b.p - b.e), -3, 3) * dt * 2) / (d * d + 0.2);
      let impulse = force;
      if (
        d < size + 0.13 &&
        r.auto &&
        a.p === a.e &&
        b.p === b.e &&
        [1, 6, 7, 8, 17].includes(a.p) &&
        [1, 6, 7, 8, 17].includes(b.p)
      )
        contacts.push([i, j]);
      if (d < size) {
        const gap = (size - d) * 0.5;
        a.x -= x * gap;
        b.x += x * gap;
        a.y -= y * gap;
        b.y += y * gap;
        a.z -= z * gap;
        b.z += z * gap;
        const v = (a.vx - b.vx) * x + (a.vy - b.vy) * y + (a.vz - b.vz) * z;
        if (v > 0) {
          hits++;
          impulse += v * 0.96;
        }
      }
      if (impulse) {
        a.vx -= impulse * x;
        a.vy -= impulse * y;
        a.vz -= impulse * z;
        b.vx += impulse * x;
        b.vy += impulse * y;
        b.vz += impulse * z;
      }
    }
  const neighbors = atoms.map(() => [] as number[]);
  for (const [i, j] of r.links) {
    neighbors[i].push(j);
    neighbors[j].push(i);
  }
  function constrain(
    a: Particle,
    b: Particle,
    length: number,
    strength: number,
  ) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      dz = depth ? b.z - a.z : 0;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
    const factor = ((d - length) * strength) / d;
    a.x += dx * factor;
    a.y += dy * factor;
    a.z += dz * factor;
    b.x -= dx * factor;
    b.y -= dy * factor;
    b.z -= dz * factor;
  }
  for (const [i, j, k] of r.links) {
    const a = atoms[i],
      b = atoms[j];
    constrain(a, b, 1.2 - (k - 1) * 0.08, 0.45);
    const dx = (b.vx - a.vx) * 0.12,
      dy = (b.vy - a.vy) * 0.12,
      dz = (b.vz - a.vz) * 0.12;
    a.vx += dx;
    a.vy += dy;
    a.vz += dz;
    b.vx -= dx;
    b.vy -= dy;
    b.vz -= dz;
  }
  neighbors.forEach((ids, center) => {
    if (ids.length < 2 || ids.length > 4) return;
    const central = atoms[center],
      isWater =
        central.p === 8 &&
        ids.length === 2 &&
        ids.every((i) => atoms[i].p === 1);
    const angle = isWater
      ? 104.5
      : ids.length === 2 && central.p === 6
        ? 175
        : ids.length === 4
          ? 109.5
          : ids.length === 3 && central.p === 7
            ? 107
            : 115;
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        constrain(
          atoms[ids[i]],
          atoms[ids[j]],
          2.4 * Math.sin((angle * Math.PI) / 360),
          0.1,
        );
  });
  confine(r);
  return {
    hits,
    event: r.auto && contacts.length ? interact(r, contacts) : "",
  };
}

// Move one electron without changing the total charge or either nucleus.
export function transfer(r: Room, from: number, to: number) {
  const donor = r.atoms[from],
    acceptor = r.atoms[to];
  if (!donor || !acceptor || from === to || donor.e < 1 || acceptor.e >= 120)
    return false;
  donor.e--;
  acceptor.e++;
  return true;
}
