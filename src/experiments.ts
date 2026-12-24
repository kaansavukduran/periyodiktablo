import { actions, $, select, btn, fmt } from "./ui.ts";
import {
  boil,
  phase,
  gas,
  parse,
  reactions,
  pretty,
  bySymbol,
} from "./core.ts";
let idx = 0,
  frame = 0,
  t = 25,
  p = 1,
  v = 20,
  run = false,
  start = 0,
  pred = -1;
const names = [
  "Buzdan buhara",
  "Basınç altında su",
  "Gazı sıkıştır",
  "Kapalı kabı ısıt",
  "Kokunun yayılması",
  "Tuzun çözünmesi",
];
const qs = [
  "1 atm’de buz 25 °C’ye gelirse ne olur?",
  "Basınç artınca kaynama sıcaklığı ne olur?",
  "Sabit sıcaklıkta hacim azalınca basınç ne olur?",
  "Kapalı, sert bir kap ısınınca basınç ne olur?",
  "Koku tanecikleri zamanla ne yapar?",
  "Tuz çözününce iyonlar ne olur?",
];
const opts = [
  ["Erir", "Gaz olur"],
  ["Düşer", "Yükselir"],
  ["Yükselir", "Düşer"],
  ["Düşer", "Yükselir"],
  ["Yayılır", "Toplanır"],
  ["Yok olur", "Suya dağılır"],
];
export const stop = () => {
  cancelAnimationFrame(frame);
  clearInterval(auto);
};
export function experiment(i: number) {
  idx = i;
  t = i === 3 ? 300 : i === 1 ? 90 : 25;
  v = 20;
  p = 1;
  run = false;
  pred = -1;
  return `<div id="exp" class="flow">${experimentBody()}</div>`;
}
function experimentBody() {
  return `<div class="bar">${select("xp", "Deney seç", names, idx)}${btn("Sıfırla", "xreset", "neutral")}</div>
<div class="paper vessel"><canvas width="800" height="360" aria-label="Taneciklerin temsili hareketi"></canvas></div>
<div id="observation" role="status"></div>
${
  idx < 4
    ? `<label id="xLabel"><b id="reading"></b><input id="xValue" type="range" step="${idx < 2 ? 0.1 : 1}" min="${idx === 2 ? 5 : idx === 3 ? 200 : -20}" max="${idx === 2 ? 30 : idx === 3 ? 600 : 150}" value="${idx === 2 ? v : t}"></label>
<div class="bar">${idx < 2 ? select("press", "Dış basınç", ["0,5 atm", "1 atm", "2 atm"], 1) : "<span>" + (idx === 2 ? "Sıcaklık 300 K" : "Hacim 20 L") + "</span>"}
<div>${btn(idx === 2 ? "Sıkıştır" : "Soğut", "temp:-1", "neutral")} ${btn(idx === 2 ? "Genişlet" : "Isıt", "temp:1", "neutral")}</div></div>`
    : btn("Deneyi başlat", "xrun", "primary")
}
<div class="predict"><small>Önce tahmin et</small><h3>${qs[idx]}</h3>${opts[idx].map((x, i) => btn(x, "pred:" + i, "neutral")).join(" ")}<p id="prediction"></p></div><small>Temsili parçacık hareketleri · ${idx < 2 ? "Saf su için yaklaşık denge sıcaklıkları. Isı alışveriş süresi modellenmez." : idx < 4 ? "Bir mol ideal gaz için P = nRT / V." : "Şematik zaman ve ölçek."}</small>`;
}
actions.pred = (a) => {
  pred = +a;
  $("#prediction").textContent =
    (pred === idx % 2 ? "Doğru! " : "Bir daha düşün. ") +
    [
      "1 atm’de su 0 °C civarında erir.",
      "Yüksek basınçta kaynama için daha yüksek sıcaklık gerekir.",
      "Daha küçük hacimde duvarlara daha sık çarpılır.",
      "Taneciklerin ortalama hızı arttığı için basınç artar.",
      "Taneciklerin rastgele hareketi kokuyu yayar.",
      "Sodyum ve klorür iyonlarını su molekülleri çevreler.",
    ][idx];
};
actions.xreset = () => {
  stop();
  $("#exp").outerHTML = experiment(idx);
  initExperiment();
};
actions.xrun = () => {
  run = true;
  start = performance.now();
  $('[data-do="xrun"]').textContent = "Yeniden başlat";
  observe();
};
actions.temp = (d) => {
  const input = $<HTMLInputElement>("#xValue");
  input.value = String(+input.value + (idx === 2 ? 2 : 5) * +d);
  input.dispatchEvent(new Event("input"));
};
function observe() {
  $("#observation").innerHTML =
    idx < 2
      ? `<h2>${phase(t, p)} · ${fmt(t, 1)} °C</h2><p>Erime ≈ 0 °C · Kaynama ≈ ${fmt(boil(p), 1)} °C</p>`
      : idx < 4
        ? `<h2>Basınç ${fmt(gas(idx === 2 ? 300 : t, v))} atm</h2><p>${idx === 2 ? "Hacim azalınca basınç artar." : "Mutlak sıcaklık arttıkça basınç artar."}</p>`
        : `<p>${run ? (idx === 4 ? "Tanecikler rastgele hareket ederek ortama yayılıyor." : "Na⁺ ve Cl⁻ iyonları ayrılıp suya dağılıyor.") : idx === 4 ? "Koku tanecikleri başlangıçta kabın solunda." : "Tuz kristali henüz çözünmedi."}</p>`;
  if ($("#reading"))
    $("#reading").textContent =
      idx === 2
        ? "Hacim · " + v + " L"
        : "Sıcaklık · " + fmt(t, 1) + (idx === 3 ? " K" : " °C");
}
export function initExperiment() {
  if (!$("#exp")) return;
  $("#xp").onchange = (e) => {
    idx = +(e.target as HTMLSelectElement).value;
    actions.xreset("", document.body);
  };
  if ($("#xValue"))
    $("#xValue").oninput = (e) => {
      let value = +(e.target as HTMLInputElement).value;
      if (idx === 2) v = value;
      else t = value;
      observe();
    };
  if ($("#press"))
    $("#press").onchange = (e) => {
      p = [0.5, 1, 2][+(e.target as HTMLSelectElement).value];
      observe();
    };
  observe();
  const canvas = $<HTMLCanvasElement>(".vessel canvas"),
    ctx = canvas.getContext("2d")!,
    reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const rng = (i: number) => Math.abs(Math.sin(779 * i + 4) * 1793) % 1;
  function paint(time: number) {
    const sec = reduce
        ? 0
        : time * 0.001 * Math.sqrt((idx === 3 ? t : t + 273) / 300),
      frac = run ? (reduce ? 1 : Math.min(1, (time - start) / 6000)) : 0;
    ctx.clearRect(0, 0, 800, 360);
    let width = idx === 2 ? (750 * v) / 30 : 750;
    ctx.strokeStyle = "#62656d";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 22, width, 315);
    if (idx === 2) {
      ctx.fillStyle = "#757d87";
      ctx.fillRect(24 + width, 20, 14, 320);
      ctx.fillRect(24 + width, 172, 800, 14);
    }
    for (let i = 0; i < 84; i++) {
      let dx = sec * ((i % 5) + 1) * 0.45 + i * 8,
        dy = sec * ((i % 7) + 1) * 0.38 + i * 3.7;
      let x =
          41 +
          (width - 34) *
            Math.abs(1 - ((rng(i) * 2 + sec * ((i % 5) + 1) * 0.24) % 2)),
        y =
          41 +
          276 *
            Math.abs(1 - ((rng(i + 67) * 2 + sec * ((i % 7) + 1) * 0.21) % 2));
      let c = "#3985da",
        r = 10,
        label = "";
      if (idx < 2) {
        if (t < 0 || (t === 0 && i < 42)) {
          x = 74 + (i % 14) * 49 + Math.sin(dx) * 2;
          y = 112 + Math.floor(i / 14) * 39 + Math.cos(dy) * 2;
          c = "#63acd6";
        } else if (t < boil(p) || (t === boil(p) && i < 42)) {
          y = 320 - (i % 4) * 29 - 16 * Math.abs(Math.sin(dx));
          x = 48 + Math.floor(i / 4) * 34 + 11 * Math.sin(dy);
        }
      } else if (idx === 4) {
        x = 42 + (x - 42) * (0.14 + 0.86 * frac);
        c = "#9953bf";
        r = 8;
      } else if (idx === 5) {
        if (i < 16) {
          const u = i % 4,
            w = Math.floor(i / 4);
          x = (330 + 42 * u) * (1 - frac) + x * frac;
          y = (175 + 42 * w) * (1 - frac) + y * frac;
          r = 19;
          label = (u + w) % 2 ? "Na⁺" : "Cl⁻";
          c = label === "Na⁺" ? "#8247bb" : "#287b4f";
        } else {
          r = 6;
          c = "#639edf88";
        }
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
      if (label) {
        ctx.font = "bold 16px sans-serif";
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.fillText(label, x, y + 5);
      }
    }
    frame = requestAnimationFrame(paint);
  }
  frame = requestAnimationFrame(paint);
}
let rid = 0,
  coefs: number[] = [],
  auto = 0,
  stage = -1;
