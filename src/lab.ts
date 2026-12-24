import { drop } from "./drop.ts";
import { freeHTML, mountRoom, leaveRoom } from "./free.ts";
import { parse, pretty, bySymbol } from "./core.ts";
import { formula, initFormula } from "./formula.ts";
import { actions, $, btn, select, fmt, icon, main } from "./ui.ts";
import { startBoard, bindBoard } from "./molecules.ts";
import {
  experiment,
  initExperiment,
  reaction,
  initReaction,
  stop,
} from "./experiments.ts";
import { atomHTML, setAtom } from "./atom.ts";
export function stopLab() {
  stop();
  leaveRoom();
}
function special(view: string) {
  if (view === "zoom")
    return `<div class="flow">${drop(0)}${btn("Damladan atoma yaklaş", "zoom:0", "primary")}</div>`;
  if (view === "salt" || view === "metal")
    return `<div class="flow"><div class="paper crystal ${view}">${Array.from({ length: 20 }, (_, i) => "<b>" + (i % 2 && view === "salt" ? "Cl" : "Na") + "<sup></sup></b>").join("")}${view === "metal" ? "<span>e⁻　　 e⁻　　 e⁻</span>" : ""}</div>${btn(view === "salt" ? "Elektron aktar" : "İletimi başlat", "transfer", "primary")}<p id="transfer">${view === "salt" ? "Her sodyum bir elektron verir, her klor bir elektron alır." : "Hareket edebilen elektronları izle."}</p></div>`;
  if (view === "ph")
    return `<div class="flow"><h2>pH ölçeği</h2><div class="paper zoom" id="value"></div><input type="range" id="ph" min="0" max="14" value="7" aria-label="pH"><div class="stackRow">${["Limon suyu", "Saf su", "Sabunlu su"].map((v, i) => btn(v, "ph:" + [2, 7, 10][i], "neutral")).join("")}</div><small>Yaklaşık örnek değerler · 25 °C</small></div>`;
  return `<div class="flow"><h2>Mol hesabı</h2>${select("substance", "Madde", ["H₂O", "CO₂", "O₂"], 0)}<label>Mol miktarı<input id="moles" type="range" value="1" min=".5" max="10" step=".5"></label><div class="paper math" id="value"></div></div>`;
}
actions.transfer = () => {
  const box = $(".crystal"),
    active = box.classList.toggle("motion"),
    salt = box.classList.contains("salt");
  box
    .querySelectorAll("sup")
    .forEach(
      (s, i) => (s.textContent = active ? (salt && i % 2 ? "−" : "+") : ""),
    );
  $('[data-do="transfer"]').textContent = active
    ? "Başa dön"
    : salt
      ? "Elektron aktar"
      : "İletimi başlat";
  $("#transfer").textContent = active
    ? salt
      ? "Na → Na⁺ + e⁻ · Cl + e⁻ → Cl⁻. Karşıt yüklü iyonlar örgü oluşturur."
      : "Elektronlar yapı boyunca hareket edebilir."
    : "Başlangıç görünümü";
};
actions.ph = (a) => {
  const x = $<HTMLInputElement>("#ph");
  x.value = a;
  $("#value").innerHTML =
    `<b style="color:${+a < 7 ? "#b03426" : +a > 7 ? "#1850aa" : "#27664f"}">pH ${a} · ${+a < 7 ? "Asidik" : +a > 7 ? "Bazik" : "Nötr"}</b>`;
};
function calc() {
  const f = ["H2O", "CO2", "O2"][+$<HTMLSelectElement>("#substance").value],
    n = +$<HTMLInputElement>("#moles").value,
    a = parse(f);
  const sum = Object.entries(a.count).reduce(
    (x, [s, k]) => x + bySymbol(s).mass * k,
    0,
  );
  $("#value").innerHTML =
    `<h2>${fmt(n)} mol ${pretty(f)}</h2><p>${Object.entries(a.count)
      .map(([s, k]) => k + " × " + fmt(bySymbol(s).mass, 3))
      .join(
        " + ",
      )} = ${fmt(sum, 3)} g/mol</p><h2>${fmt(n)} × ${fmt(sum, 3)} ≈ ${fmt(n * sum)} g</h2><p>Yaklaşık ${fmt(n * 6.022)} × 10²³ molekül</p>`;
}
export function practice(view: string) {
  if (["zoom", "ph", "calc", "salt", "metal"].includes(view))
    return special(view);
  const x = view.slice(1);
  switch (view[0]) {
    case "f":
      return formula(x);
    case "x":
      return experiment(+x);
    case "r":
      return reaction(+x);
    case "m":
      return startBoard(x, false);
    default:
      return "";
  }
}
export function practiceInit(view: string) {
  bindBoard();
  initExperiment();
  initReaction();
  initFormula();
  if (view === "ph") {
    $("#ph").oninput = (e) =>
      actions.ph((e.target as HTMLInputElement).value, main);
    actions.ph("7", main);
  }
  if (view === "calc") {
    $("#moles").oninput = calc;
    $("#substance").onchange = calc;
    calc();
  }
}
export function lab(arg: string, sub: string) {
  let keys = ["atom", "molekul", "formul", "deney", "tepkime", "serbest"],
    i = Math.max(0, keys.indexOf(arg));
  if (i === 0) setAtom(1);
  return `<div class="page lab"><div class="bar"><h1>Sandbox <small>2.2</small></h1>${btn("Derse dön", "return", "link")}</div><div class="tabs">${["Atom", "Molekül", "Formül", "Deney", "Tepkime", "Serbest Ortam"].map((s, j) => btn(s, "go:/sandbox/" + keys[j], i === j ? "active" : "")).join("")}</div>${i === 5 ? freeHTML() : i === 0 ? atomHTML(true) : i === 1 ? startBoard("", true) : i === 2 ? formula(sub === "su" ? "H2O" : "H2O2") : i === 3 ? experiment(0) : reaction(0)}</div>`;
}
export function labInit() {
  mountRoom();
  practiceInit("");
}
