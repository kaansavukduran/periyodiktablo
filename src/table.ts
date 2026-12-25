import { challengeLink } from "./familyQuiz.ts";
import { clues } from "./clues.ts";
import { families } from "./families.ts";
import { nuclearPanel } from "./compare.ts";
import { elements, cats, review, type Progress } from "./core.ts";
import {
  state,
  $,
  actions,
  btn,
  ic,
  icon,
  main,
  modal,
  dlg,
  save,
  fmt,
  esc,
  select,
  go,
  say,
} from "./ui.ts";
import { setAtom, atomHTML } from "./atom.ts";
type El = (typeof elements)[number];
const colors = [
  "#ffac91",
  "#ebd78a",
  "#9dc7f5",
  "#a2ddd9",
  "#b6d994",
  "#71dfbb",
  "#d9a7eb",
  "#bcb4ff",
  "#ffa6bf",
  "#e8bd96",
];
const pos = (e: El) =>
  e.p +
  ". periyot · " +
  (e.group
    ? e.group + ". grup"
    : cats[e.cat] + " dizisi, " + (e.col - 2) + ". sıra");
const category = (e: El) =>
  cats[e.cat] +
  ([0, 1, 2, 3, 8, 9].includes(e.cat)
    ? " · Metal"
    : [6, 7].includes(e.cat) && e.z < 117
      ? " · Ametal"
      : "");
function familyText(i: number) {
  const f = families[i];
  return `<small>${f.where}</small><p>${f.fact}</p><p>${f.use}</p><p>${f.extra}</p>`;
}
function familyGuide() {
  return `<section class="families"><h2 tabindex="-1">Renkler ne anlatıyor?</h2>
 <p>Tablo proton sayısına göre sıralanır. Dış elektronların düzeni belirli aralıklarla tekrar eder. Bu yüzden aynı sütundaki elementler çoğu zaman benzer bağlar kurar.</p>
 <p>Renkler benzer özellikleri bir araya getirir. Bir renk birkaç sütunu kapsayabilir. Bir renge bakarak elementin elektriği iletip iletmeyeceğini veya nasıl bağ kuracağını tahmin edebilirsin. Elektron alıp veren atom yük kazanır. Buna <b>iyon</b> denir.</p>
 ${challengeLink()}<div class="familyRows">${families.map((f, i) => `<details id="family${i}" ${filter === i ? "open" : ""} style="--family:${colors[i]}"><summary><b>${cats[i]} ${icon("down")}</b>${f.fact}</summary><small>${f.where}</small><p>${f.use}</p><p>${f.extra}</p>${btn(icon("target") + " Karşılaştır ve tahmin et", "pair:" + i, "link")}<div class="stackRow">${btn("Tabloda göster", "showClass:" + i, "link")}${btn(elements[f.example - 1].name + " örneği", "element:" + f.example, "neutral")}</div></details>`).join("")}</div>
 <small>Bu renkler genel eğilimleri gösterir. Çok ağır ve kısa ömürlü elementlerin bazı özellikleri tahmine dayanır.</small>${btn("TYT · Element ailelerini çalış " + icon("next"), "go:/tyt/11", "link")}</section>`;
}
actions.showClass = (a) => {
  filter = +a;
  query = "";
  mode = "grid";
  sel = families[filter].example;
  update();
  $("#results").scrollIntoView({ block: "start" });
  const box = $(".tableScroll"),
    cell = box.querySelector<HTMLElement>(".cell.selected");
  if (cell) box.scrollTop = cell.offsetTop - box.clientHeight / 2;
};
export function elementDetail(e: El, lesson = false) {
  let unstable = e.z > 83 || [43, 61].includes(e.z);
  return `<div class="flow elementInfo" style="--tint:${colors[e.cat]}"><div class="detailHead"><div class="tile"><small>${e.z}</small><b>${e.s}</b></div><div><h2>${e.name}</h2><strong>${category(e)}</strong><p>${pos(e)}</p></div></div>
<div class="props">${[
    ["Atom numarası", e.z],
    [
      unstable ? "Örnek izotop" : "Atom kütlesi",
      unstable ? e.s + "-" + e.iso : fmt(e.mass, 6) + " u",
    ],
    ["Proton", e.z],
    ["Elektron (nötr)", e.z],
    ["Nötron (" + e.s + "-" + e.iso + ")", e.iso - e.z],
    ["Katmanlar", e.shell.join(" · ")],
  ]
    .map(([l, x]) => `<div><small>${l}</small><strong>${x}</strong></div>`)
    .join("")}</div>
<details class="classDetail"><summary>${cats[e.cat]} ne demek?</summary>${familyText(e.cat)}</details>${nuclearPanel(e.z, e.iso - e.z, e.z)}<p>${e.use}</p><p>${["Bir elektron vererek +1 yüklü iyon oluşturabilir.", "İki elektron vererek +2 yüklü iyon oluşturabilir.", "Metalik bağlar kurar. Birçok geçiş metali farklı yüklerde iyon oluşturabilir.", "Katı hâldeki metal yapısında metalik bağ görülür.", "Genellikle elektron paylaşarak bağ kurar.", "Birçok bileşiğinde elektron paylaşarak kovalent bağ kurar.", "Genellikle bir elektron alabilir ya da bir ortak bağ kurabilir.", "Soy gazlar genellikle tek atom hâlinde bulunur.", "Bileşiklerinde +3 yükü yaygındır.", "Radyoaktiftir. Bazı üyeleri farklı yüklerde iyonlar oluşturur."][e.cat]}${e.z >= 104 ? " Süper ağır elementlerde sınıf ve elektron düzeni gibi bilgiler tahmine dayanabilir." : e.s === "Po" ? " Polonyumun sınıflandırması kaynağa göre değişir." : ""}</p>
<div class="stackRow">${lesson ? btn("Tabloda bul", "go:/tablo/" + e.z, "primary") : btn("Atomu incele", "inspect:" + e.z, "neutral")}${btn("Ezberle", "train:" + e.z, "neutral")}${btn("Sandbox’a ekle", "addLab:" + e.s, "neutral")}</div></div>`;
}
actions.inspect = (z) => {
  setAtom(+z);
  modal(elements[+z - 1].name, atomHTML(true));
};
let filter = -1,
  query = "",
  mode = "grid",
  size = 52,
  scroll = 0,
  sel = 0;