function split() {
  return reactions[rid]
    .slice(0, 2)
    .map((side) => side.split(" + ").map((s) => s.replace(/^\d+/, "")));
}
export function reaction(i: number) {
  rid = i;
  stage = -1;
  coefs = split()
    .flat()
    .map(() => 1);
  return `<div id="rx" class="flow">${select(
    "reaction",
    "Tepkime seç",
    reactions.map((r) => r[2]),
    rid,
  )}<p>Formüllerin önündeki sayıları değiştir. İki tarafta her elementten eşit sayıda atom olmalı.</p><div id="equation"></div><div class="stackRow">${btn("Adım adım izle", "playRx", "primary")}${btn("Çözümü göster", "solve", "neutral")}${btn("Sıfırla", "resetRx")}</div><small>Bu şema net atom sayılarını gösterir. Gerçek tepkime koşulları ve ara basamaklar gösterilmez.</small></div>`;
}
function equation() {
  let j = -1;
  const counts: Record<string, number>[] = [{}, {}];
  const rows = split().map((items, h) =>
    items
      .map((f) => {
        j++;
        const count = coefs[j];
        for (const [s, n] of Object.entries(parse(f).count))
          counts[h][s] = (counts[h][s] || 0) + n * count;
        return `<label><input type="number" aria-label="${f} katsayısı" data-coef="${j}" value="${count}" min="1" max="12">${pretty(f)}</label>`;
      })
      .join(" + "),
  );
  const names = Object.keys(counts[0]),
    ok = names.every((s) => counts[0][s] === counts[1][s]);
  $("#equation").innerHTML =
    `<div class="paper equation">${rows[0]} <b>→</b> ${rows[1]}</div><div class="counts"><div class="bar"><b>Girenler</b><b>Ürünler</b></div>${names.map((s) => `<div class="bar ${counts[0][s] === counts[1][s] ? "good" : "bad"}">${counts[0][s]} <span>${bySymbol(s).name}</span> ${counts[1][s]}</div>`).join("")}</div><h3>${ok ? "Denklem dengede." : "Henüz dengede değil."}</h3><p>${stage === -1 ? "" : stage === 0 ? "1 · Girenlerdeki atomları say." : stage === 1 ? "2 · Bağlar yeniden düzenlenir. Her elementin atom sayısı korunur." : "3 · " + reactions[rid][3]}</p>${stage < 0 ? "" : `<div class="atomsRow">${names.map((s) => `<div>${Array.from({ length: counts[0][s] }, () => "<i>" + s + "</i>").join("")}</div>`).join("")}</div>`}`;
  document.querySelectorAll<HTMLInputElement>("[data-coef]").forEach(
    (el) =>
      (el.onchange = () => {
        clearInterval(auto);
        stage = -1;
        coefs[+el.dataset.coef!] = Math.min(
          12,
          Math.max(1, Math.floor(+el.value)),
        );
        equation();
      }),
  );
}
export function initReaction() {
  if (!$("#rx")) return;
  $("#reaction").onchange = (e) => {
    rid = +(e.target as HTMLSelectElement).value;
    actions.resetRx("", document.body);
  };
  equation();
}
actions.resetRx = () => {
  clearInterval(auto);
  $("#rx").outerHTML = reaction(rid);
  initReaction();
};
actions.solve = () => {
  clearInterval(auto);
  coefs = reactions[rid]
    .slice(0, 2)
    .flatMap((s) =>
      s.split(" + ").map((x) => Number(x.match(/^\d+/)?.[0] || 1)),
    );
  stage = 2;
  equation();
};
actions.playRx = () => {
  actions.solve("", document.body);
  stage = 0;
  equation();
  auto = window.setInterval(() => {
    stage++;
    equation();
    if (stage === 2) clearInterval(auto);
  }, 1800);
};
