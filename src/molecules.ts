import { sendBoard } from "./free.ts";
import { bySymbol, models, elements, pretty, parse } from "./core.ts";
import { layout, color, type Model, type Link, modelFor } from "./models.ts";
import {
  actions,
  modal,
  main,
  $,
  btn,
  select,
  type Board,
  state,
  save,
  go,
  dlg,
  say,
  esc,
} from "./ui.ts";
const empty = (): Board => ({ nodes: [], links: [] });
let board = empty(),
  free = false,
  chosen = -1,
  order = 1,
  undo: Board[] = [],
  redo: Board[] = [],
  message = "",
  pending = "",
  goal = "";
const valence: Record<string, number> = {
  H: 1,
  O: 2,
  C: 4,
  N: 3,
  F: 1,
  Cl: 1,
  Br: 1,
  I: 1,
  Si: 4,
  B: 3,
  S: 2,
  P: 3,
};
const snapshot = () => structuredClone(board);
function remember() {
  undo.push(snapshot());
  if (undo.length > 60) undo.shift();
  redo = [];
}
function redraw(msg = "") {
  if (free) {
    state.board = board;
    save();
  }
  message = msg;
  $("#builder").innerHTML = buildHTML();
  bindBoard();
}
export function startBoard(s: string, isFree: boolean) {
  free = isFree;
  chosen = -1;
  undo = [];
  redo = [];
  order = 1;
  message = "";
  goal = "";
  board = free ? state.board : empty();
  if (s && modelFor(s)) addModel(modelFor(s)!);
  if (free && pending) {
    addNode(pending);
    pending = "";
    save();
  }
  return `<div id="builder">${buildHTML()}</div>`;
}
actions.addLab = (s) => {
  pending = s;
  go("/sandbox/molekul");
};
function addNode(s: string) {
  if (board.nodes.length >= 60) {
    say("En çok 60 atom ekleyebilirsin.");
    return;
  }
  remember();
  const center = [
    [320, 135],
    [239, 197],
    [401, 197],
    [320, 235],
    [320, 42],
    [150, 140],
    [490, 140],
  ].find(([x, y]) =>
    board.nodes.every((n) => Math.hypot(n.x - x, n.y - y) > 72),
  );
  if (center) {
    board.nodes.push({ s, x: center[0], y: center[1] });
    return;
  }
  let slot = 0;
  while (
    slot < 54 &&
    board.nodes.some(
      (n) =>
        Math.hypot(
          62 + (slot % 9) * 64 - n.x,
          36 + Math.floor(slot / 9) * 58 - n.y,
        ) < 48,
    )
  )
    slot++;
  board.nodes.push({
    s,
    x: 62 + (slot % 9) * 64,
    y: Math.min(325, 36 + Math.floor(slot / 9) * 58),
  });
}
function addModel(m: Model) {
  if (board.nodes.length + m.atoms.length > 60) {
    say("Önce birkaç atom sil.");
    return;
  }
  remember();
  const base = board.nodes.length,
    pts = layout(m);
  let [x, y] = base ? [140, 108] : [320, 178];
  for (const spot of [
    [320, 178],
    [132, 105],
    [508, 244],
    [132, 244],
    [508, 105],
    [320, 104],
    [320, 245],
  ]) {
    if (
      pts.every(([a, b]) =>
        board.nodes.every(
          (n) => Math.hypot(n.x - spot[0] - a, n.y - spot[1] - b) > 56,
        ),
      )
    ) {
      [x, y] = spot;
      break;
    }
  }
  m.atoms.forEach((s, i) =>
    board.nodes.push({ s, x: x + pts[i][0], y: y + pts[i][1] }),
  );
  board.links.push(
    ...m.links.map(([a, b, o]): Link => [a + base, b + base, o]),
  );
}
function connected(id: number) {
  let ids = new Set([id]);
  for (const i of ids)
    for (const [a, b] of board.links) {
      if (a === i) ids.add(b);
      if (b === i) ids.add(a);
    }
  return [...ids];
}
function signature(atoms: string[], links: Link[]) {
  return atoms
    .map(
      (s, i) =>
        s +
        links
          .filter(([a, b]) => a === i || b === i)
          .map(([a, b, n]) => n + atoms[a === i ? b : a])
          .sort()
          .join(","),
    )
    .sort()
    .join("/");
}
function groups() {
  let seen = new Set<number>(),
    arr: { f: string; m?: Model; ids: number[] }[] = [];
  board.nodes.forEach((node, id) => {
    if (seen.has(id)) return;
    let ids = connected(id);
    ids.forEach((i) => seen.add(i));
    let atoms = ids.map((i) => board.nodes[i].s),
      links = board.links
        .filter(([a]) => ids.includes(a))
        .map(([a, b, n]): Link => [ids.indexOf(a), ids.indexOf(b), n]);
    let sig = signature(atoms, links),
      m = models.find((x) => signature(x.atoms, x.links) === sig);
    let f =
      m?.f ||
      [...new Set(atoms)]
        .sort()
        .map(
          (s) =>
            s +
            (atoms.filter((x) => x === s).length === 1
              ? ""
              : atoms.filter((x) => x === s).length),
        )
        .join("");
    arr.push({ f, m, ids });
  });
  return arr;
}
let illustration = 0;
export function drawing(
  b: Board,
  interactive = false,
  highlight = "",
  box = "0 0 640 360",
) {
  const gloss = "gloss" + ++illustration;
  return `<svg class="molecule" viewBox="${box}" aria-label="${b.nodes.map((n) => bySymbol(n.s).name).join(", ")}">
<defs><radialGradient id="${gloss}" cx="33%" cy="22%" r="82%"><stop stop-color="white" stop-opacity=".7"/><stop offset=".43" stop-color="white" stop-opacity=".02"/><stop offset=".74" stop-color="#352449" stop-opacity=".05"/><stop offset="1" stop-color="#261630" stop-opacity=".32"/></radialGradient></defs>
${b.links
  .map(([i, j, o], idx) => {
    const a = b.nodes[i],
      b2 = b.nodes[j],
      dx = b2.x - a.x,
      dy = b2.y - a.y;
    return `<g data-end="${b2.s}" transform="translate(${a.x} ${a.y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})" ${interactive ? 'data-do="cut:' + idx + '"' : ""}><path d="M0 0H${Math.hypot(dx, dy)}" stroke="transparent" stroke-width="30"/>${Array.from({ length: o }, (_, k) => `<path d="M0 ${(k - (o - 1) / 2) * 8}h${Math.hypot(dx, dy)}" stroke="#475164" stroke-width="5"/>`).join("")}</g>`;
  })
  .join("")}
${b.nodes.map(({ x, y, s }, i) => `<g data-atom="${s}" transform="translate(${x} ${y})" ${interactive ? 'data-node="' + i + '"' : ""} opacity="${highlight && highlight !== s ? 0.28 : 1}"><circle r="${s === "H" ? 22 : 27}" fill="${color(s)}" stroke="${(interactive && i === chosen) || s === highlight ? "#a74413" : "#27304166"}" stroke-width="${(interactive && i === chosen) || s === highlight ? 5 : 1.5}"/><circle r="${s === "H" ? 22 : 27}" fill="url(#${gloss})"/><text y="7" text-anchor="middle" font-size="21" font-weight="650" fill="${["C", "I", "Br"].includes(s) ? "white" : "#161823"}">${s}</text></g>`).join("")}</svg>`;
}
export function picture(m: Model, highlight = "") {
  const pts = layout(m);
  const svg = drawing(
    {
      nodes: m.atoms.map((s, i) => ({ s, x: pts[i][0], y: pts[i][1] })),
      links: m.links,
    },
    false,
    highlight,
    m.f === "H2O2"
      ? "-124 -89 248 174"
      : m.atoms.length === 2
        ? "-105 -55 210 110"
        : m.atoms.length === 3
          ? "-135 -80 270 160"
          : "-135 -116 270 232",
  );
  return m.f !== "H2O2"
    ? svg
    : svg.replace(
        "</svg>",
        '<g class="peroxideLink"><path d="M0 -8V-44H-36M0 -44H36" fill="none" stroke="#ac4221" stroke-width="1.6"/><circle r="5" fill="#ac4221"/><text text-anchor="middle" y="-56" x="14" fill="#893318" font-size="15" font-weight="650">Peroksit grubu</text></g></svg>',
      );
}
function buildHTML() {
  const list = groups(),
    m = list.find((g) => g.ids.includes(chosen))?.m || list.find((g) => g.m)?.m;
  const labels = [...new Set(list.map((g) => g.f))].map((f) => {
    let count = list.filter((g) => g.f === f).length;
    return (count > 1 ? count : "") + pretty(f);
  });
  return `<div class="flow">
<div class="bar">${select("models", "Hazır molekül", ["Hazır molekül seç", ...models.map((m) => m.name + " · " + pretty(m.f))], 0)}${btn("Tüm elementler", "allAtoms", "neutral")}</div>
<div class="stackRow palette">${"H C N O F P S Cl Na Mg Ca"
    .split(" ")
    .map((s) => btn(s, "node:" + s, "neutral", bySymbol(s).name + " ekle"))
    .join("")}</div>
<div class="bar"><div class="stackRow">${["Tekli", "Çift", "Üçlü"].map((v, i) => btn(["— ", "═ ", "≡ "][i] + v, "order:" + i, order === i + 1 ? "on" : "")).join("")}</div><div>${btn("Geri al", "undo", "", "", !undo.length)}${btn("Yinele", "redo", "", "", !redo.length)}</div></div>
${goal ? "<b>Görev · " + pretty(goal) + " kur</b>" : ""}
<div class="paper board">${drawing(board, true, "", board.nodes.every((n) => n.x >= 192 && n.x <= 448 && n.y >= 80 && n.y <= 268) ? "155 55 330 245" : "0 0 640 360")}${!list.length ? '<div class="empty">Bir elemente dokun veya hazır bir molekül seç.</div>' : ""}</div>
<div class="bar"><h2>${labels.join(" + ") || "Boş ortam"}</h2>${m ? btn("Neden bu ad?", "whyName:" + m.f, "link") + btn(m.name + " · 3B incele", "three:" + m.f, "primary") : ""}</div>
<p role="status">${goal && list.some((g) => g.m?.f === goal) ? "Başardın! " + pretty(goal) + " modelin hazır. " : ""}${message || (chosen >= 0 ? bySymbol(board.nodes[chosen].s).name + " seçildi. Bağlamak için ikinci atomu seç." : "İki atomu sırayla seçerek bağ kur. Bağı kaldırmak için çizgiye dokun.")}</p>
<div class="stackRow">${btn("Sil", "del", "neutral", "Seçili atomu sil", chosen < 0)}${btn("Çoğalt", "dup", "neutral", "Seçili yapıyı çoğalt", chosen < 0)}${btn("Temizle", "wipe", "neutral", "", !list.length)}${btn("Kaydet", "bookmark", "neutral", "", !list.length)}${btn("Kayıtlar", "saved", "neutral")}${btn("Serbest ortama ekle", "sendBoard", "neutral", "", !list.length)}${btn("Görev al", "mission", "link")}</div>
<details><summary>Klavye ile düzenle · ${board.nodes.length} atom, ${board.links.length} bağlantı</summary><div class="stackRow">${board.nodes.map((n, i) => btn(n.s + " " + (i + 1), "pick:" + i, i === chosen ? "on" : "neutral")).join("")}${board.links.map(([a, b], i) => btn(a + 1 + "–" + (b + 1) + " bağını kes", "cut:" + i)).join("")}</div></details>
<small>Çizim bir taslaktır. Yalnızca katalogla eşleşen yapılar adlandırılır. Basit bağ kuralları kararlılık veya tepkime tahmini yapmaz.</small></div>`;
}
function pick(i: number) {
  if (chosen < 0 || chosen === i) {
    chosen = chosen === i ? -1 : i;
    redraw();
    return;
  }
  const a = chosen,
    b = i,
    link = board.links.find(
      ([u, v]) => (u === a && v === b) || (u === b && v === a),
    );
  for (const id of [a, b]) {
    const s = board.nodes[id].s,
      max = valence[s],
      used = board.links
        .filter((l) => l !== link && l.slice(0, 2).includes(id))
        .reduce((n, l) => n + l[2], 0);
    if (
      (!max || used + order > max) &&
      !(
        order === 3 &&
        [board.nodes[a].s, board.nodes[b].s].sort().join("") === "CO" &&
        !used
      )
    ) {
      chosen = -1;
      redraw(
        !max
          ? "Bu element için kovalent bağ modeli desteklenmiyor. İyonik bağı 28. derste incele."
          : s +
              " için bu modelde en fazla " +
              max +
              " bağ birimi var. Önce bir bağı kaldır.",
      );
      return;
    }
  }
  remember();
  if (link) link[2] = order;
  else board.links.push([a, b, order]);
  // Center a completed single model so its 2D projection reads like the lesson.
  const parts = groups();
  if (parts.length === 1 && parts[0].m) {
    const m = parts[0].m;
    const available = layout(m).map(([x, y], i) => ({
      s: m.atoms[i],
      x: x + 320,
      y: y + 178,
    }));
    for (const atom of board.nodes) {
      const index = available.findIndex((n) => n.s === atom.s);
      const [pos] = available.splice(index, 1);
      atom.x = pos.x;
      atom.y = pos.y;
    }
  }
  chosen = -1;
  redraw();
}
export function bindBoard() {
  if (!$("#builder")) return;
  $("#models").onchange = (e) => {
    const idx = +(e.target as HTMLSelectElement).value;
    if (idx) addModel(models[idx - 1]);
    redraw();
  };
  const svg = document.querySelector<SVGSVGElement>(".board svg")!;
  svg.querySelectorAll<SVGGElement>("[data-node]").forEach((g) => {
    g.onpointerdown = (e) => {
      const i = +g.dataset.node!,
        n = board.nodes[i],
        pt = (ev: PointerEvent) =>
          new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
            svg.getScreenCTM()!.inverse(),
          ),
        p = pt(e),
        start = { ...n };
      let moved = false;
      g.setPointerCapture(e.pointerId);
      g.onpointermove = (ev) => {
        const q = pt(ev);
        if (!moved && Math.hypot(q.x - p.x, q.y - p.y) < 6) return;
        if (!moved) remember();
        moved = true;
        const box = svg.viewBox.baseVal;
        n.x = Math.max(
          box.x + 28,
          Math.min(box.x + box.width - 28, start.x + q.x - p.x),
        );
        n.y = Math.max(
          box.y + 28,
          Math.min(box.y + box.height - 28, start.y + q.y - p.y),
        );
        g.setAttribute("transform", "translate(" + n.x + " " + n.y + ")");
      };
      g.onpointerup = () => {
        g.onpointermove = null;
        if (!moved) pick(i);
        else redraw();
      };
      g.onpointercancel = () => redraw();
    };
  });
}
actions.pick = (a) => pick(+a);
actions.node = (s) => {
  dlg.close();
  addNode(s);
  redraw();
};
actions.order = (a) => {
  order = +a + 1;
  redraw();
};
actions.cut = (i) => {
  remember();
  board.links.splice(+i, 1);
  chosen = -1;
  redraw("Bağ kaldırıldı.");
};
actions.del = () => {
  remember();
  board.nodes.splice(chosen, 1);
  board.links = board.links
    .filter(([a, b]) => a !== chosen && b !== chosen)
    .map(([a, b, n]) => [a > chosen ? a - 1 : a, b > chosen ? b - 1 : b, n]);
  chosen = -1;
  redraw();
};
actions.dup = () => {
  const ids = connected(chosen),
    offset = board.nodes.length;
  if (offset + ids.length > 60) return say("En çok 60 atom eklenebilir.");
  remember();
  const dx = board.nodes[chosen].x < 320 ? 145 : -145;
  board.nodes.push(
    ...ids.map((i) => ({
      ...board.nodes[i],
      x: Math.max(28, Math.min(612, board.nodes[i].x + dx)),
    })),
  );
  board.links.push(
    ...board.links
      .filter(([i]) => ids.includes(i))
      .map(([a, b, n]): Link => [
        offset + ids.indexOf(a),
        offset + ids.indexOf(b),
        n,
      ]),
  );
  chosen = -1;
  redraw();
};
actions.wipe = () => {
  remember();
  board = empty();
  chosen = -1;
  redraw();
};
actions.undo = () => {
  redo.push(snapshot());
  board = undo.pop()!;
  chosen = -1;
  redraw();
};
actions.redo = () => {
  undo.push(snapshot());
  board = redo.pop()!;
  chosen = -1;
  redraw();
};
actions.allAtoms = () =>
  modal(
    "Element ekle",
    elements
      .map((e) =>
        btn(e.z + " · " + e.name + " (" + e.s + ")", "node:" + e.s, "row"),
      )
      .join(""),
  );
