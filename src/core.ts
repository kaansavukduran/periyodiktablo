import elements from "./elements.json" with { type: "json" };
export { elements };
export { lessons, units } from "./lessons.ts";
export { models } from "./models.ts";
export const cats = [
  "Alkali metal",
  "Toprak alkali metal",
  "Geçiş metali",
  "Diğer metal",
  "Yarı metal",
  "Diğer ametal",
  "Halojen",
  "Soy gaz",
  "Lantanit",
  "Aktinit",
];
export const sub = (s: string) => s.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[+d]);
export const pretty = (s: string) =>
  s
    .replace(/\d+/g, (v, i) => (i === 0 ? v : sub(v)))
    .replace(
      /\^([₀-₉]*)([+-])/g,
      (_, v, q) =>
        v.replace(
          /[₀-₉]/g,
          (c: string) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["₀₁₂₃₄₅₆₇₈₉".indexOf(c)],
        ) + (q === "+" ? "⁺" : "⁻"),
    )
    .replace(/[+-]$/, (c) => (c === "+" ? "⁺" : "⁻"));
export const bySymbol = (s: string) => elements.find((e) => e.s === s)!;
export function parse(raw: string) {
  const bad = () => {
    throw Error(
      "Simgeleri büyük harfle başlat ve sayıları simgelerden sonra yaz. Örnek: Ca(OH)₂",
    );
  };
  let f = raw
    .trim()
    .replace(/[₀-₉]/g, (c) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(c)))
    .replace(
      /([⁰¹²³⁴⁵⁶⁷⁸⁹]*)(⁺|⁻)$/,
      (m, d, q) =>
        "^" +
        d.replace(/./g, (c: string) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)) +
        (q === "⁺" ? "+" : "-"),
    );
  if (f.length > 80) bad();
  let charge = 0;
  f = f.replace(/(?:\^([1-9]\d*)?)?([+-])$/, (_, v, q) => {
    charge = (v ? Number(v) : 1) * (q === "+" ? 1 : -1);
    return "";
  });
  let i = 0;
  function number() {
    const n = f.slice(i).match(/^\d+/)?.[0];
    if (!n) return 1;
    if (n[0] === "0" || +n > 999) bad();
    i += n.length;
    return +n;
  }
  const times = number();
  function group(depth: number) {
    const out: Record<string, number> = {};
    while (i < f.length && f[i] !== ")") {
      let entry: Record<string, number>;
      if (f[i] === "(") {
        i++;
        entry = group(depth + 1);
        if (f[i++] !== ")") bad();
      } else {
        let s = f.slice(i).match(/^[A-Z][a-z]?/)?.[0] || "";
        if (!bySymbol(s)) bad();
        i += s.length;
        entry = { [s]: 1 };
      }
      let n = number();
      for (const [s, x] of Object.entries(entry)) {
        out[s] = (out[s] || 0) + x * n;
        if (out[s] * times > 99999) bad();
      }
    }
    if (!Object.keys(out).length || (!depth && i !== f.length)) bad();
    return out;
  }
  const unit = group(0),
    count = { ...unit };
  for (const s in count) count[s] *= times;
  if (Math.abs(charge) > 999) bad();
  return {
    unit,
    count,
    times,
    charge: charge * times,
    body: f.replace(/^\d+/, ""),
    total: Object.values(count).reduce((a, b) => a + b, 0),
  };
}
export type Progress = { stage: number; due: number };
export function review(
  a: Progress | undefined,
  correct: boolean,
  now = Date.now(),
): Progress {
  if (!correct) return { stage: 0, due: now };
  if (a && a.due > now) return a;
  const stage = Math.min((a?.stage || 0) + 1, 5);
  return { stage, due: now + [1, 3, 7, 14, 30][stage - 1] * 86400000 };
}
export const boil = (p: number) => (p === 1 ? 100 : p === 2 ? 120.6 : 81.6);
export const phase = (t: number, p: number) =>
  t < 0
    ? "Katı"
    : t === 0
      ? "Katı + sıvı"
      : t < boil(p)
        ? "Sıvı"
        : t === boil(p)
          ? "Sıvı + gaz"
          : "Gaz";
export const gas = (kelvin: number, liters: number) =>
  (0.082057 * kelvin) / liters;
export const reactions = [
  [
    "2H2 + O2",
    "2H2O",
    "Su oluşumu",
    "İki hidrojen molekülü ile bir oksijen molekülündeki atomlar iki su molekülüne dağılır.",
  ],
  [
    "2H2O2",
    "2H2O + O2",
    "Peroksidin ayrışması",
    "Hidrojen peroksitten su ve oksijen oluşur.",
  ],
  [
    "CH4 + 2O2",
    "CO2 + 2H2O",
    "Metanın tam yanması",
    "Karbon, karbondioksite dönüşür. Hidrojen atomları suda bulunur.",
  ],
  [
    "HCl + NaOH",
    "NaCl + H2O",
    "Nötrleşme",
    "Sulu ortamda asitten gelen hidrojen iyonu ile hidroksit su oluşturur.",
  ],
  [
    "AgNO3 + NaCl",
    "AgCl + NaNO3",
    "Çökelme",
    "Suda gümüş ve klorür iyonları katı gümüş klorür oluşturur.",
  ],
  [
    "4Fe + 3O2",
    "2Fe2O3",
    "Demirin oksitlenmesi",
    "Demir ve oksijenin demir(III) oksit oluşturduğu basitleştirilmiş bir örnek.",
  ],
  [
    "N2 + 3H2",
    "2NH3",
    "Amonyak oluşumu",
    "İki azot atomu iki amonyak molekülüne geçer.",
  ],
  [
    "CaCO3",
    "CaO + CO2",
    "Kireç taşının ayrışması",
    "Karbonatın karbonu karbondioksitte bulunur.",
  ],
  [
    "2Mg + O2",
    "2MgO",
    "Magnezyum oksit",
    "İki oksijen atomunun her biri bir oksit iyonuna dönüşür.",
  ],
  [
    "6CO2 + 6H2O",
    "C6H12O6 + 6O2",
    "Fotosentez",
    "Işık enerjisiyle gerçekleşen çok aşamalı sürecin net denklemidir.",
  ],
  [
    "C6H12O6 + 6O2",
    "6CO2 + 6H2O",
    "Hücresel solunum",
    "Glikozun oksijenli solunumla parçalanmasının net denklemi.",
  ],
  [
    "NaHCO3 + CH3COOH",
    "CH3COONa + CO2 + H2O",
    "Karbonat ve asit",
    "Kabarcıkların içinde karbondioksit gazı bulunur.",
  ],
];
