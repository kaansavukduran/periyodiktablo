import { actions, btn, $, resetFocus, fmt } from "../ui.ts";
import { modelFor } from "../models.ts";
import { picture } from "../molecules.ts";

function particles(n: number) {
  const coords = Array.from({ length: 24 }, (_, i) => {
    const x = i % 6,
      y = Math.floor(i / 6);
    const [a, b] =
      n === 0
        ? [69 + 22 * x, 138 - 21 * y]
        : n === 1
          ? [
              51 + 29 * x + Math.sin(i * 2.5) * 6,
              141 - 19 * y + Math.cos(3 * i) * 5,
            ]
          : [
              45 + 31 * x + 8 * Math.cos(i * 1.4),
              139 - 34 * y + 10 * Math.sin(i * 3.4),
            ];
    return `<circle cx="${a}" cy="${b}" r="${n === 2 ? 5 : 8}" fill="url(#matterDot)"/>`;
  }).join("");
  return `<svg viewBox="0 0 245 180" aria-hidden="true"><defs><radialGradient id="matterDot" cx="30%" cy="20%" r="85%"><stop stop-color="#b4ecff"/><stop offset=".55" stop-color="#4295e6"/><stop offset="1" stop-color="#225999"/></radialGradient></defs><ellipse cx="121" cy="161" rx="105" ry="6" fill="#433a2914"/><rect x="25" y="17" width="192" height="140" rx="10" fill="#fff9" stroke="#657489" stroke-width="2.5"/><rect x="21" y="12" width="200" height="10" rx="4" fill="#98a4b6" stroke="#475369"/>${coords}</svg>`;
}
function orbitals(n: number) {
  const cells = Array.from(
    { length: 3 },
    (_, i) =>
      `<rect x="${26 + i * 66}" y="54" width="60" height="64" rx="5" fill="#fff" stroke="#677289"/><text x="${56 + i * 66}" y="96" font-size="31" fill="#235892">${n > i ? "↑" : ""}${n > i + 3 ? "↓" : ""}</text>`,
  );
  return `<svg viewBox="0 0 245 170" text-anchor="middle" aria-hidden="true"><text x="122" y="31" font-size="19" font-weight="600">2p alt kabuğu</text>${cells.join("")}<text x="122" y="147" font-size="16">${n} elektron</text></svg>`;
}
const diagrams = [
  {
    options: ["Na⁺", "Ca²⁺", "Al³⁺"],
    init: 0,
    draw: (i: number) => `<b>${["NaCl", "CaCl₂", "AlCl₃"][i]}</b>`,
    caption: (i: number) =>
      [
        "Sodyum alkali metaldir. Bir elektron verdiğinde yükü +1 olur. Tek bir klorür iyonu (Cl⁻) bu yükü dengeler. Bir için alt sayı yazılmaz.",
        "Kalsiyum toprak alkali metaldir. İki elektron verirse yükü +2 olur. İki Cl⁻ gerekir. +2 − 1 − 1 = 0 olduğu için Cl altına 2 yazılır.",
        "Alüminyumun +3 yükünü üç Cl⁻ dengeler. +3 − 1 − 1 − 1 = 0. Bu formül atomların sayıca oranını gösterir.",
      ][i],
  },

  {
    options: ["Katı", "Sıvı", "Gaz"],
    init: 2,
    draw: particles,
    caption: (n: number) =>
      [
        "Düzenli yerleşmiş tanecikler yerlerinde titreşir.",
        "Tanecikler birbirine yakın kalır ama yer değiştirebilir.",
        "Gazı görmesen de tanecikleri kabın her yerine yayılır.",
      ][n] + " Üç çizimde de 24 tanecik var.",
  },
  {
    options: ["2", "3", "4", "5", "6"],
    init: 1,
    draw: (i: number) => orbitals(i + 2),
    caption: (i: number) =>
      `${Math.min(i + 2, 4 - i)} eşleşmemiş elektron var. Önce üç kutuya da birer elektron yerleşir. Sonra eşleşme başlar.`,
  },
  {
    options: ["H₂O", "H₂O₂", "CO₂"],
    init: 0,
    draw: (i: number) => picture(modelFor(["H2O", "H2O2", "CO2"][i])!),
    caption: (i: number) =>
      [
        "Su açısaldır. İki O–H bağı birbirinin kutbunu tam olarak dengelemez.",
        "İki oksijenin birbirine tek bağla bağlı olduğu grubu bul. Bu grup peroksit adını verir.",
        "Karbondioksit doğrusaldır. Oksijenler karbonu iki zıt yönde eşit çeker.",
      ][i],
  },
  {
    options: ["2 L", "4 L", "8 L"],
    init: 1,
    draw: (i: number) => `<b>${[4, 2, 1][i]} atm</b>`,
    caption: (i: number) =>
      `Sıcaklık ve mol sayısı sabit. P × V = ${[4, 2, 1][i]} × ${[2, 4, 8][i]} = 8 L·atm. Hacim iki katına çıkınca basınç yarıya iner.`,
  },
  {
    options: ["0,5 mol", "1 mol", "2 mol"],
    init: 1,
    draw: (i: number) => `<b>${[9, 18, 36][i]} g</b>`,
    caption: (i: number) =>
      `Su için M ≈ 18 g/mol. ${fmt([0.5, 1, 2][i])} mol × 18 g/mol = ${[9, 18, 36][i]} g. Mol sayısıyla kütle birlikte artar.`,
  },
  {
    options: ["Asidik", "Nötr", "Bazik"],
    init: 1,
    draw: (i: number) =>
      `<b style="color:${["#ae391d", "#247357", "#285fb9"][i]}">pH ${[3, 7, 11][i]}</b>`,
    caption: (i: number) =>
      `25 °C’de [H₃O⁺] ${[">", "=", "<"][i]} [OH⁻]. pH + pOH = 14 olduğundan bu örnekte pOH = ${[11, 7, 3][i]}.`,
  },
];
const figures: Record<number, number> = {
  1: 1,
  5: 3,
  6: 3,
  11: 0,
  13: 0,
  14: 3,
  15: 3,
  16: 3,
  19: 1,
  21: 1,
  22: 1,
  23: 1,
  27: 5,
  28: 5,
  36: 6,
  41: 2,
  42: 2,
  45: 3,
  46: 4,
  47: 4,
  65: 6,
  76: 3,
};
function draw(id: number, n: number) {
  const fig = diagrams[id];
  return `<div class="paper xFig"><div class="xIllustration">${fig.draw(n)}</div><div><div class="xSwitch">${fig.options.map((s, i) => btn(s, "xFigure:" + id + "," + i, i === n ? "chosen" : "")).join("")}</div><p aria-live="polite">${fig.caption(n)}</p></div></div>`;
}
export function visual(number: number) {
  const id = figures[number];
  return id === undefined ? "" : draw(id, diagrams[id].init);
}
actions.xFigure = (v) => {
  const [id, n] = v.split(",").map(Number);
  resetFocus(() => ($(".xFig").outerHTML = draw(id, n)));
};
