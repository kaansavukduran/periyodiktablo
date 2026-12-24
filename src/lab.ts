import { freeHTML, mountRoom, leaveRoom } from "./free.ts";
import { parse, pretty, models, elements, bySymbol, lessons } from "./core.ts";
import { modelFor } from "./models.ts";
import {
  actions,
  $,
  btn,
  select,
  fmt,
  esc,
  icon,
  go,
  state,
  main,
} from "./ui.ts";
import { picture, startBoard, bindBoard } from "./molecules.ts";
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
let token = "",
  training = 0,
  example = 0;
function formula(f: string) {
  token = "";
  training = 0;
  example = 0;
  return `<div class="flow" id="formula"><div class="bar"><h2>Formülü oku ve yaz</h2>${select("challenge", "Alıştırma", ["Serbest yaz", "Modeli oku", "Anlatımdan yaz"], 0)}</div><div id="prompt"></div><div class="stackRow"><input id="chem" value="${esc(f)}" maxlength="80" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Kimyasal formül">${btn("Temizle", "key:clear", "neutral")}</div><div id="keys" class="stackRow">${"H O C N Na Cl Ca S ( ) 1 2 3 4 5 6 7 8 9 0 ⁺ ⁻ ^ ⌫"
    .split(" ")
    .map((k) => btn(k, "key:" + k, "neutral"))
    .join(
      "",
    )}</div><div id="out"></div><div class="stackRow">${["H2O", "H2O2", "2H2O", "2H", "H2", "CO", "Co", "Na+", "Ca(OH)2", "SO4^2-"].map((f) => btn(pretty(f), "formula:" + f, "neutral")).join("")}</div><small>Normal rakam kullan. Üst indis için ^ yaz. Örneğin SO4^2- sülfat iyonudur. P fosforun simgesi, p⁺ ise protonun kısaltmasıdır.</small></div>`;
}
const quizF = ["H2O", "H2O2", "O2", "CO2", "N2", "CH4", "NH3"];
function question() {
  const f = quizF[example],
    a = parse(f);
  $("#prompt").innerHTML = training
    ? `<div class="flow">${
        training === 1
          ? '<div class="paper mini">' + picture(modelFor(f)!) + "</div>"
          : "<p>" +
            Object.entries(a.count)
              .map(
                ([s, n]) => n + " " + bySymbol(s).name.toLocaleLowerCase("tr"),
              )
              .join(" ve ") +
            " içeren " +
            modelFor(f)!.name.toLocaleLowerCase("tr") +
            " molekülünün formülünü yaz.</p>"
      }<div>${btn("Kontrol et", "fcheck", "primary")} ${btn("Sonraki", "fnext", "neutral")}</div><p id="fmsg" role="status"></p></div>`
    : "";
  actions.formula(training ? "" : "H2O", main);
}
actions.fcheck = () => {
  let typed = $<HTMLInputElement>("#chem").value.trim(),
    expected = quizF[example];
  $("#fmsg").textContent =
    typed === expected || typed === pretty(expected)
      ? "Doğru! " + pretty(expected) + " · " + modelFor(expected)!.name
      : "Atomları yeniden say. Simgelerin büyük ve küçük harflerine dikkat et.";
};
actions.fnext = () => {
  example = (example + 1) % quizF.length;
  question();
};
function read() {
  const raw = $<HTMLInputElement>("#chem").value.trim();
  if ($("#fmsg")) $("#fmsg").textContent = "";
  const out = $("#out");
  if (!raw) {
    out.innerHTML =
      "<p>Bir formül yaz veya aşağıdaki örneklerden birini seç.</p>";
    return;
  }
  try {
    const a = parse(raw),
      model = !a.charge ? modelFor(a.body) : undefined;
    const digits = String(a.times),
      coef = raw.startsWith(digits),
      parts = a.body.match(/[A-Z][a-z]?|\d+|[()]/g)!,
      hi = token.startsWith("sym") ? token.substring(3) : "";
    const charge = a.charge / a.times;
    const segments =
      (coef ? btn(digits, "token:co", "tok") : "") +
      parts
        .map((x, i) => {
          let last = parts[i - 1];
          return btn(
            /^\d/.test(x) ? "<sub>" + x + "</sub>" : x,
            "token:" +
              (/^\d/.test(x)
                ? last === ")"
                  ? "group"
                  : "sub" + last
                : x === "("
                  ? "group"
                  : x === ")"
                    ? "group"
                    : "sym" + x),
            "tok",
          );
        })
        .join("") +
      (charge
        ? btn(
            pretty(
              "^" +
                (Math.abs(charge) === 1 ? "" : Math.abs(charge)) +
                (charge > 0 ? "+" : "-"),
            ),
            "token:charge",
            "tok",
          )
        : "");
    let explanation =
      token === "co"
        ? "Katsayı tüm formülü " + a.times + " kez sayar."
        : token === "charge"
          ? "Üst indis bir iyonun yükünü verir."
          : token === "group"
            ? "Parantezden sonraki sayı içerideki her simgeyi çarpar."
            : token.startsWith("sub")
              ? "Alt indis önündeki " + token.slice(3) + " simgesini sayar."
              : hi
                ? bySymbol(hi).name + " · Bir birimde " + a.unit[hi] + " atom."
                : "Harflerin ve sayıların anlamı için üzerlerine dokun.";
    const specific: Record<string, string> = {
      C2H6O: "İki olası yapı: CH₃–CH₂–OH (etanol) ve CH₃–O–CH₃ (dimetil eter).",
      H4O2: "Bu yazım iki ayrı su molekülünü belirtmez. İki molekül için 2H₂O yaz.",
      "Ca(OH)2": "İyon oranı 1 Ca²⁺ ve 2 OH⁻.",
      NaCl: "İyonik örgüde Na⁺ ile Cl⁻ oranı 1’e 1.",
    };
    out.innerHTML = `<div class="paper formulaPaper"><div class="notation">${segments}</div><div class="pictures">${
      model
        ? Array.from({ length: Math.min(a.times, 6) }, () =>
            picture(
              model,
              hi || (token.slice(0, 3) === "sub" && token.slice(3)) || "",
            ),
          ).join("")
        : Object.entries(a.count)
            .map(
              ([s, n]) =>
                `<div class="atomsRow">${Array.from({ length: Math.min(n, 8) }, () => "<i>" + s + "</i>").join("")}${n > 8 ? "…" : ""}</div>`,
            )
            .join("")
    }</div>${model && a.times > 6 ? "İlk 6 model gösteriliyor." : ""}<p>${explanation}</p></div>
<div class="bar"><h3>${model ? model.name + " · " + a.times + " molekül" : a.charge ? "Toplam yük " + a.charge : "Atom sayımı"} · ${a.total} atom</h3>${model ? btn("3B incele", "three:" + model.f, "link") : ""}</div>
<div class="stackRow">${Object.entries(a.count)
      .map(([s, n]) =>
        btn(
          n + " " + bySymbol(s).name,
          "token:sym" + s,
          hi === s ? "on" : "neutral",
        ),
      )
      .join(
        "",
      )}</div><small>${specific[a.body] || (!model ? "Sayımlar bir yapının varlığını veya bağ düzenini doğrulamaz." : "")}</small>`;
  } catch (e) {
    out.innerHTML = '<p class="bad">' + esc((e as Error).message) + "</p>";
  }
}
actions.key = (k) => {
  const input = $<HTMLInputElement>("#chem"),
    i = input.selectionStart ?? 0,
    j = input.selectionEnd ?? 0;
  if (k === "clear") input.value = "";
  else
    input.setRangeText(
      k === "⌫" ? "" : k,
      k === "⌫" && i === j ? Math.max(0, i - 1) : i,
      j,
      "end",
    );
  input.focus();
  token = "";
  read();
};
actions.token = (k) => {
  token = k;
  read();
};
actions.formula = (f) => {
  $<HTMLInputElement>("#chem").value = f;
  token = "";
  read();
};
function special(view: string) {
  if (view === "zoom")
    return `<div class="flow"><div class="paper zoom">${icon("drop")}</div>${btn("Damladan atoma yaklaş", "zoom:0", "primary")}</div>`;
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
  if ($("#chem")) {
    $("#chem").oninput = () => {
      token = "";
      read();
    };
    $("#challenge").onchange = (e) => {
      training = +(e.target as HTMLSelectElement).value;
      question();
    };
    read();
  }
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
  return `<div class="page lab"><div class="bar"><h1>Sandbox <small>2.0</small></h1>${btn("Derse dön", "return", "link")}</div><div class="tabs">${["Atom", "Molekül", "Formül", "Deney", "Tepkime", "Serbest Ortam"].map((s, j) => btn(s, "go:/sandbox/" + keys[j], i === j ? "active" : "")).join("")}</div>${i === 5 ? freeHTML() : i === 0 ? atomHTML(true) : i === 1 ? startBoard("", true) : i === 2 ? formula("H2O") : i === 3 ? experiment(0) : reaction(0)}</div>`;
}
export function labInit() {
  mountRoom();
  practiceInit("");
}