const skills = ["İsim", "Simge", "Atom numarası", "Konum"];
const learned = (z: number, k: number) =>
  (state.progress[z + "-" + k]?.stage || 0) >= 3;
const mastered = (e: El) => skills.every((_, i) => learned(e.z, i));
const due = () =>
  Object.keys(state.progress).filter(
    (k) => state.progress[k].due <= Date.now(),
  );
const nextSet = () =>
  (Math.floor((elements.find((e) => !mastered(e))?.z || 118) - 1) / 5) | 0;
export function summary() {
  return `<div class="flow"><h3>${elements.filter(mastered).length} / 118 element öğrenildi</h3><p>İlk 20 element · ${elements.slice(0, 20).filter(mastered).length} / 20</p>${skills.map((s, i) => `<div class="bar">${s}<span>${elements.filter((e) => learned(e.z, i)).length} / 118</span></div>`).join("")}<small>Her beceriyi üç farklı tekrar gününde doğru yanıtla. Bugün ${due().length} soru tekrar bekliyor.</small></div>`;
}
function matches(e: El) {
  let q = query.trim().toLocaleLowerCase("tr").replaceAll("ı", "i");
  return (
    (filter < 0 || e.cat === filter) &&
    (!q ||
      e.name.toLocaleLowerCase("tr").replaceAll("ı", "i").includes(q) ||
      e.s.toLowerCase().includes(q) ||
      String(e.z) === q)
  );
}
function overview(study: boolean) {
  const map = `<svg aria-hidden="true" viewBox="0 0 216 111">${elements.map((e) => `<rect x="${(e.col - 1) * 12 + 1}" y="${(e.row - 1) * 12 + 1}" width="10" height="10" rx="1.6" fill="${colors[e.cat]}"/>`).join("")}<rect id="viewport" width="72" height="110" x="1" y="0" fill="#ffffff14" stroke="#fff" stroke-width="2"/></svg>`;
  return `<div class="overview">${study ? map : btn(map + "Renkleri öğren", "go:/tablo/renkler", "miniFamily", "Renkler ne anlatıyor?")}<div>${btn("1–6", "jump:0", "neutral", "İlk gruplara git")}${btn("7–12", "jump:6", "neutral", "Orta gruplara git")}${btn("13–18", "jump:12", "neutral", "Son gruplara git")}</div></div>`;
}
actions.jump = (a) => {
  const box = $(".tableScroll");
  box.scrollLeft = +a * ($(".cell").offsetWidth + 4);
};
let deck: number[] = [],
  correct = 0,
  tries = 0;
