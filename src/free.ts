import { elements, pretty } from "./core.ts";
import {
  actions,
  $,
  btn,
  ic,
  icon,
  select,
  modal,
  dlg,
  save,
  state,
  go,
  main,
  say,
  esc,
  fmt,
  type Board,
} from "./ui.ts";
import { nuclearPanel } from "./compare.ts";
import { nucleus } from "./isotopes.ts";
import { vessel } from "./vessel.ts";
import {
  clamp,
  transfer,
  createRoom,
  parts,
  step,
  bond,
  remove,
  makeAtom,
  add,
  symbol,
  library,
  confine,
  bounds,
  rules,
  LIMIT,
  type Room,
  type Species,
  type Material,
} from "./room.ts";
import "./free.css";
let world = createRoom(),
  pending: Material[] = [];
let waitingFirst = false,
  peroxidePending = false;
let selected = -1,
  tool = 0,
  source = 0,
  which = 0,
  model = 0,
  quantity = 1,
  editOrder = 1,
  anchor = -1;
let playing = false,
  electrons = false,
  elapsed = 0,
  collisions = 0,
  frame = 0,
  lastSave = 0;
let arrange: Material | null = null;
let history: Room[] = [],
  redo: Room[] = [],
  events: string[] = [];
let view: ReturnType<typeof vessel> | undefined;
const clock = () => fmt(elapsed, 1) + " sn";
const copy = () => structuredClone(world);
function persist() {
  state.room = world;
  save();
}
function remember() {
  history.push(copy());
  if (history.length > 32) history.shift();
  redo = [];
}
function log(text: string) {
  events.unshift(clock() + " · " + text);
  events.length = Math.min(events.length, 24);
}
function pickPoint(): [number, number, number] {
  const [w, h, d] = bounds(world);
  let point: [number, number, number] = [0, 0, 0],
    best = -1;
  for (let k = 0; k < 32; k++) {
    const x = (Math.random() * 2 - 1) * (w - 1.25),
      y = (Math.random() * 2 - 1) * (h - 1.2),
      z = world.depth ? (Math.random() * 2 - 1) * (d - 1) : 0;
    const space = Math.min(
      ...world.atoms.map((a) =>
        Math.hypot(a.x - x, a.y - y, world.depth ? a.z - z : 0),
      ),
    );
    if (space > best) {
      point = [x, y, z];
      best = space;
    }
  }
  return world.atoms.length ? point : [0, 0, 0];
}
function place(m: Material, num = 1, pos?: [number, number, number]) {
  const len = world.atoms.length;
  for (let i = 0; i < num; i++) {
    const id = add(world, m, ...(pos || pickPoint()));
    if (id < 0) {
      say(
        "Bu ekleme kapasiteyi aşıyor. En fazla " +
          LIMIT +
          " atom kullanabilirsin.",
      );
      break;
    }
    selected = id;
  }
  if (world.atoms.length > len) {
    const inserted = parts(world).filter((g) => g.ids[0] >= len);
    log(
      inserted.length +
        " × " +
        inserted[0].name +
        " · " +
        (world.atoms.length - len) +
        " atom eklendi.",
    );
  }
}
function preset(key: string) {
  const depth = world.depth;
  world = createRoom();
  world.depth = depth;
  elapsed = collisions = 0;
  playing = false;
  events = [];
  anchor = selected = -1;
  arrange = null;
  tool = 0;
  if (key === "water") {
    add(world, "H2", -3.3, -1.25);
    add(world, "O2", 0, 0);
    add(world, "H2", 3.3, 1.25);
    world.atoms.forEach((a, i) => {
      a.vx = i < 2 ? 1 : i >= 4 ? -1 : 0;
      a.vy = i < 2 ? 0.52 : i >= 4 ? -0.52 : 0;
      a.vz = 0;
    });
    log("2H₂ ve O₂ hazır. Isıt ve oynat ile bağların değişimini izle.");
  } else if (key === "peroxide") {
    add(world, "H2O2", -2.7, 0);
    add(world, "H2O2", 2.7, 0);
    world.atoms.forEach((a, i) => {
      a.vx = i < 4 ? 1 : -1;
      a.vy = a.vz = 0;
    });
    log(
      "İki H₂O₂ ile başladın. Isıt ve oynat’a dokun. Sekiz atomun nasıl dağıldığını izle.",
    );
  } else if (key === "ions") {
    add(world, makeAtom(11, 12, 10), -2.4, 0);
    add(world, makeAtom(17, 18, 18), 2.4, 0);
    world.atoms.forEach((a) => {
      a.vx = a.vy = a.vz = 0;
    });
    log("Na⁺ ve Cl⁻ zıt yüklü. Başlat ve çekimi izle.");
  } else if (key === "mix") {
    for (let i = 0; i < 8; i++) add(world, i < 4 ? "He" : "Ne", ...pickPoint());
    log("Helyum ve neon karışımı. Sıcaklığı ve kap genişliğini değiştir.");
  } else if (key === "pair") {
    add(world, library.at(-2)!, -2.9, 0);
    add(world, library.at(-1)!, 2.9, 0);
    log("Etanol ve dimetil eter · Aynı formül, farklı bağlar.");
  } else log("Ortam boş. Bir parçacık ekle.");
}
export function freeHTML() {
  history = [];
  redo = [];
  events = [];
  elapsed = collisions = 0;
  world = state.room ? structuredClone(state.room) : createRoom();
  playing = false;
  anchor = selected = -1;
  tool = source = 0;
  quantity = 1;
  arrange = null;
  electrons = false;
  if (peroxidePending) {
    if (state.room) remember();
    preset("peroxide");
    peroxidePending = false;
  } else if (!state.room && !pending.length) preset("water");
  else if (!pending.length)
    log("Kayıtlı ortam açıldı. Başlat veya yeni bir madde ekle.");
  if (pending.length) {
    for (const m of pending) place(m);
    pending = [];
    tool = 1;
  }
  return `<section id="freeRoom">
 <div class="roomMain">
 <div class="bar roomBar"><div class="toggle">${btn("2B", "dimension:2")}${btn("3B", "dimension:3")}</div><div>${btn("Başlat", "run", "primary")}${btn("Adım", "tick", "neutral", "Simülasyonu bir adım ilerlet")}</div></div>
 <div id="scene" class="paper"><span id="pickedName"></span><canvas tabindex="0" aria-label="Serbest ortam. Seçilen parçacığı ok tuşlarıyla taşı." aria-describedby="inventory"></canvas>
 <div class="sceneActions">${btn(icon("plus") + " Ekle", "openTools", "toTools")}${ic("minus", "cam:out", "Uzaklaştır")}${ic("plus", "cam:in", "Yakınlaştır")}${ic("reset", "cam:reset", "Kamerayı sıfırla")}${btn("Döndür", "cam:rotate")}</div></div>
 <div class="bar meters"><span id="inventory"></span><small id="metric"></small></div>
 <div class="temp"><label for="temperature">Sıcaklık <output id="degrees"></output></label>${btn("−", "heat:-50", "neutral", "50 derece soğut")}<input type="range" min="-250" max="1000" step="1" id="temperature">${btn("+", "heat:50", "neutral", "50 derece ısıt")}</div>
 <div class="bar labOptions"><label><input type="checkbox" id="react"> Tepkimeler</label><label><input type="checkbox" id="electrons"> Elektronlar</label>${btn("Isıt ve oynat", "warm", "link")}</div>
 <p class="eventLine" id="latest" role="status"></p>
 <div class="stackRow roomCommands">${btn("Örnekler", "presets", "neutral")}${btn("Geri al", "rewind")}${btn("Yinele", "forwardRoom")}${btn("Boşalt", "empty")}</div>
 </div>
 <div class="roomSide"><div class="tabs">${["Ekle", "Düzenle", "Bağ kur", "Gözlem"].map((s, i) => btn(s, "tool:" + i)).join("")}</div><div id="tools"></div></div>
 <div class="roomInfo">${btn(icon("info") + " Model nasıl çalışıyor?", "rules", "link")}<small>Eğitim modeli · Hareket ve tepkime eşikleri temsilidir. Gerçek deney koşullarını öngörmez.</small></div></section>`;
}
const input = (
  id: string,
  label: string,
  value: number,
  min: number,
  max: number,
) =>
  `<label>${label}<input id="${id}" type="number" required min="${min}" max="${max}" step="1" value="${value}" inputmode="numeric"></label>`;
