import { families } from "./families.ts";
import { applicationQuestions } from "./lessons.ts";
import "@fontsource-variable/inter/index.css";
import "./styles.css";
import { lessons, units, elements, cats } from "./core.ts";
import {
  main,
  $,
  state,
  actions,
  ic,
  btn,
  icon,
  dlg,
  init,
  save,
  backup,
  restore,
  modal,
  go,
  esc,
} from "./ui.ts";
import { drop } from "./drop.ts";
import { setAtom, atomHTML, firstSteps } from "./atom.ts";
import { table, tableInit, summary, elementDetail } from "./table.ts";
import { lab, labInit, practice, practiceInit, stopLab } from "./lab.ts";
import "./learn.css";
import { exam, examProgress } from "./exam/exam.ts";
let section = "",
  step = -1,
  choice = -1;
const slug = (i: number) => (i ? String(i + 1) : "atom-nedir");
const lessonPath = (i: number) => "/temel/" + slug(i);
function nav() {
  $("header").innerHTML =
    `<a href="#/temel" class="brand"><img src="./atom.svg" alt="" width="38" height="38">Periyodik Tablo</a><nav aria-label="Bölümler">${["tablo", "temel", "tyt", "tyt-ayt", "sandbox"].map((k, i) => `<a href="#/${k}" ${section === k ? 'aria-current="page"' : ""}>${icon(["table", "book", "target", "chart", "lab"][i])}<span>${['<span class="full">Periyodik </span>Tablo', '<span class="longName">Kimyanın Temeli</span><span class="shortName" aria-label="Kimyanın Temeli">Temel</span>', "TYT Kimya", "TYT-AYT Kimya", "Sandbox"][i]}</span></a>`).join("")}</nav><div class="extra">${ic("chart", "progress", "İlerlemem")}${ic("help", "help", "Yardım ve ayarlar")}</div>`;
}
const pct = () =>
  `<p>${state.done.length} / 60 ders tamamlandı</p><progress max="60" value="${state.done.length}"></progress>`;
actions.lessons = () => {
  modal(
    "Dersler",
    pct() +
      units
        .map(
          (u, i) =>
            `<details ${i === Math.floor(state.lesson / 5) ? "open" : ""}><summary>${i + 1}. ${u}</summary>${lessons
              .slice(i * 5, i * 5 + 5)
              .map((l, j) =>
                btn(
                  `${l.title} ${state.done.includes(i * 5 + j) ? icon("check") : ""}`,
                  "go:" + lessonPath(i * 5 + j),
                  "row " + (state.lesson === i * 5 + j ? "on" : ""),
                ),
              )
              .join("")}</details>`,
        )
        .join(""),
  );
  $("dialog details[open]").scrollIntoView({ block: "nearest" });
};
actions.progress = () =>
  modal(
    "İlerlemem",
    pct() +
      examProgress() +
      summary() +
      btn("Tekrarı başlat", "go:/tablo/calis", "primary") +
      btn("Derslere git", "lessons"),
  );