actions.clue = (v) => {
  const start = +v * 5;
  deck = shuffle([start, start + 1, start + 2, start + 3, start + 4]);
  correct = tries = 0;
  clueCard();
};
function clueCard() {
  const k = deck[0],
    first = Math.floor(k / 5) * 5;
  if (!deck.length) {
    modal(
      "Tur tamamlandı",
      `<p>5 sorudan ${correct} tanesini ilk denemede bildin.</p>${btn("Başka bir grup seç", "chooseClues", "neutral")}${btn("Çalışmaya geç", "mode:study", "primary")}`,
    );
    return;
  }
  modal(
    "Hangi elementim?",
    `<small>Soru ${6 - deck.length} / 5 · İlk denemede ${correct} doğru</small><h3>${clues[k][0]}</h3><div class="clueOptions">${elements
      .slice(first, first + 5)
      .map((e) =>
        btn(`<b>${e.s}</b>${e.name}`, "guessElement:" + (e.z - 1), "neutral"),
      )
      .join(
        "",
      )}</div><div role="status" id="clueResult">İpucuna uyan elementi seç.</div>`,
  );
}
actions.chooseClues = () =>
  modal(
    "İpucundan bul",
    `<p>Günlük hayattan ipuçlarıyla ilk 20 elementi hatırla. Beş soruluk bir grup seç.</p>${[
      0, 1, 2, 3,
    ]
      .map((i) =>
        btn(
          i * 5 +
            1 +
            "–" +
            (i * 5 + 5) +
            " · " +
            elements
              .slice(i * 5, i * 5 + 5)
              .map((e) => e.s)
              .join("   "),
          "clue:" + i,
          "row",
        ),
      )
      .join("")}`,
  );