function fields(a: Species) {
  return `<div class="particleFields">${input("rp", "Proton", a.p, 1, 118)}${input("rn", "Nötron", a.n, 0, 180)}${input("re", "Elektron", a.e, 0, 120)}</div><small id="description"></small>`;
}
const number = (id: string) => $<HTMLInputElement>("#" + id).valueAsNumber;
function readParticle(): Species {
  return makeAtom(number("rp"), number("rn"), number("re"));
}
function fillDescription() {
  const { p, n, e } = readParticle();
  $("#description").textContent =
    Number.isInteger(p) &&
    elements[p - 1] &&
    Number.isInteger(n) &&
    n >= 0 &&
    n <= 180 &&
    Number.isInteger(e) &&
    e >= 0 &&
    e <= 120
      ? nucleus(p, n).label +
        " · " +
        nucleus(p, n).note +
        " · Yük " +
        (p > e ? "+" : "") +
        (p - e)
      : "Proton 1–118, nötron 0–180, elektron 0–120.";
}
const labelOf = (i: number) => {
  const a = world.atoms[i];
  return (
    i +
    1 +
    ". " +
    nucleus(a.p, a.n).label +
    " · " +
    (a.p - a.e > 0 ? "+" : "") +
    (a.p - a.e)
  );
};
const atomSelect = (id: string, label: string, idx: number) =>
  select(
    id,
    label,
    world.atoms.map((_, i) => labelOf(i)),
    Math.max(0, idx),
  );
