import { nucleus } from "./isotopes.ts";
import { nuclearPanel } from "./compare.ts";
import { elements } from "./core.ts";
import { actions, btn, ic, icon, $, resetFocus } from "./ui.ts";
let z = 1,
  n = 0,
  e = 1,
  initial = 1,
  focus = -1,
  expanded = false;
const labels = ["Proton", "Nötron", "Elektron"],
  signs = ["+", "0", "−"];
const notes = [
  "Artı yüklüdür. Çekirdekteki proton sayısı hangi elemente baktığını belirler.",
  "Elektrik yükü yoktur. Nötron sayısını değiştirdiğinde aynı elementin başka bir izotopunu elde edersin.",
  "Eksi yüklüdür. Çekirdeğin çevresinde bulunur. Mavi halka bir enerji katmanını gösterir.",
];
export function setAtom(id: number) {
  proton = electron = false;
  initial = z = id;
  n = elements[z - 1].iso - z;
  e = z;
  focus = -1;
  expanded = false;
}
let showTools = false,
  proton = false,
  electron = false;
export function firstSteps() {
  const ready = proton && electron;
  const changed = z !== 1 || e !== 1 || n !== 0;
  const next = changed
    ? "Sayıları değiştirdin. Başlangıçtaki hidrojene dönmek için sıfırla."
    : ready
      ? "Bir artı ve bir eksi birbirini dengeler. Bu hidrojen atomunun toplam yükü sıfır."
      : proton
        ? "Protonun yükü +1. Şimdi mavi elektrona dokun."
        : electron
          ? "Elektronun yükü −1. Şimdi ortadaki protona dokun."
          : "Ortadaki turuncu protona dokun. İşareti ne anlatıyor?";
  return `<h3 data-cue="${changed || ready ? "none" : proton ? "2" : "0"}">${icon(ready && !changed ? "check" : "target")} ${changed ? "Serbest keşif" : ready ? "Yükler dengede" : proton || electron ? "2 / 2 · Yükleri karşılaştır" : "1 / 2 · Çekirdeği bul"}</h3><p>${next}</p>${changed ? btn("Sıfırla", "firstReset", "link") : btn(icon("drop") + " Suya yakından bak", "zoom:0", "link")}`;
}
export function atomHTML(tools = false) {
  showTools = tools;
  const el = elements[z - 1],
    q = z - e,
    charge = q > 0 ? "+" + q : q,
    compact = z + n > 4;
  const rings = e === z ? el.shell : elements[e - 1]?.shell || [];
  const r = (i: number) =>
    rings.length < 2 ? 145 : 59 + (i * 96) / (rings.length - 1);
  const start = !tools && initial === 1 && z === 1 && e === 1 && n === 0;
  const bead = (i: number, x: number, y: number, size: number) =>
    `<g class="particle" data-do="part:${i}" transform="translate(${x} ${y})"><circle r="${Math.max(size, e === 1 ? 36 : 18)}" fill="transparent"/>${start && (i === 0 || i === 2) ? `<circle class="cue cue${i}" r="${size + 9}" stroke="${i === 0 ? "#f1793d" : "#538ce6"}" stroke-width="2.2" stroke-dasharray="5 4" fill="none"/>` : ""}<circle r="${size}" fill="url(#grad${i})" filter="url(#shadow)" />${size >= 13 ? `<text y=".32em" fill="white" font-weight="600" font-size="${size * 1.35}" text-anchor="middle">${signs[i]}</text>` : ""}</g>`;
  const nucleusArt = Array.from({ length: Math.min(46, z + n) }, (_, i) => {
    const k =
      z + n <= 46
        ? Math.floor(((i + 1) * z) / (z + n)) > Math.floor((i * z) / (z + n))
          ? 0
          : 1
        : i % 2;
    const a = i * 2.4,
      rad = compact
        ? (Math.sqrt(i) * 40) / Math.sqrt(Math.min(z + n, 46))
        : z + n === 1
          ? 0
          : 19;
    return bead(
      k,
      Math.cos(a) * rad,
      Math.sin(a) * rad,
      z + n === 1
        ? 39
        : compact
          ? Math.max(8, 42 / Math.sqrt(Math.min(46, z + n)))
          : 23,
    );
  })
    .reverse()
    .join("");
  const colors = [
    ["#ffb685", "#ff713f", "#bd351b"],
    ["#d6dee9", "#8996ac", "#455570"],
    ["#a4e0ff", "#4493fa", "#1956ba"],
  ];
  const title = `<div class="elementBadge"><b>${el.s}</b><div><strong>${nucleus(z, n).label}</strong><small>${nucleus(z, n).symbol} · Atom no. ${z}</small></div></div>`;
  const reading =
    focus === 0
      ? el.name + " · " + z + " proton"
      : focus === 1
        ? "Kütle numarası · " + z + " + " + n + " = " + (z + n)
        : "Yük · " + z + " − " + e + " = " + (z - e);
  return `<div class="atomWrap ${expanded ? "expanded" : ""}"><div class="paper atomStage">
<div class="stageHead">${title}<div>${ic("reset", "atomreset", "Atomu sıfırla")}${ic(expanded ? "close" : "expand", "expand", expanded ? "Küçült" : "Büyüt")}</div></div>
<svg class="atomArt" viewBox="-275 -195 550 390" role="img" aria-label="${el.name}. ${z} proton, ${n} nötron, ${e} elektron.">
<defs>${colors.map(([a, b, c], i) => `<radialGradient id="grad${i}" cx="33%" cy="24%" r="81%"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join("")}<filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#4e3621" flood-opacity=".2"/></filter></defs>
${start ? `<radialGradient id="shell"><stop stop-color="#639ee8" stop-opacity="0"/><stop offset="74%" stop-color="#80b6ff" stop-opacity=".04"/><stop offset="95%" stop-color="#5397ee" stop-opacity=".15"/><stop offset="100%" stop-color="#77aee8" stop-opacity="0"/></radialGradient><circle r="154" fill="url(#shell)"/>` : ""}
${rings.map((v, i) => `<circle r="${r(i)}" fill="none" stroke="#8b98aa" stroke-width="1.6"/>${Array.from({ length: v }, (_, j) => bead(2, r(i) * Math.cos((j * 2 * Math.PI) / v - 0.72), r(i) * Math.sin((j * 2 * Math.PI) / v - 0.72), e === 1 ? 22 : e < 6 ? 13 : e < 20 ? 9 : 5)).join("")}`).join("")}
${nucleusArt}
${z === 1 && e === 1 && n === 0 ? `<g class="callout" data-do="part:0"><path d="M-43 12L-96 57H-222"/><circle cx="-43" cy="12" r="3" fill="#e66736"/><text x="-222" y="48">Proton</text></g><g class="callout" data-do="part:2"><path d="M132 -96H240"/><circle cx="132" cy="-96" r="3" fill="#367de4"/><text x="148" y="-106">Elektron</text></g>` : ""}
</svg>
<div class="stageFoot"><span>${q === 0 ? "Nötr atom" : q > 0 ? "Pozitif iyon" : "Negatif iyon"} · Yük ${charge}</span><span>Kütle numarası ${z + n}</span></div>
</div>
<div class="stepGrid">${labels.map((l, i) => `<div class="counter ${focus === i ? "picked" : ""}">${btn(`<i class="orb orb${i}">${signs[i]}</i>${l}`, "part:" + i, "counterTitle")}<div>${btn(icon("minus"), "adjust:" + i + "m", "square", l + " çıkar", [z === 1, n === 0, e === 0][i])}<b>${[z, n, e][i]}</b>${btn(icon("plus"), "adjust:" + i + "p", "square", l + " ekle", [z === 118, n === 180, e === 118][i])}</div></div>`).join("")}</div>
${showTools ? nuclearPanel(z, n, e) + '<div class="atomSend">' + btn("Serbest ortama ekle", "sendAtom:" + [z, n, e].join(","), "primary") + "</div>" : ""}
<div class="atomNote" role="status">${icon("info")}<span>${focus < 0 ? "Basitleştirilmiş atom modeli. Boyutlar ve uzaklıklar ölçekli değildir." : "<strong>" + labels[focus] + " · " + reading + "</strong> · " + notes[focus]}${z !== e ? " İyonun katman gösterimi yaklaşık." : ""}${z + n > 46 ? " Çekirdek temsili." : ""}</span></div></div>`;
}
function draw() {
  resetFocus(() => ($(".atomWrap").outerHTML = atomHTML(showTools)));
  const task = $("#firstSteps");
  if (task) task.innerHTML = firstSteps();
}
actions.part = (a) => {
  focus = +a;
  if (z === 1 && e === 1 && n === 0) {
    if (!focus) proton = true;
    if (focus === 2) electron = true;
  }
  draw();
  const step = $("#firstSteps");
  if (step && focus !== 1) step.scrollIntoView({ block: "nearest" });
  else $(".atomNote").scrollIntoView({ block: "nearest" });
};
actions.adjust = (a) => {
  focus = +a[0];
  const d = a[1] === "p" ? 1 : -1;
  if (!focus) z += d;
  else if (focus === 1) n += d;
  else e += d;
  draw();
};
actions.firstReset = () => actions.atomreset("", document.body);
actions.atomreset = () => {
  setAtom(initial);
  draw();
};
actions.expand = () => {
  expanded = !expanded;
  draw();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && expanded && $(".atomWrap"))
    actions.expand("", document.body);
});