actions.guessElement = (v, t) => {
  const k = deck[0],
    right = +v === k;
  if (!tries++ && right) correct++;
  t.classList.add(right ? "good" : "bad");
  (t as HTMLButtonElement).disabled = true;
  if (right)
    document
      .querySelectorAll<HTMLButtonElement>(".clueOptions button")
      .forEach((b) => (b.disabled = true));
  $("#clueResult").innerHTML = right
    ? `<p><b class="good">Evet, ${elements[k].name}!</b> ${clues[k][1]}</p>${btn(deck.length === 1 ? "Sonucumu gör" : "Sonraki ipucu", "anotherClue", "primary")}`
    : `<p>${elements[+v].name} için başka bir ipucu var. Aradığımız elementin atom numarası ${k + 1}. Tekrar dene.</p>`;
};
actions.anotherClue = () => {
  deck.shift();
  tries = 0;
  clueCard();
};
function spotlight(e: El) {
  return `<div class="tile" style="--tint:${colors[e.cat]}"><small>${e.z}</small><b>${e.s}</b></div><div><h2>${e.name}</h2><small>${category(e)} · ${pos(e)}</small><p>${e.use}</p></div>`;
}
function grid(hide = false, only = 0) {
  return (
    overview(hide) +
    `<div class="tableScroll" tabindex="0" role="region" aria-label="Periyodik tablo. Yatay kaydırarak tüm grupları gör."><div class="periodic" style="--size:${size}px">
${hide ? "" : '<div id="spotlight"></div>'}
${Array.from({ length: 18 }, (_, i) => `<b style="grid-row:1;grid-column:${i + 2}">${i + 1}</b>`).join("")}
${Array.from({ length: 9 }, (_, i) => `<em style="grid-row:${i + 2};grid-column:1">${i < 7 ? i + 1 : i === 7 ? "*" : "**"}</em>`).join("")}
<span style="grid-row:7;grid-column:4">57–71<br>*</span><span style="grid-row:8;grid-column:4">89–103<br>**</span>
${elements
  .map((e) => {
    const masked = hide && (!only || only === e.z);
    return `<button class="cell ${!hide && !matches(e) ? "dim" : ""} ${!hide && sel === e.z ? "selected" : ""}" style="grid-row:${e.row + 1};grid-column:${e.col + 1};--tint:${masked ? "#b6c0d2" : colors[e.cat]}" data-do="${hide ? "ans" : "element"}:${e.z}" aria-label="${masked ? pos(e) : e.name + ", " + pos(e)}">${masked ? "?" : `<small>${e.z}</small><b>${e.s}</b>${size >= 74 ? "<span>" + e.name + "</span>" : ""}`}</button>`;
  })
  .join("")}</div></div>`
  );
}
function results() {
  let list = elements.filter(matches);
  if (!list.length)
    return `<p>Element bulunamadı. ${btn("Filtreyi temizle", "clear", "link")}</p>`;
  return mode === "grid"
    ? grid()
    : `<div class="list">${list.map((e) => btn(`<small>${e.z}</small><b style="color:${colors[e.cat]}">${e.s}</b>${e.name}<small>${cats[e.cat]}</small>`, "element:" + e.z, "row")).join("")}</div>`;
}
function scrollTable() {
  const box = $(".tableScroll");
  if (!box) return;
  const spot = $("#spotlight");
  let exact: HTMLElement | null = null;
  if (spot) {
    const q = query.trim().toLowerCase();
    const e =
      elements.find((x) => x.s.toLowerCase() === q && matches(x)) ||
      elements.find((x) => x.z === sel && matches(x)) ||
      elements.find(matches)!;
    spot.innerHTML = spotlight(e);
    const preview = (ev: Event) => {
      const cell = (ev.target as HTMLElement).closest<HTMLElement>(".cell");
      if (cell)
        spot.innerHTML = spotlight(
          elements[Number(cell.dataset.do!.split(":")[1]) - 1],
        );
    };
    box.onmouseover = preview;
    box.addEventListener("focusin", preview);
    if (q && e.s.toLowerCase() === q)
      exact = box.querySelector<HTMLElement>('[data-do="element:' + e.z + '"]');
  }
  const frame = $("#viewport");
  const sync = () => {
    scroll = box.scrollLeft;
    const ratio = 216 / box.scrollWidth;
    frame.setAttribute("x", String(scroll * ratio + 1));
    frame.setAttribute(
      "width",
      String(Math.max(1, box.clientWidth * ratio - 2)),
    );
  };
  box.scrollLeft = scroll;
  box.onscroll = sync;
  sync();
  const target =
    sel && !query && matches(elements[sel - 1])
      ? $(".cell.selected")
      : query || filter >= 0
        ? $(".cell:not(.dim)")
        : null;
  if (exact || target)
    box.scrollLeft = (exact || target)!.offsetLeft - box.clientWidth * 0.5;
}
function redraw() {
  if (!$("#results")) return;
  $("#results").innerHTML = results();
  scrollTable();
}
export function table(arg: string) {
  if (arg === "calis") mode = "study";
  else if (arg === "renkler") {
    mode = "grid";
    filter = -1;
    query = "";
  } else if (+arg && elements[+arg - 1]) {
    sel = +arg;
    query = "";
    filter = -1;
    mode = "grid";
  } else if (mode === "study") mode = "grid";
  return `<div class="page"><div class="bar"><h1>Periyodik Tablo</h1>${btn("Derse dön", "return", "link")}</div><div class="tabs">${["Tablo", "Liste", "Çalış"].map((t, i) => btn(t, "mode:" + ["grid", "list", "study"][i], mode === ["grid", "list", "study"][i] ? "active" : "")).join("")}${btn(icon("target") + " İpucundan bul", "chooseClues", "link")}</div>