function tools() {
  if (tool === 0) {
    return `<div class="flow"><h2>Ortama bırak</h2>
<div class="toggle">${["Atom", "Molekül", "Kayıtlar"].map((s, i) => btn(s, "source:" + i, source === i ? "on" : "")).join("")}</div>
<form class="flow" id="addForm">
${
  source === 0
    ? select(
        "elementChoice",
        "Element seç",
        elements.map((e) => e.z + " · " + e.name + " (" + e.s + ")"),
        which,
      ) + fields(makeAtom(which + 1))
    : source === 1
      ? select(
          "modelChoice",
          "Molekül seç",
          library.map((m) => m.name + " · " + pretty(m.f)),
          model,
        )
      : state.bookmarks.length
        ? select(
            "boardChoice",
            "Kayıtlı model",
            state.bookmarks.map(
              (b, i) =>
                "Model " +
                (state.bookmarks.length - i) +
                " · " +
                b.nodes.length +
                " atom",
            ),
            0,
          )
        : "<p>Henüz kayıtlı molekül yok. Molekül sekmesinde bir yapı kurup kaydet.</p>"
}
${source === 2 && !state.bookmarks.length ? "" : `<div class="amount">${input("amount", "Adet", quantity, 1, LIMIT)}<button class="primary">${icon("plus")} Ekle</button></div>${btn(arrange ? "Yerleştirmeyi iptal et" : "Konum seçerek bırak", "arrange", "neutral")}`}</form>
<h3>Hızlı ekle</h3><div class="quick">${["H", "O", "He", "C", "N", "H2", "O2", "H2O", "CO2", "H2O2"].map((s) => btn(pretty(s), "quick:" + s, "neutral")).join("")}</div>
${btn("Kendi molekülünü kur " + icon("next"), "go:/sandbox/molekul", "link")}
<small>Bir atoma dokunarak düzenle. Molekülü tutup taşı. 3B görünümde boş alanı sürükleyerek döndür.</small></div>`;
  }
  if (tool === 3) {
    return `<div class="flow"><h2>Ortamda neler var?</h2><div id="totals"></div>
<label>Kap genişliği <output id="vol">%${world.volume}</output><input id="volume" type="range" min="40" max="100" value="${world.volume}"></label>
<h3>Gözlem günlüğü</h3><div id="timeline"></div><small>Hareket, yüklerin çekim ve itmesi ile tanımlı net tepkimeler modellenir. Çarpışma sayacı temasları yaklaşık olarak sayar.</small></div>`;
  }
  if (!world.atoms.length)
    return (
      "<p>Önce ortama bir atom veya molekül ekle.</p>" +
      btn("Ekle", "tool:0", "link")
    );
  if (selected < 0 || !world.atoms[selected]) selected = 0;
  const a = world.atoms[selected];
  if (tool === 1)
    return `<div class="flow"><h2>Seçili atom</h2>${atomSelect("choose", "Atom seç", selected)}
<form id="edit" class="flow">${fields(a)}<button class="primary">Uygula</button></form>
${nuclearPanel(a.p, a.n, a.e)}
<div class="stackRow">${btn("Çoğalt", "copyPart", "neutral")}${btn("Atomu sil", "erase:one", "neutral")}${btn("Yapıyı sil", "erase:group", "neutral")}</div>
${world.depth ? btn("Derinliği değiştir", "pushZ", "neutral") : ""}
<small>Proton sayısını değiştirince element değişir. Çekirdek bozunması bu ortamda modellenmez. Bağlar elle düzenlenebilir.</small></div>`;
  anchor = selected;
  let second = world.atoms.findIndex((_, i) => i !== selected);
  return `<div class="flow"><h2>Bağları düzenle</h2><p>İlk atomu seç. Sonra ikinci atoma dokun veya listeden seç.</p>
${select("order", "Bağ türü", ["Bağı kes", "Tekli · 1 elektron çifti", "Çift · 2 elektron çifti", "Üçlü · 3 elektron çifti"], editOrder)}
<label>İlk atom${atomSelect("choose", "İlk atom", selected)}</label>
${second >= 0 ? "<label>İkinci atom" + atomSelect("second", "İkinci atom", second) + "</label>" + btn("Bağı uygula", "linkPair", "primary") + btn("İlkinden ikinciye 1 e⁻ aktar", "transferOne", "neutral") : "<p>Bir atom daha ekle.</p>"}
<div>${world.links.map(([i, j, k]) => btn(i + 1 + " " + symbol(world.atoms[i]) + ["", " — ", " ═ ", " ≡ "][k] + symbol(world.atoms[j]) + " " + (j + 1) + " · Kes", "cutPair:" + i + "," + j, "row")).join("")}</div>
<small>Elle kurulan bağlar taslaktır. Her çizilen yapı kararlı olmayabilir. İyonları bağ çizmeden yan yana getirerek çekimi gözlemle.</small></div>`;
}
function material(): Material {
  return source === 0
    ? readParticle()
    : source === 1
      ? library[model]
      : state.bookmarks[+$<HTMLSelectElement>("#boardChoice").value];
}
function renderTools() {
  $("#tools").innerHTML = tools();
  document
    .querySelectorAll<HTMLElement>('#freeRoom [data-do^="tool:"]')
    .forEach((t, i) => t.classList.toggle("active", tool === i));
  if ($("#rp")) {
    for (const id of ["rp", "rn", "re"]) $("#" + id).oninput = fillDescription;
    fillDescription();
  }
  if ($("#elementChoice"))
    $("#elementChoice").onchange = (e) => {
      which = +(e.target as HTMLSelectElement).value;
      const a = makeAtom(which + 1);
      for (const k of ["p", "n", "e"] as const)
        $<HTMLInputElement>("#r" + k).value = String(a[k]);
      fillDescription();
    };
  if ($("#modelChoice"))
    $("#modelChoice").onchange = (e) =>
      (model = +(e.target as HTMLSelectElement).value);
  if ($("#addForm"))
    $("#addForm").onsubmit = (e) => {
      e.preventDefault();
      if (!$("#amount")) return;
      remember();
      quantity = number("amount");
      arrange = null;
      place(material(), quantity);
      sync(false);
      $('[data-do="arrange"]').textContent = "Konum seçerek bırak";
      showCanvas();
    };
  if ($("#edit"))
    $("#edit").onsubmit = (e) => {
      e.preventDefault();
      remember();
      Object.assign(world.atoms[selected], readParticle());
      log(labelOf(selected) + " olarak değişti.");
      sync();
    };
  if ($("#choose"))
    $("#choose").onchange = (e) => {
      selected = +(e.target as HTMLSelectElement).value;
      waitingFirst = false;
      sync();
    };
  if ($("#order"))
    $("#order").onchange = (e) =>
      (editOrder = +(e.target as HTMLSelectElement).value);
  if ($("#volume")) {
    $("#volume").oninput = (e) => {
      world.volume = +(e.target as HTMLInputElement).value;
      confine(world);
      $("#vol").textContent = "%" + world.volume;
      view?.draw();
    };
    $("#volume").onchange = persist;
  }
}
function metrics() {
  $("#metric").textContent = clock() + " · " + collisions + " çarpışma";
}
function readings() {
  const picked = world.atoms[selected];
  $("#pickedName").textContent = picked
    ? nucleus(picked.p, picked.n).label + " · " + picked.e + " e⁻"
    : "";
  const groups = parts(world),
    counts = new Map<string, number>();
  for (const g of groups) {
    const a = world.atoms[g.ids[0]],
      custom = g.ids.length === 1 && a.p + a.n !== elements[a.p - 1].iso;
    const label =
      (custom ? nucleus(a.p, a.n).symbol : pretty(g.formula)) +
      (g.charge
        ? pretty(
            "^" +
              (Math.abs(g.charge) === 1 ? "" : Math.abs(g.charge)) +
              (g.charge > 0 ? "+" : "-"),
          )
        : "");
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  $("#inventory").textContent =
    [...counts].map(([k, v]) => (v > 1 ? v + " × " : "") + k).join(" + ") ||
    "Boş ortam";
  $("#latest").textContent = arrange
    ? "Bırakmak istediğin boş noktaya dokun."
    : events[0] || "";
  metrics();
  if ($("#totals")) {
    const sum = (k: keyof Species) => world.atoms.reduce((v, a) => v + a[k], 0);
    $("#totals").innerHTML =
      `<p>${world.atoms.length} atom · ${world.links.length} bağlantı · Yük ${sum("p") - sum("e")}</p><small>${sum("p")} proton · ${sum("n")} nötron · ${sum("e")} elektron</small><div class="inventoryList">${groups.map((g) => btn(pretty(g.formula) + " · " + g.name, "locate:" + g.ids[0], "row")).join("")}</div>`;
    $("#timeline").innerHTML = events
      .map((x) => "<p>" + esc(x) + "</p>")
      .join("");
  }
}
function showCanvas() {
  if ($("#scene").getBoundingClientRect().top < 58)
    $("#scene").scrollIntoView({ block: "center" });
}
function temp() {
  const v = $<HTMLInputElement>("#temperature");
  v.value = String(world.temp);
  $("#degrees").textContent = world.temp + " °C";
  $("#scene").style.setProperty(
    "--warm",
    String(Math.max(0, world.temp) / 1000),
  );
}
function sync(full = true) {
  if (full) renderTools();
  $('[data-do="run"]').textContent = playing ? "Duraklat" : "Başlat";
  for (const k of [2, 3]) {
    const t = $('[data-do="dimension:' + k + '"]'),
      on = world.depth === (k === 3);
    t.classList.toggle("on", on);
    t.setAttribute("aria-pressed", String(on));
  }
  $('[data-do="cam:rotate"]').hidden = !world.depth;
  $<HTMLInputElement>("#react").checked = world.auto;
  $<HTMLInputElement>("#electrons").checked = electrons;
  $<HTMLButtonElement>('[data-do="rewind"]').disabled = !history.length;
  $<HTMLButtonElement>('[data-do="forwardRoom"]').disabled = !redo.length;
  temp();
  readings();
  view?.draw();
  persist();
}
function evolve() {
  const result = step(world, 1 / 60);
  elapsed += 1 / 60;
  collisions += result.event ? Math.max(result.hits, 1) : result.hits;
  if (result.event) {
    log(
      result.event +
        (result.event.startsWith("2H₂O₂")
          ? " · Dört H ve dört O korundu. İki su ve bir oksijen molekülü oluştu."
          : result.event.startsWith("2H₂ +")
            ? " · Dört H ve iki O şimdi iki su molekülünde."
            : " · Atom sayısı korundu, bağlar değişti."),
    );
    readings();
    persist();
  }
}
function animate() {
  let prev = performance.now(),
    carry = 0,
    refresh = 0;
  function loop(now: number) {
    if (playing && !document.hidden && !dlg.open) {
      carry += Math.min(0.08, (now - prev) / 1000);
      while (carry >= 1 / 60) {
        evolve();
        carry -= 1 / 60;
      }
      view?.draw();
      if (now - refresh > 200) {
        metrics();
        refresh = now;
      }
      if (now - lastSave > 3000) {
        persist();
        lastSave = now;
      }
    }
    prev = now;
    frame = requestAnimationFrame(loop);
  }
  frame = requestAnimationFrame(loop);
}
function stopMotion() {
  playing = false;
  $('[data-do="run"]').textContent = "Başlat";
}
function join(i: number, j: number, k: number) {
  if (
    k === 0 &&
    !world.links.some(([a, b]) => (a === i && b === j) || (a === j && b === i))
  ) {
    say("Bu iki atom arasında bağ yok.");
    return;
  }
  if (i === j) {
    say("İki farklı atom seç.");
    return;
  }
  remember();
  stopMotion();
  bond(world, i, j, k);
  log(
    symbol(world.atoms[i]) +
      " ve " +
      symbol(world.atoms[j]) +
      " · " +
      (k
        ? ["", "Tekli", "Çift", "Üçlü"][k] + " bağ taslağı."
        : "Bağ kaldırıldı."),
  );
  sync();
}
function selectOnStage(i: number, x: number, y: number, z: number) {
  if (arrange && i >= 0) {
    say("Yerleştirmek için boş bir nokta seç.");
    return;
  }
  if (arrange && i < 0) {
    remember();
    place(arrange, 1, [x, y, z]);
    arrange = null;
    sync();
    return;
  }
  if (i < 0) {
    selected = -1;
    anchor = -1;
    tool = 0;
    sync();
    return;
  }
  stopMotion();
  if (tool === 2 && !waitingFirst && anchor >= 0 && anchor !== i) {
    join(anchor, i, editOrder);
    waitingFirst = true;
    return;
  }
  waitingFirst = false;
  selected = i;
  if (tool !== 2) tool = 1;
  sync();
}
export function mountRoom() {
  if (!$("#freeRoom")) return;
  view = vessel($<HTMLCanvasElement>("#scene canvas"), {
    room: () => world,
    selected: () => selected,
    showElectrons: () => electrons,
    grab: () => {
      stopMotion();
      remember();
    },
    select: selectOnStage,
    save: () => sync(false),
  });
  $("#temperature").oninput = (e) => {
    world.temp = +(e.target as HTMLInputElement).value;
    temp();
    view?.draw();
  };
  $("#temperature").onchange = () => {
    log("Sıcaklık " + world.temp + " °C.");
    sync(false);
  };
  $("#react").onchange = () => {
    world.auto = !world.auto;
    log(
      world.auto
        ? "Tanımlı tepkimeler açık."
        : "Tepkimeler kapalı. Bağlar kendiliğinden değişmez.",
    );
    sync(false);
  };
  $("#electrons").onchange = () => {
    electrons = !electrons;
    log(
      electrons
        ? "Mavi noktalar bağda paylaşılan çiftleri ve kalan dış katman elektronlarını temsil eder."
        : "Elektron gösterimi kapandı.",
    );
    sync(false);
  };
  sync();
  animate();
}
export function leaveRoom() {
  if (view) {
    persist();
    cancelAnimationFrame(frame);
    view.disconnect();
    view = undefined;
    playing = false;
  }
}
window.addEventListener("pagehide", () => {
  if (view) persist();
});
actions.tryPeroxide = () =>
  modal(
    "Oksijenler nereye gidiyor?",
    `<p>İki hidrojen peroksit molekülünde dört H ve dört O var. İki su molekülü oluştuğunda geriye kaç oksijen atomu kalır?</p>
<div class="stackRow">${[0, 2, 4].map((n) => btn(n + " atom", "predictO:" + n, "neutral")).join("")}</div>
<p id="forecast" role="status"></p>
<small>Örnek, serbest ortamdaki düzenin yerini alır. Aynı ekranda Geri al ile önceki düzenine dönebilirsin.</small>${btn("Serbest ortamda dene", "loadPeroxide", "primary")}`,
  );
actions.predictO = (a) => {
  $("#forecast").textContent =
    (a === "2" ? "Doğru! " : "Birlikte sayalım. ") +
    "İki su molekülü iki oksijen atomu kullanır. Kalan iki O atomu bir O₂ molekülü oluşturur.";
};
actions.loadPeroxide = () => {
  peroxidePending = true;
  go("/sandbox/serbest");
};
actions.sendAtom = (a) => {
  const [p, n, e] = a.split(",").map(Number);
  pending = [makeAtom(p, n, e)];
  go("/sandbox/serbest");
};
actions.isomerRoom = () => {
  pending = library.slice(-2);
  go("/sandbox/serbest");
};
export function sendBoard(board: Board) {
  pending = [structuredClone(board)];
  go("/sandbox/serbest");
}
actions.openTools = () => {
  actions.tool("0", main);
  $(".roomSide").scrollIntoView({ block: "start" });
};
actions.tool = (a) => {
  waitingFirst = +a === 2;
  tool = +a;
  arrange = null;
  anchor = -1;
  if (tool === 1 || tool === 2) stopMotion();
  sync();
};
actions.source = (a) => {
  source = +a;
  arrange = null;
  sync();
};
actions.arrange = () => {
  if (!$<HTMLFormElement>("#addForm").reportValidity()) return;
  stopMotion();
  arrange = arrange ? null : material();
  $('[data-do="arrange"]').textContent = arrange
    ? "Yerleştirmeyi iptal et"
    : "Konum seçerek bırak";
  readings();
  showCanvas();
};
actions.quick = (a) => {
  arrange = null;
  if ($('[data-do="arrange"]'))
    $('[data-do="arrange"]').textContent = "Konum seçerek bırak";
  remember();
  place(a);
  sync(false);
  showCanvas();
};
actions.dimension = (a) => {
  world.depth = a === "3";
  sync(false);
};
actions.run = () => {
  playing = !playing;
  sync(false);
};
actions.tick = () => {
  stopMotion();
  remember();
  for (let i = 0; i < 12; i++) evolve();
  sync(false);
};
actions.heat = (a) => {
  world.temp = clamp(world.temp + Number(a), -250, 1000);
  log("Sıcaklık " + world.temp + " °C.");
  sync(false);
};
actions.warm = () => {
  remember();
  world.temp = Math.max(world.temp, 350);
  playing = true;
  log(
    world.auto
      ? "Sıcak ortam · Uygun çarpışmaları izle."
      : "Tepkimeler kapalı. Tanecikler hızlanıyor.",
  );
  sync(false);
};
actions.cam = (a) => view?.camera(a);
actions.transferOne = () => {
  const to = +$<HTMLSelectElement>("#second").value;
  if (to === selected) return say("İki farklı atom seç.");
  if (world.atoms[selected].e === 0 || world.atoms[to].e >= 120)
    return say("Bu yönde elektron aktarılamıyor.");
  remember();
  stopMotion();
  transfer(world, selected, to);
  electrons = true;
  log(
    symbol(world.atoms[selected]) +
      " → " +
      symbol(world.atoms[to]) +
      " · Bir elektron aktarıldı. Toplam yük değişmedi.",
  );
  sync();
};
actions.linkPair = () =>
  join(selected, +$<HTMLSelectElement>("#second").value, editOrder);
actions.cutPair = (a) => {
  const [i, j] = a.split(",").map(Number);
  join(i, j, 0);
};
actions.locate = (a) => {
  stopMotion();
  selected = +a;
  tool = 1;
  sync();
  showCanvas();
};
actions.pushZ = () => {
  remember();
  view?.move(selected, world.atoms[selected].z > 1.5 ? -3 : 1);
  sync(false);
};
const activeIds = () => parts(world).find((g) => g.ids.includes(selected))!.ids;
actions.erase = (a) => {
  remember();
  remove(world, a === "one" ? [selected] : activeIds());
  selected = -1;
  log("Seçim silindi.");
  sync();
};
actions.copyPart = () => {
  const ids = activeIds(),
    start = world.atoms.length;
  if (start + ids.length > LIMIT) return say("Önce ortamda yer aç.");
  remember();
  const [x, y, z] = pickPoint(),
    center = world.atoms[selected];
  for (const i of ids) {
    const a = world.atoms[i];
    world.atoms.push({
      ...a,
      x: a.x - center.x + x,
      y: a.y - center.y + y,
      z: a.z - center.z + z,
    });
  }
  for (const [a, b, k] of world.links.slice())
    if (ids.includes(a))
      bond(world, start + ids.indexOf(a), start + ids.indexOf(b), k);
  confine(world);
  selected = start;
  log("Seçili yapı çoğaltıldı.");
  sync();
};
function swap(from: Room[], to: Room[]) {
  if (!from.length) return;
  to.push(copy());
  world = from.pop()!;
  selected = anchor = -1;
  tool = 0;
  arrange = null;
  playing = false;
  log("Ortam geri yüklendi.");
  sync();
}
actions.rewind = () => swap(history, redo);
actions.forwardRoom = () => swap(redo, history);
actions.empty = () => {
  remember();
  preset("empty");
  sync();
};
actions.presets = () =>
  modal(
    "Başlangıç ortamı",
    "<p>Seçtiğin örnek ortamın yerini alır. Geri al ile önceki düzenine dönebilirsin.</p>" +
      [
        "Su oluşumu · 2H₂ + O₂",
        "İyon çekimi · Na⁺ ve Cl⁻",
        "Gaz karışımı · He ve Ne",
        "İzomerler · Etanol ve dimetil eter",
        "Peroksidin ayrışması · 2H₂O₂",
        "Boş ortam",
      ]
        .map((s, i) =>
          btn(
            s,
            "setup:" + ["water", "ions", "mix", "pair", "peroxide", "empty"][i],
            "row",
          ),
        )
        .join(""),
  );
actions.setup = (a) => {
  dlg.close();
  remember();
  preset(a);
  sync();
  showCanvas();
};
actions.rules = () =>
  modal(
    "Serbest ortam · 2.1",
    `<p>Bir atomu veya hazır molekülü ekle. Konum seçerek bırak ile tek kopyayı istediğin yere koy. Bir parçacığı sürükle ya da Düzenle bölümünden seçip tuvale odaklanarak ok tuşlarıyla taşı. 3B görünümde arka planı sürükleyerek kabı döndür.</p><p>Isı arttıkça ortalama hareket hızlanır. Zıt yükler birbirini çeker, aynı işaretli yükler birbirini iter. Bir çizgi bir ortak elektron çiftini temsil eder. Noktalar öğretim simgesidir, elektron yörüngeleri veya kesin konumlar değildir.</p><h3>Desteklenen net dönüşümler</h3>${rules.map((r) => "<span>" + r.label + (r.heat ? " · Isıtılmış ortam" : "") + "</span>").join("")}<p>Isıtılmış örnekler için kullanılan 300 °C eşiği yalnızca simülasyon kontrolüdür. Gerçek tutuşma sıcaklığı veya deney tarifi değildir. Bir çarpışmada tüm gereken maddeler kapta varsa net dönüşüm uygulanır. Ara basamaklar, hız, enerji dengesi ve nükleer bozunma hesaplanmaz. Diğer yapılar hareket eder ancak ürün tahmini yapılmaz.</p><p>En fazla ${LIMIT} atom. Ortam otomatik kaydedilir. Eski kayıtlarını da kullanabilirsin.</p>`,
  );
