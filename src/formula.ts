import { parse, pretty, bySymbol, models } from "./core.ts";
import { modelFor } from "./models.ts";
import { story, stories, writing, hint, drills } from "./naming.ts";
import {
  actions,
  $,
  btn,
  icon,
  esc,
  select,
  modal,
  dlg,
  main,
  resetFocus,
} from "./ui.ts";
import { picture } from "./molecules.ts";

let token = "",
  training = 0,
  index = 0,
  solved = false,
  freeText = "";
const input = () => $<HTMLInputElement>("#chem");
const quizList = () =>
  training === 1 ? drills.filter((f) => modelFor(f)) : drills;
const shortcuts = ["H2O", "H2O2", "2H2O", "CO2"];
const exampleButton = (f: string) => btn(pretty(f), "formula:" + f, "shortcut");
export function formula(f: string) {
  token = "";
  training = index = 0;
  solved = false;
  freeText = f;
  return `<section id="formula">
  <div class="bar formulaHead"><h2>Formül atölyesi</h2>${select("challenge", "Çalışma biçimi", ["Keşfet", "Modelden yaz", "Sayıdan yaz", "Adından yaz"], 0)}</div>
  <div id="prompt"></div>
  <div id="editor">
  <div class="entry"><input id="chem" value="${esc(f)}" maxlength="80" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Formül yaz" aria-label="Kimyasal formül">${btn(icon("close"), "key:clear", "square", "Temizle")}<button type="button" aria-controls="keys" aria-expanded="false" data-do="keypad">Tuşlar ${icon("down")}</button></div>
  <div id="keys" hidden>${"H O C N Na Cl Ca S Mg F B ( ) 1 2 3 4 5 6 7 8 9 0 ^ ⁺ ⁻ ⌫"
    .split(" ")
    .map((k) => btn(k, "key:" + k, "neutral"))
    .join("")}</div>
  <div id="samples">${shortcuts.map(exampleButton).join("")}${btn("Tümü " + icon("down"), "examples", "link")}</div>
  <div id="attempt"></div><div id="fmsg" role="status"></div>
  </div>
  <div id="out"></div>
  <details class="syntax"><summary>Yazım ve adlandırma rehberi</summary>${guide()}</details>
  </section>`;
}
function guide() {
  return `<div class="flow">
  <h3>Harfler ve sayılar</h3>
  <p><b>H</b> hidrojen, <b>He</b> helyum. Bir simgenin ilk harfi büyük, varsa ikincisi küçüktür. P fosforun simgesi, p⁺ ise protonun kısaltmasıdır.</p>
  <p><b>2H₂O</b> iki su molekülü. Alttaki 2 bir moleküldeki H sayısı, baştaki 2 ise molekül sayısı. Toplam 4 H ve 2 O var. Klavyede 2H2O yazabilirsin.</p>
  <h3>Adı nasıl okurum?</h3>
  <p>Önce hangi tür örneğe baktığını bul. Her ad sayıları doğrudan vermez.</p>
  <p><b>Ön ekler</b> · İki farklı ametalden oluşan pek çok bileşikte atom sayısını ön eklerden okuyabilirsin.</p>
  <div class="prefixes">${["mono", "di", "tri", "tetra", "penta"].map((s, i) => `<span>${i + 1}<b>${s}</b></span>`).join("")}</div>
  <p>Örneğin karbondioksitte bir karbon ve iki oksijen var. İlk element bir taneyse genellikle mono denmez. Bor triflorürde bir B ve üç F var, yani BF₃.</p>
  <p><b>Özel adlar ve yapı</b> · Su ve amonyak gibi adları yapılarıyla birlikte öğreniriz. Hidrojen peroksitte “peroksit” ortadaki –O–O– grubunu anlatır. Bu yaygın ad hidrojen sayısını söylemez. İki hidrojen gerektiğini bağları tamamlayarak buluruz. İki oksijen görmek de tek başına yetmez. CO₂’de oksijenler birbirine bağlanmaz.</p>
  <p><b>İyonlar</b> · Önce artı, sonra eksi yüklü iyonun adını söyleriz. Yüksüz bir bileşikte yükler dengelenir. Kalsiyum hidroksitte bir Ca²⁺ için iki OH⁻ gerektiğinden Ca(OH)₂ yazarız.</p>
  <p><b>Üstteki sayı</b> · SO₄²⁻ için SO4^2- yaz. ^ işaretinden sonraki 2− bütün iyonun yüküdür.</p></div>`;
}
actions.whyName = (f) => {
  const [name, why] = story(f)!;
  modal(
    name + " · " + pretty(f),
    `<div class="paper questionArt">${picture(modelFor(f)!)}</div><h3>Neden bu ad?</h3><p>${why}</p><h3>Nasıl yazılır?</h3><p>${writing(parse(f))}</p>${btn("Farkı bul", "contrast:0", "primary")}`,
  );
};
actions.examples = () => {
  const examples = [
    ...new Set([
      ...shortcuts,
      "CO",
      "Co",
      "O2",
      "2H",
      "H2",
      "NaCl",
      "Ca(OH)2",
      "SO4^2-",
      "Na+",
      "C2H6O",
      ...Object.keys(stories),
      ...models.map((m) => m.f),
    ]),
  ];
  modal(
    "Bir örnek seç",
    `<div class="exampleList">${examples.map((f) => btn(`<b>${pretty(f)}</b> ${f === "2H" ? "İki hidrojen atomu" : f === "2H2O" ? "İki su molekülü" : story(f)?.[0]}`, "formula:" + f, "row")).join("")}</div>`,
  );
};
function question() {
  const f = quizList()[index],
    a = parse(f);
  solved = false;
  $("#samples").hidden = !!training;
  $("#prompt").innerHTML = training
    ? `<div class="bar"><b>${training === 1 ? "Modelin formülünü yaz" : training === 2 ? "Atomları birleştir" : "Bu adı formüle çevir"}</b><small>${index + 1} / ${quizList().length}</small></div>
  <div class="paper questionArt">${
    training === 1
      ? picture(modelFor(f)!)
      : training === 2
        ? Object.entries(a.count)
            .map(([s, n]) => n + " " + bySymbol(s).name.toLocaleLowerCase("tr"))
            .join(" ve ")
        : story(f)![0]
  }</div>`
    : "";
  actions.formula(training ? "" : freeText, main);
  if (training) $("#formula").scrollIntoView({ block: "start" });
}
function controls() {
  $("#attempt").innerHTML = !training
    ? ""
    : solved
      ? btn(
          index === quizList().length - 1
            ? "Turu tamamla"
            : "Sonraki " + icon("next"),
          "fnext",
          "primary",
        ) + btn("Yeniden yaz", "retry", "neutral")
      : btn("Kontrol et", "fcheck", "primary") +
        btn(icon("bulb") + " İpucu", "fhint", "link") +
        btn("Çözümü gör", "reveal");
}
function result(correct: boolean) {
  const f = quizList()[index];
  solved = true;
  token = "";
  input().value = f;
  input().blur();
  controls();
  read();
  $("#fmsg").innerHTML = correct
    ? `<b class="good">${icon("check")} Doğru!</b> ${pretty(f)} · ${story(f)![0]}`
    : "Çözümü incele, sonra tekrar yazmayı dene.";
  $("#attempt").scrollIntoView({ block: "start" });
  $("#attempt button").focus({ preventScroll: true });
}
actions.retry = question;
actions.fhint = () => {
  const f = quizList()[index],
    a = parse(f);
  $("#fmsg").textContent =
    training === 3
      ? story(f)![1]
      : Object.entries(a.unit)
          .map(
            ([s, n]) =>
              bySymbol(s).name +
              " için " +
              s +
              (n === 1 ? " yeterli." : " simgesinden sonra " + n + " yaz."),
          )
          .join(" ");
};
actions.reveal = () => result(false);
actions.fcheck = () => {
  const message = hint(input().value.trim(), quizList()[index]);
  if (message) {
    input().blur();
    $("#fmsg").textContent = message;
    $("#fmsg").scrollIntoView({ block: "nearest" });
  } else result(true);
};
actions.fnext = () => {
  if (index === quizList().length - 1) {
    modal(
      "Tur tamamlandı",
      `<p>${quizList().length} örneğin sonuna geldin. Bu kez başka bir ipucuyla yazmayı dene.</p>${btn(training === 3 ? "Modelden yaz" : "Adından yaz", "switchDrill:" + (training === 3 ? 1 : 3), "primary")}${btn("Keşfet", "switchDrill:0", "neutral")}`,
    );
    return;
  }
  index++;
  question();
};
actions.nameDrill = (key) => {
  training = 3;
  $<HTMLSelectElement>("#challenge").value = "3";
  index = Math.max(0, drills.indexOf(key));
  question();
};
actions.switchDrill = (k) => {
  dlg.close();
  $<HTMLSelectElement>("#challenge").value = k;
  training = +k;
  index = 0;
  question();
};
const bonds: Record<string, string> = {
  H2O2: "Bir çizgi, iki atomun bir çift elektronu paylaştığını gösterir. Burada her O iki bağ yapar. O–O çizgisi ikisinin de birer bağını kullanır. Her O için bir bağ daha gerekir.",
  H2O: "Bu yapıda O iki bağ, H bir bağ yapar. Oksijenin iki bağını tamamlamak için iki hidrojen gerekir.",
  NH3: "Bu yapıda azot üç bağ yapar. Her hidrojen yalnız bir bağ yaptığı için üç hidrojen gerekir.",
  CH4: "Bu yapıda karbon dört bağ yapar. Her hidrojen yalnız bir bağ yaptığı için dört hidrojen gerekir.",
};
actions.fillBond = (v) => {
  const [f, amount] = v.split(","),
    n = Number(amount),
    m = modelFor(f)!;
  const total = m.atoms.filter((s) => s === "H").length,
    done = n === total;
  const diagram = picture(m);
  modal(
    "Neden " + ["", "", "iki", "üç", "dört"][total] + " hidrojen?",
    `<div class="paper questionArt bondSteps">${diagram}</div>
  <small>${n} / ${total} hidrojen · ${done ? "Tüm bağlar tamam" : "Kesikli yerler modelde dolduracağın bağları gösteriyor."}</small>
  <p>${!n ? bonds[f] : !done ? `Bir H ekledin. ${total - n} bağ daha kaldı. Kalan her bağ için bir H ekle.` : f === "H2O2" ? "İki H ve iki O tek molekülde. HO yazarsak yalnızca en basit oranı veririz. Bir moleküldeki gerçek sayıları göstermek için H₂O₂ yazarız." : writing(parse(f))}</p>
  <div class="bar">${btn("Geri", "fillBond:" + f + "," + (n - 1), "neutral", "", !n)}${done ? btn("Farkı bul", "contrast:0", "primary") : btn(icon("plus") + " H ekle", "fillBond:" + f + "," + (n + 1), "primary")}</div>`,
  );
  const image = $(".bondSteps svg");
  image.setAttribute(
    "aria-label",
    m.name + " modeli, eklenen hidrojen sayısı " + n,
  );
  image
    .querySelectorAll('[data-atom="H"]')
    .forEach((node, i) => node.classList.toggle("vacant", i >= n));
  image
    .querySelectorAll('[data-end="H"]')
    .forEach((node, i) => node.classList.toggle("openBond", i >= n));
};