${
  mode === "study"
    ? '<div id="study"></div>'
    : `<div class="bar"><input id="search" type="search" aria-label="Element ara" placeholder="Ad, simge, sayı" value="${esc(query)}">${select("category", "Element sınıfı", ["Tüm sınıflar", ...cats], filter + 1)}${mode === "grid" ? `<div class="stackRow">${ic("minus", "size:-1", "Küçült")}${ic("plus", "size:1", "Büyüt")}</div>` : ""}</div>
${filter >= 0 ? `<div class="classHint" style="--family:${colors[filter]}"><b>${cats[filter]}</b> · ${families[filter].fact} ${btn("Ne işe yarar?", "readFamily:" + filter, "link")}</div>` : ""}<div id="results">${results()}</div><div class="legend">${cats.map((c, i) => btn(`<i style="background:${colors[i]}"></i>${c}`, "filter:" + i, filter === i ? "on" : "")).join("")}</div><small>Yatay sıralar periyot, dikey sütunlar gruptur. * Lantanitler ve ** aktinitler altta gösterilir. ${mode === "grid" ? "Kaydırarak ve + ile büyüterek incele." : ""}</small>${familyGuide()}`
}</div>`;
}
export function tableInit(arg: string) {
  if (mode === "study") {
    study();
    return;
  }
  $<HTMLInputElement>("#search").oninput = (e) => {
    query = (e.target as HTMLInputElement).value;
    redraw();
  };
  $<HTMLSelectElement>("#category").onchange = (e) =>
    actions.filter(String(+(e.target as HTMLSelectElement).value - 1), main);
  scrollTable();
  if (+arg && elements[+arg - 1]) actions.element(arg, main);
}
function update() {
  main.innerHTML = table("");
  tableInit("");
}
actions.mode = (m) => {
  mode = m;
  if (m === "study") go("/tablo/calis");
  else if (location.hash !== "#/tablo") go("/tablo");
  else update();
};
actions.element = (a) => {
  sel = +a;
  modal("Elementi keşfet", elementDetail(elements[sel - 1]));
  redraw();
};
actions.size = (d) => {
  size = Math.min(88, Math.max(48, size + 12 * +d));
  redraw();
};
actions.clear = () => {
  filter = -1;
  query = "";
  update();
};
actions.readFamily = (a) => {
  const el = $<HTMLDetailsElement>("#family" + a);
  el.open = true;
  el.scrollIntoView({ block: "center" });
  el.querySelector("summary")!.focus({ preventScroll: true });
};
actions.filter = (a, t) => {
  filter = filter === +a && t !== main ? -1 : +a;
  update();
  if (t !== main && filter >= 0) actions.readFamily(a, main);
};
let set = -1,
  game = 0,
  questions: string[] = [],
  index = 0,
  hits = 0,
  wrong = false,
  locked = false,
  selected = 0,
  until = 0,
  clock = 0;
const games = [
  "Karışık çalışma",
  "Elementi bul",
  "Eksik tablo",
  "Kimim ben?",
  "Eşleştir",
  "Yerleştir",
  "Hızlı tur",
  "Yanlışlarım",
];
actions.train = (a) => {
  set = Math.floor((+a - 1) / 5);
  selected = +a;
  game = 0;
  go("/tablo/calis");
};
const sets = Array.from({ length: 24 }, (_, i) =>
  elements.slice(i * 5, i * 5 + 5),
);
function study() {
  clearInterval(clock);
  if (set < 0) set = nextSet();
  $("#study").innerHTML =
    `<div class="studyGrid"><div class="flow"><h2>Beşer beşer öğren</h2>${select(
      "set",
      "Element grubu",
      sets.map(
        (xs, i) =>
          `${i * 5 + 1}–${i * 5 + xs.length} · ${xs.map((e) => e.s).join(" ")}`,
      ),
      set,
    )}
