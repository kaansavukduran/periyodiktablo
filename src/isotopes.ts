import data from "./nuclides.json" with { type: "json" };
import { elements } from "./core.ts";
export function nucleus(p: number, n: number) {
  const el = elements[p - 1],
    status = data[p - 1][n] || "-";
  const label = el.name + "-" + (p + n),
    mass = String(p + n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
  const note =
    status === "S"
      ? "Kararlı çekirdek"
      : status === "U"
        ? p === 2 && n === 5
          ? "Çok kısa ömürlü · Kararsız"
          : "Kararsız çekirdek"
        : status === "?"
          ? "Kararlılık bilgisi eksik"
          : "Varsayımsal · Veri setinde yok";
  return { label, status, note, symbol: mass + el.s };
}
export const relations = ["İzotop", "İzoton", "İzobar"];
export function compare(p: number, n: number, x: number, y: number) {
  if (p === x && n === y) return "Aynı çekirdek";
  if (p === x) return "İzotop";
  if (n === y) return "İzoton";
  if (p + n === x + y) return "İzobar";
  return "Üçü de farklı";
}
export function relatives(p: number, n: number, kind: string) {
  const list: { p: number; n: number }[] = [];
  for (let i = 1; i <= 118; i++) {
    const row = data[i - 1];
    if (kind === "İzotop" && i !== p) continue;
    for (let j = 0; j < row.length; j++)
      if (row[j] !== "-" && compare(p, n, i, j) === kind)
        list.push({ p: i, n: j });
  }
  const rank = (a: { p: number; n: number }) =>
    (data[a.p - 1][a.n] === "S" ? 0 : 200) +
    Math.abs(a.p - p) +
    Math.abs(a.n - n);
  return list.sort((a, b) => rank(a) - rank(b));
}