actions.bookmark = () => {
  state.bookmarks.unshift(snapshot());
  save();
  say("Model kayıtlarına eklendi.");
};
actions.saved = () =>
  modal(
    "Kayıtlı modeller",
    state.bookmarks
      .map((b, i) =>
        btn(
          "Model " +
            (state.bookmarks.length - i) +
            " · " +
            b.nodes.length +
            " atom",
          "load:" + i,
          "row",
        ),
      )
      .join("") || "<p>Model kurup Kaydet düğmesine dokun.</p>",
  );
actions.load = (i) => {
  dlg.close();
  remember();
  board = structuredClone(state.bookmarks[+i]);
  chosen = -1;
  redraw();
};
actions.mission = () => {
  goal = models[(models.findIndex((m) => m.f === goal) + 1) % 8].f;
  redraw("Elementleri ekle ve aralarındaki bağları kur.");
};
actions.three = async (f) => {
  const m = modelFor(f)!;
  modal(
    m.name + " · " + pretty(f),
    `<div id="three" class="paper">${picture(m)}</div><p id="picked">3B model yükleniyor…</p><div class="stackRow" id="camera"></div><small>İdealize edilmiş geometri · ${m.angle ? "Yaklaşık bağ açısı " + m.angle + "°" : "İki atomlu molekül"} · Uzaklıklar ölçekli değildir.</small>`,
  );
  try {
    const lib = await import("./three.ts");
    if (dlg.open && $("#three")) lib.show(m);
  } catch {
    if ($("#picked"))
      $("#picked").textContent =
        "Bu cihazda 3B açılamadı. 2B modeli inceleyebilirsin.";
  }
};

actions.sendBoard = () => sendBoard(board);