const pairs = [
  [
    "H2O",
    "H2O2",
    "Hangisinde iki oksijen birbirine bağlı?",
    "H₂O’da yalnızca bir O var. H₂O₂’de ortadaki tek bağ iki oksijeni birleştiriyor.",
    1,
  ],
  [
    "H2O2",
    "CO2",
    "İkisinde de iki oksijen var. Hangisi peroksit?",
    "O=C=O içinde her O karbona bağlı. Yalnız H–O–O–H içinde –O–O– grubu var. Di sayıyı, peroksit burada yapıyı anlatıyor.",
    0,
  ],
  [
    "2H2O",
    "H2O2",
    "Hangisinde dört hidrojen atomu var?",
    "2H₂O iki ayrı su molekülü demek. Her birinde iki H var. 2 × 2 = 4 H. H₂O₂ ise yalnızca iki H içerir.",
    0,
  ],
  [
    "CO",
    "CO2",
    "Hangisi karbondioksit?",
    "Di iki demek. İki oksijeni CO₂’deki küçük 2 gösterir. CO’da bir oksijen var, adı karbonmonoksit.",
    1,
  ],
  [
    "O2",
    "H2O2",
    "Hangi modelde iki O arasında tek çizgi var?",
    "O₂’de iki çizgi çift bağı gösterir. H₂O₂’de iki oksijenin arasındaki tek çizgi tek bağı gösterir.",
    1,
  ],
] as const;
actions.contrast = (v) => {
  const i = +v,
    [a, b, q] = pairs[i];
  modal(
    "Farkı bul",
    `<small>${i + 1} / ${pairs.length}</small><h3>${q}</h3><div class="formulaPairs">${[a, b].map((f, j) => btn(`<span>${Array.from({ length: parse(f).times }, () => picture(modelFor(parse(f).body)!)).join("")}</span>${pretty(f)}`, "pickPair:" + i + "," + j, "paper")).join("")}</div><div id="reason" role="status">Cevabın için bir modele dokun.</div>`,
  );
};
actions.pickPair = (a, t) => {
  const [i, j] = a.split(",").map(Number),
    [, , , why, k] = pairs[i],
    ok = j === k;
  $(".formulaPairs")
    .querySelectorAll("button")
    .forEach((b) => b.classList.remove("right", "miss"));
  t.classList.add(ok ? "right" : "miss");
  $("#reason").innerHTML =
    `<p><b class="${ok ? "good" : "bad"}">${ok ? "Buldun!" : "Tekrar dene."}</b> ${why}</p>${ok ? btn(i === pairs.length - 1 ? "Bitir" : "Sıradaki fark " + icon("next"), i === pairs.length - 1 ? "close" : "contrast:" + (i + 1), "primary") : ""}`;
};
function notation(a: ReturnType<typeof parse>, raw: string) {
  const parts = a.body.match(/[A-Z][a-z]?|\d+|[()]/g)!;
  const chip = (html: string, key: string, label: string) =>
    btn(html, "token:" + key, "tok" + (key === token ? " picked" : ""), label);
  return (
    (/^\d/.test(raw) ? chip(String(a.times), "co", "Katsayı " + a.times) : "") +
    parts
      .map((x, i) => {
        if (/^\d/.test(x))
          return chip(
            "<sub>" + x + "</sub>",
            parts[i - 1] === ")" ? "group" : "sub" + parts[i - 1],
            "Alt indis " + x,
          );
        if (x === "(" || x === ")") return chip(x, "group", "Parantez");
        return chip(x, "sym" + x, bySymbol(x).name);
      })
      .join("") +
    (a.charge
      ? chip(pretty(chargeText(a.charge / a.times)), "charge", "İyon yükü")
      : "")
  );
}
function chargeText(n: number) {
  return n
    ? (Math.abs(n) === 1 ? "" : "^" + Math.abs(n)) + (n > 0 ? "+" : "-")
    : "";
}
function read() {
  const raw = input().value.trim(),
    out = $("#out");
  if (!solved) $("#fmsg").textContent = "";
  if (!training) freeText = raw;
  if (training && solved) {
    $("#keys").hidden = true;
    $('[data-do="keypad"]').setAttribute("aria-expanded", "false");
    input().inputMode = "text";
  }
  if (training) $(".questionArt").hidden = solved;
  document
    .querySelectorAll<HTMLElement>("#samples button")
    .forEach((b) =>
      b.classList.toggle("on", b.dataset.do === "formula:" + raw),
    );
  if (training && !solved) {
    out.innerHTML = "";
    return;
  }
  if (!raw) {
    out.innerHTML =
      "<p>Bir formül yaz veya örneklerden birini seç. Küçük sayılar için normal rakam kullan.</p>";
    return;
  }
  try {
    const a = parse(raw),
      model = !a.charge ? modelFor(a.body) : undefined,
      hi = /^(sym|sub)/.test(token) ? token.slice(3) : "";
    const key = a.body + chargeText(a.charge / a.times);
    const info = story(key);
    const name =
      info?.[0] ||
      (a.charge ? "İyon" : a.body === "H4O2" ? "H₄O₂ ≠ 2H₂O" : "Atom sayımı");
    const why =
      info?.[1] ||
      (a.body === "H4O2" && !a.charge
        ? "İki ayrı su molekülünü göstermek için 2’yi başa koy. 2H₂O yazınca her molekülde iki H ve bir O bulunur."
        : "Bu yazım için doğrulanmış bir yapı yok. Atomları sayabiliriz. Bağları ve adı belirlemek için daha fazla bilgi gerekir.");
    const note =
      token === "co"
        ? `Katsayı tüm birimi ${a.times} kez sayar.`
        : token === "charge"
          ? `Bir iyonun yükü ${a.charge / a.times}. Toplam yük ${a.charge}.`
          : token === "group"
            ? "Parantezin dışındaki sayı, içerideki tüm atomları çarpar."
            : hi
              ? `${bySymbol(hi).name} · Bir birimde ${a.unit[hi]} atom, toplam ${a.count[hi]} atom.${token.startsWith("sub") ? " Küçük sayı hemen solundaki simgeye aittir." : ""}`
              : "Bir harfe veya sayıya dokun.";
    const images = model
      ? Array.from({ length: Math.min(a.times, 6) }, () =>
          picture(model, hi),
        ).join("")
      : Object.entries(a.count)
          .map(
            ([s, n]) =>
              `<div class="atomsRow">${Array.from({ length: Math.min(n, 8) }, () => "<i>" + s + "</i>").join("")}${n > 8 ? "…" : ""}</div>`,
          )
          .join("");
    out.innerHTML = `<div class="paper formulaPaper" data-formula="${key}"><div class="bar"><strong>${name}</strong>${model ? btn("3B incele", "three:" + model.f, "inkLink") : ""}</div>
    <div class="pictures">${images}</div>${model && a.times > 6 ? "İlk 6 model gösteriliyor." : ""}
    <div class="notation">${notation(a, raw)}</div><p role="status">${note}</p></div>
    <div class="reasoning">
    <div class="counts">${Object.entries(a.count)
      .map(([s, n]) =>
        btn(
          `<i class="dot dot${s}"></i>${n} ${s}`,
          "token:sym" + s,
          hi === s ? "on" : "",
          bySymbol(s).name + " atomlarını seç",
        ),
      )
      .join(
        "",
      )}<small>${a.total} atom${model ? " · " + a.times + " molekül" : a.charge ? " · Yük " + a.charge : ""}</small></div>
    <h3>${info && key !== "C2H6O" ? "Neden " + name.toLocaleLowerCase("tr") + "?" : "Ne anlama geliyor?"}</h3><p>${why}</p>
    ${Object.hasOwn(bonds, key) ? btn(icon("bulb") + " Bağları tamamla", "fillBond:" + key + ",0", "link") : ""}
    <h3>Nasıl yazılır?</h3><p>${writing(a)}</p>
    <div class="stackRow">${btn(icon("target") + " Farkı bul", "contrast:0", "primary")}${key === "H2O2" ? btn(icon("lab") + " Tepkimeyi izle", "tryPeroxide", "link") : !training ? btn("Adından yaz " + icon("next"), "nameDrill:" + key, "link") : ""}</div>
    </div>`;
  } catch (e) {
    out.innerHTML = '<p class="bad">' + esc((e as Error).message) + "</p>";
  }
}
actions.keypad = (_, t) => {
  const keys = $("#keys");
  keys.hidden = !keys.hidden;
  t.setAttribute("aria-expanded", String(!keys.hidden));
  input().inputMode = keys.hidden ? "text" : "none";
};
function edit() {
  token = "";
  solved = false;
  controls();
  read();
}
actions.key = (k) => {
  const el = input(),
    i = el.selectionStart ?? 0,
    j = el.selectionEnd ?? 0;
  if (k === "clear") el.value = "";
  else if (k === "⌫" || el.value.length - (j - i) < 80)
    el.setRangeText(
      k === "⌫" ? "" : k,
      k === "⌫" && i === j ? Math.max(i - 1, 0) : i,
      j,
      "end",
    );
  el.focus({ preventScroll: true });
  edit();
};
actions.token = (k) => {
  token = token === k ? "" : k;
  resetFocus(read);
};
actions.formula = (f) => {
  dlg.close();
  input().value = f;
  edit();
};
export function initFormula() {
  if (!input()) return;
  input().oninput = edit;
  input().onkeydown = (e) => {
    if (training && e.key === "Enter" && !e.isComposing)
      actions[solved ? "fnext" : "fcheck"]("", main);
  };
  $("#challenge").onchange = (e) =>
    actions.switchDrill((e.target as HTMLSelectElement).value, main);
  read();
}