<div class="stackRow">${sets[set].map((e) => btn(`${e.s} ${e.name}`, "element:" + e.z, "neutral")).join("")}</div>${select("game", "Oyun", games, game)}
${btn("Çalışmaya başla", "start", "primary")}${due().length ? btn("Bugünkü tekrarlar (" + due().length + ")", "start:due", "neutral") : ""}<p>İlk 20 element için ilk dört grubu çalış. Önerilen sıradaki grup ${nextSet() + 1}.</p></div>${summary()}</div>`;
  $("#set").onchange = (e) => {
    set = +(e.target as HTMLSelectElement).value;
    selected = 0;
    study();
  };
  $("#game").onchange = (e) => (game = +(e.target as HTMLSelectElement).value);
}
function shuffle<T>(items: T[]) {
  return items
    .map((x) => [Math.random(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
}
actions.start = (a) => {
  const keys = sets[set].flatMap((e) =>
    ([1, 2, 5].includes(game)
      ? [3]
      : game === 3
        ? [1]
        : game === 4
          ? [0]
          : [0, 1, 2, 3]
    ).map((i) => e.z + "-" + i),
  );
  questions = shuffle(a ? due() : game === 7 ? state.miss : keys).filter(
    (k) => elements[+k.split("-")[0] - 1],
  );
  if (a) game = 0;
  if (!questions.length) {
    say("Henüz yanlış cevap yok. Karışık çalışma ile başla.");
    return;
  }
  index = hits = 0;
  if (game === 4 && !a) return pairs();
  if (selected) {
    questions.sort(
      (a, b) =>
        Number(b.startsWith(selected + "-")) -
        Number(a.startsWith(selected + "-")),
    );
    selected = 0;
  }
  index = hits = 0;
  clearInterval(clock);
  until = Date.now() + 60000;
  if (game === 6)
    clock = window.setInterval(() => {
      if (!$("#time")) return clearInterval(clock);
      $("#time").textContent = Math.ceil((until - Date.now()) / 1000) + " sn";
      if (Date.now() >= until) end();
    }, 200);
  ask();
};
function pairs() {
  const pool = sets[set];
  let active = 0;
  $("#study").innerHTML =
    `<div class="flow"><div class="bar"><h2>Simge ve adı eşleştir</h2>${btn("Çık", "exitStudy")}</div><p id="feedback" role="status">Önce bir simge, sonra bir ad seç.</p><div class="pairs"><div class="flow">${shuffle(
      pool.slice(),
    )
      .map((e) => btn(e.s, "left:" + e.z, "neutral"))
      .join("")}</div><div class="flow">${shuffle(pool.slice())
      .map((e) => btn(e.name, "right:" + e.z, "answer"))
      .join("")}</div></div></div>`;
  const missed = new Set<number>();
  actions.left = (a, t) => {
    active = +a;
    document
      .querySelectorAll(".pairs .on")
      .forEach((b) => b.classList.remove("on"));
    t.classList.add("on");
    $("#feedback").textContent = t.textContent + " simgesinin adı ne?";
  };
  actions.right = (b, t) => {
    if (!active) return;
    const ok = +b === active,
      key = active + "-0",
      el = elements[active - 1];
    if (!missed.has(active)) {
      state.progress[key] = review(state.progress[key], ok);
      state.miss = state.miss.filter((x) => x !== key);
      if (!ok) state.miss.push(key);
      else hits++;
      save();
    }
    if (!ok) {
      missed.add(active);
      $("#feedback").textContent =
        el.s + " simgesi " + el.name + " demek. Tekrar dene.";
      return;
    }
    const left = $<HTMLButtonElement>('[data-do="left:' + active + '"]');
    left.disabled = true;
    left.className = "good";
    (t as HTMLButtonElement).disabled = true;
    t.className = "good";
    active = 0;
    $("#feedback").textContent = "Doğru eşleşme!";
    if (++index === pool.length) end();
  };
}
function ask() {
  if (index === questions.length) {
    end();
    return;
  }
  locked = wrong = false;
  const [z, k] = questions[index].split("-").map(Number),
    el = elements[z - 1];
  let q = [
    el.s + " hangi element?",
    el.name + " elementinin simgesini yaz.",
    el.name + " elementinin atom numarası kaç?",
    el.name + " elementinin yerini seç.",
  ][k];
  if (game === 4) q = el.s + " simgesini adıyla eşleştir.";
  if (game === 5) q = el.name + " elementini yerleştir.";
  if (game === 3) q = pos(el) + " · " + el.z + " protonum var. Simgem ne?";
  const options = shuffle([
    el,
    ...shuffle(elements.filter((e) => e.z !== z)).slice(0, 3),
  ]);
  const choices =
    game === 4
      ? `<div class="stackRow">${shuffle(sets[set].slice())
          .map((e) => btn(e.name, "ans:" + e.z, "answer"))
          .join("")}</div>`
      : k === 3
        ? grid(true, game === 2 ? z : 0)
        : k === 0
          ? `<div class="flow">${options.map((e) => btn(e.name, "ans:" + e.z, "answer")).join("")}</div>`
          : `<form id="guess" class="stackRow"><input aria-label="Yanıt" required autocomplete="off" inputmode="${k === 2 ? "numeric" : "text"}"><button class="primary">Kontrol et</button></form>`;
  $("#study").innerHTML =
    `<div class="flow"><div class="bar"><small>Soru ${index + 1} / ${questions.length} <span id="time"></span></small>${btn("Çık", "exitStudy")}</div><h2>${q}</h2>${game === 5 ? `<div><strong id="placeToken" draggable="true">${el.s}</strong> Sürükle veya doğru hücreye dokun.</div>` : ""}<div id="feedback" role="status"></div>${choices}</div>`;
  if (k === 3) {
    scrollTable();
    if (game === 5) {
      const token = $("#placeToken");
      token.ondragstart = (e) => e.dataTransfer?.setData("text/plain", el.s);
      document.querySelectorAll<HTMLElement>(".cell").forEach((cell) => {
        cell.ondragover = (e) => e.preventDefault();
        cell.ondrop = (e) => {
          e.preventDefault();
          actions.ans(cell.dataset.do!.split(":")[1], cell);
        };
      });
    }
  }
  if ($("#guess")) {
    $("#guess").onsubmit = (ev) => {
      ev.preventDefault();
      actions.ans(
        $("#guess input") &&
          $<HTMLInputElement>("#guess input").value.trim() ===
            (k === 1 ? el.s : String(z))
          ? String(z)
          : "0",
        main,
      );
    };
    $("#guess input").focus();
  }
}
actions.ans = (v, t) => {
  if (locked) return;
  const key = questions[index],
    [z, k] = key.split("-").map(Number),
    e = elements[z - 1],
    ok = +v === z;
  if (!wrong) {
    state.progress[key] = review(state.progress[key], ok);
    state.miss = state.miss.filter((x) => x !== key);
    if (!ok) {
      state.miss.push(key);
      if (questions.length < 80) questions.push(key);
    } else hits++;
    save();
  }
  if (t !== main) t.classList.add(ok ? "good" : "bad");
  if (!ok) wrong = true;
  locked = ok;
  $("#feedback").innerHTML =
    `<span class="${ok ? "good" : "bad"}">${ok ? "Doğru!" : "Yeniden dene."} ${e.z} · ${e.s} · ${e.name} · ${pos(e)}</span> ${ok ? btn("Devam " + icon("next"), "advance", "primary") : ""}`;
  if (ok) $("#feedback button").focus();
  else if ($("#guess input")) $<HTMLInputElement>("#guess input").select();
  else $("#feedback").scrollIntoView({ block: "center" });
};
actions.advance = () => {
  index++;
  ask();
};
function end() {
  clearInterval(clock);
  $("#study").innerHTML =
    `<div class="flow"><h2>Tur tamamlandı</h2><p>${hits} soruyu ilk denemede doğru yanıtladın.</p>${btn("Çalışmalara dön", "exitStudy", "primary")}${summary()}</div>`;
}
actions.exitStudy = study;