actions.help = () => {
  modal(
    "Yardım ve ayarlar · 2.3",
    `<p>İlk ders için <b>Kimyanın Temeli</b> bölümünü aç. Bir kavrama dokunarak açıklamasını görebilirsin. Adım adım çalış, ardından üç soruyu yanıtla.</p>${btn("Kimya sözlüğü", "dictionary", "row")}${btn("İlerlemem", "progress", "row")}${btn("Formül atölyesi", "go:/sandbox/formul", "row")}<h3>İlerlemeyi taşı</h3><p>Verilerin bu tarayıcıda saklanır. Başka bir cihaza geçerken yedek al.</p>${btn("Yedek indir", "backup", "neutral")} ${btn("Yedek yükle", "restore", "neutral")}<input type="file" hidden id="file" accept=".json"><details><summary>Kaynaklar ve lisanslar</summary><p>İzotop verileri <a href="https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html">IAEA LiveChart</a>. Atom verileri <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/">PubChem</a>, standart atom ağırlıkları <a href="https://ciaaw.org/atomic-weights.htm">CIAAW</a>. Kimya içeriği için <a href="https://openstax.org/details/books/chemistry-2e">Chemistry 2e</a>. Şemalar öğretim amaçlıdır. Gerçek deney talimatı içermez.</p><a href="./Inter.txt">Inter · OFL</a> · <a href="./Three.txt">Three.js · MIT</a></details>`,
  );
  $<HTMLInputElement>("#file").onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) restore(file);
  };
};
actions.backup = backup;
actions.restore = () => $("#file").click();
actions.dictionary = () => {
  modal(
    "Kimya sözlüğü",
    '<input type="search" id="dict" placeholder="Terim ara" aria-label="Terim ara"><div id="defs"></div>',
  );
  const input = $<HTMLInputElement>("#dict");
  function filter() {
    $("#defs").innerHTML =
      [
        ...lessons,
        ...families.map((f, i) => ({
          term: cats[i],
          def: f.fact + " " + f.use,
        })),
        {
          term: "Peroksit grubu",
          def: "Birbirine tek bağla bağlı iki oksijenden oluşan –O–O– grubu. Hidrojen peroksitte iki ucuna birer H bağlıdır.",
        },
        {
          term: "Sayı ön eki",
          def: "Bazı adlarda atom sayısını veren hece. Mono bir, di iki, tri üç, tetra dört, penta beş demek. Karbondioksitte iki oksijen vardır.",
        },
        {
          term: "Oksit",
          def: "Oksijenin başka bir elementle oluşturduğu ve oksijenin yükseltgenme basamağının −2 olduğu bileşik. Örneğin MgO ve CO₂.",
        },
        {
          term: "İzoton",
          def: "Nötron sayısı aynı, proton sayısı farklı çekirdeklerden biri. Örneğin helyum-7 ve berilyum-9.",
        },
        {
          term: "İzobar",
          def: "Kütle numarası aynı, proton sayısı farklı çekirdeklerden biri. Örneğin helyum-7 ve lityum-7.",
        },
        {
          term: "Nükleer izomer",
          def: "Proton ve nötron sayıları aynı kalırken farklı bir enerji durumunda bir süre kalan çekirdek.",
        },
      ]
        .sort((a, b) => a.term.localeCompare(b.term, "tr"))
        .filter((l) =>
          l.term
            .toLocaleLowerCase("tr")
            .includes(input.value.toLocaleLowerCase("tr")),
        )
        .map((l) => `<p><b>${l.term}</b><br>${l.def}</p>`)
        .join("") || "Terim bulunamadı. Aramayı temizle.";
  }
  input.oninput = filter;
  filter();
  input.focus();
};
const first = () => lessons[state.lesson];
function quiz() {
  const i = state.lesson,
    l = first(),
    other = lessons[(i + 1) % 60];
  const questions = [
    [l.q, l.right, l.wrong, l.intro],
    [
      "Bu tanım hangi kavrama ait? “" + l.def + "”",
      l.term,
      other.term,
      l.term + " · " + l.def,
    ],
    applicationQuestions[i],
  ];
  if (step >= 3)
    return `<div class="success">${icon("check")}<h2>${i === 59 ? "Son dersi tamamladın!" : "Ders tamamlandı"}</h2><p>${l.term} · ${l.def}</p>${pct()}${i < 59 ? `<p>Sırada <b>${lessons[i + 1].title}</b></p>` : ""}${btn("Tekrar çöz", "quiz")}</div>`;
  const [q, a, b, why] = questions[step];
  const items = (i + step + (step === 2 ? 1 : 0)) % 2 ? [b, a] : [a, b];
  return `<div class="quiz"><small>Soru ${step + 1} / 3</small><h2>${q}</h2>${items.map((x) => btn(x, "choice:" + Number(x === a), "answer " + (choice === Number(x === a) ? (x === a ? "good" : "bad") : ""), "", choice === 1)).join("")}<div role="status">${choice === -1 ? "" : `<p><b>${choice ? "Doğru!" : "Tekrar dene."}</b> ${why}</p>`}</div></div>`;
}
function footer() {
  const i = state.lesson;
  return `${step < 0 && !i ? btn(icon("book") + " Sözlük", "dictionary", "neutral") : btn(icon("back") + " Geri", "previous", "neutral")}${btn((step < 0 ? "Soruları çöz" : step === 2 ? "Dersi bitir" : step === 3 ? (i === 59 ? "İlerlemem" : "Sonraki ders") : "Devam") + icon("next"), "forward", "primary", "", step >= 0 && step < 3 && choice !== 1)}`;
}
function sidebar() {
  const i = state.lesson,
    l = first();
  return `<div class="lessonHead">${btn(icon("list") + " Dersler " + icon("down"), "lessons")}<small>Ders ${i + 1} / 60</small></div>
<div class="tracks">${Array.from({ length: 5 }, (_, j) => `<i class="${state.done.includes(i - (i % 5) + j) ? "done" : j === i % 5 ? "current" : ""}"></i>`).join("")}</div>
<h1>${l.title}</h1><p class="intro">${i === 0 ? l.intro.replace("atomlardan", btn("atomlardan", "term", "inline")) : l.intro}</p>
<div class="tabs">${btn(icon("book") + "Adım adım", "learn", step < 0 ? "active" : "")}${btn(icon("target") + "Kendini sına", "quiz", step >= 0 ? "active" : "")}</div>
<div class="guide">${step < 0 ? (i === 0 ? `<div id="firstSteps" aria-live="polite">${firstSteps()}</div>` : `<h3>${icon("bulb")} Sen dene</h3><p>${l.task}</p>${btn(icon("book") + " " + l.term, "term", "link")}`) : quiz()}</div>`;
}
function refresh() {
  const s = $(".lessonText");
  s.innerHTML = sidebar();
  $(".lessonFoot").innerHTML = footer();
  if (step >= 0) {
    if (matchMedia("(max-width:900px)").matches)
      $(".tabs").scrollIntoView({ block: "start" });
    else s.scrollTop = s.scrollHeight;
  }
}
actions.term = () =>
  modal(
    first().term,
    `<p>${first().def}</p>` + btn("Tüm sözlük", "dictionary", "link"),
  );
