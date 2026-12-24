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
  initial = z = id;
  n = elements[z - 1].iso - z;
  e = z;
  focus = -1;
  expanded = false;
}
let showTools = false;
export function atomHTML(tools = false) {
  showTools = tools;
  const el = elements[z - 1],
    q = z - e,
    charge = q > 0 ? "+" + q : q,
    compact = z + n > 4;
  const rings = e === z ? el.shell : elements[e - 1]?.shell || [];
  const r = (i: number) =>
    rings.length < 2 ? 145 : 59 + (i * 96) / (rings.length - 1);
  const bead = (i: number, x: number, y: number, size: number) =>
    `<g class="particle" data-do="part:${i}" transform="translate(${x} ${y})"><circle r="${Math.max(size, 18)}" fill="transparent"/><circle r="${size}" fill="url(#grad${i})" filter="url(#shadow)" />${size >= 13 ? `<text y=".32em" fill="white" font-weight="600" font-size="${size * 1.35}" text-anchor="middle">${signs[i]}</text>` : ""}</g>`;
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
  return `<div class="atomWrap ${expanded ? "expanded" : ""}"><div class="paper atomStage">
<div class="stageHead">${title}<div>${ic("reset", "atomreset", "Atomu sıfırla")}${ic(expanded ? "close" : "expand", "expand", expanded ? "Küçült" : "Büyüt")}</div></div>
<svg class="atomArt" viewBox="-275 -195 550 390" role="img" aria-label="${el.name}. ${z} proton, ${n} nötron, ${e} elektron.">
<defs>${colors.map(([a, b, c], i) => `<radialGradient id="grad${i}" cx="33%" cy="24%" r="81%"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join("")}<filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#4e3621" flood-opacity=".2"/></filter></defs>
${rings.map((v, i) => `<circle r="${r(i)}" fill="none" stroke="#8b98aa" stroke-width="1.6"/>${Array.from({ length: v }, (_, j) => bead(2, r(i) * Math.cos((j * 2 * Math.PI) / v - 0.72), r(i) * Math.sin((j * 2 * Math.PI) / v - 0.72), e === 1 ? 22 : e < 6 ? 13 : e < 20 ? 9 : 5)).join("")}`).join("")}
${nucleusArt}
${z === 1 && e === 1 && n === 0 ? `<g class="callout" data-do="part:0"><path d="M-43 12L-96 57H-222"/><circle cx="-43" cy="12" r="3" fill="#e66736"/><text x="-222" y="48">Proton</text></g><g class="callout" data-do="part:2"><path d="M132 -96H240"/><circle cx="132" cy="-96" r="3" fill="#367de4"/><text x="148" y="-106">Elektron</text></g>` : ""}
</svg>
<div class="stageFoot"><span>${q === 0 ? "Nötr atom" : q > 0 ? "Pozitif iyon" : "Negatif iyon"} · Yük ${charge}</span><span>Kütle numarası ${z + n}</span></div>
</div>
<div class="stepGrid">${labels.map((l, i) => `<div class="counter ${focus === i ? "picked" : ""}">${btn(`<i class="orb orb${i}">${signs[i]}</i>${l}`, "part:" + i, "counterTitle")}<div>${btn(icon("minus"), "adjust:" + i + "m", "square", l + " çıkar", [z === 1, n === 0, e === 0][i])}<b>${[z, n, e][i]}</b>${btn(icon("plus"), "adjust:" + i + "p", "square", l + " ekle", [z === 118, n === 180, e === 118][i])}</div></div>`).join("")}</div>
${showTools ? nuclearPanel(z, n, e) + '<div class="atomSend">' + btn("Serbest ortama ekle", "sendAtom:" + [z, n, e].join(","), "primary") + "</div>" : ""}
<div class="atomNote" role="status">${icon("info")}<span>${focus < 0 ? "Basitleştirilmiş atom modeli. Boyutlar ve uzaklıklar ölçekli değildir." : "<strong>" + labels[focus] + "</strong> · " + notes[focus]}${z !== e ? " İyonun katman gösterimi yaklaşık." : ""}${z + n > 46 ? " Çekirdek temsili." : ""}</span></div></div>`;
}
const draw = () =>
  resetFocus(() => ($(".atomWrap").outerHTML = atomHTML(showTools)));
actions.part = (a) => {
  focus = +a;
  draw();
  $(".atomNote").scrollIntoView({ block: "nearest" });
};
actions.adjust = (a) => {
  focus = +a[0];
  const d = a[1] === "p" ? 1 : -1;
  if (!focus) z += d;
  else if (focus === 1) n += d;
  else e += d;
  draw();
};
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