actions.zoom = (v) => {
  let i = +v;
  modal(
    "Bir damladan atoma",
    `${drop(i)}<small>${i + 1} / 4 · ${["Su damlası", "Su molekülleri", "Tek bir H₂O", "Hidrojen atomu"][i]}</small><p>${["Bir damla suyun içinde çok sayıda molekül var. Biraz daha yakından bakalım.", "Her kırmızı oksijene iki hidrojen bağlı. Ortadaki su molekülünü büyütelim.", "İki H ve bir O görüyoruz. H’nin yanına 2 yazarız. Tek O için sayı yazmayız. Bu yüzden suyun formülü H₂O.", "Soldaki H atomunun içinde bir proton ve bir elektron var. H bir atomu, H₂O ise üç atomdan oluşan bir molekülü gösteriyor."][i]}</p><div class="bar">${btn("Geri", "zoom:" + (i - 1), "neutral", "", !i)}${btn(i === 3 ? "Bitir" : "Yaklaş " + icon("next"), i === 3 ? "close" : "zoom:" + (i + 1), "primary")}</div>`,
  );
};
actions.quiz = () => {
  step = 0;
  choice = -1;
  refresh();
};
actions.learn = () => {
  step = choice = -1;
  refresh();
};
actions.choice = (a) => {
  choice = +a;
  refresh();
};
actions.forward = () => {
  if (step === 3) {
    if (state.lesson === 59) actions.progress("", main);
    else go(lessonPath(state.lesson + 1));
    return;
  }
  step++;
  choice = -1;
  if (step === 3) {
    if (!state.done.includes(state.lesson)) state.done.push(state.lesson);
    save();
  }
  refresh();
};
actions.previous = () => {
  if (step >= 0) {
    step--;
    choice = -1;
    refresh();
  } else if (state.lesson) go(lessonPath(state.lesson - 1));
};
actions.return = () => go(lessonPath(state.lesson));
function course(arg: string) {
  if (arg === "atom-nedir") state.lesson = 0;
  else if (+arg >= 1 && +arg <= 60 && Number.isInteger(+arg))
    state.lesson = +arg - 1;
  step = choice = -1;
  const { view } = first();
  if (view.startsWith("a")) setAtom(+view.slice(1));
  main.innerHTML = `<div class="course"><aside><div class="lessonText">${sidebar()}</div><footer class="lessonFoot">${footer()}</footer></aside><section class="workspace">${view.startsWith("a") ? atomHTML() : view.startsWith("t") ? elementDetail(elements[+view.slice(1) - 1], true) : practice(view)}</section></div>`;
  practiceInit(view);
}
function route() {
  if (location.hash === "#main") {
    main.focus();
    history.replaceState(null, "", "#" + state.route);
    return;
  }
  stopLab();
  dlg.close();
  let path = location.hash.slice(1) || state.route;
  if (!/^\/(temel|tablo|tyt|tyt-ayt|sandbox)(\/[a-z0-9-]+)*$/.test(path))
    path = "/temel";
  const [, k, arg = "", sub = ""] = path.split("/");
  section = k;
  state.route = path;
  nav();
  if (k === "temel") course(arg);
  if (k === "tyt" || k === "tyt-ayt") exam(k, arg);
  if (k === "tablo") {
    main.innerHTML = table(arg);
    tableInit(arg);
  }
  if (k === "sandbox") {
    main.innerHTML = lab(arg, sub);
    labInit();
  }
  document.title =
    (k === "temel"
      ? first().title
      : k === "tablo"
        ? "Elementler"
        : k === "tyt"
          ? "TYT Kimya"
          : k === "tyt-ayt"
            ? "TYT-AYT Kimya"
            : "Sandbox") + " · Periyodik Tablo";
  save();
  if (path === "/tablo/renkler") {
    $(".families").scrollIntoView({ block: "start" });
    $(".families h2").focus({ preventScroll: true });
  } else {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}
actions.route = route;
init().then(() => {
  window.onhashchange = route;
  route();
});
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
