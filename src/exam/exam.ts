import {
  actions,
  btn,
  ic,
  icon,
  $,
  state,
  modal,
  dlg,
  main,
  save,
  fmt,
} from "../ui.ts";
import { lessons } from "../lessons.ts";
import {
  units,
  topics,
  bank,
  boundary,
  sample,
  shuffled,
  countFor,
  practice,
  type Draft,
  type Paper,
  type Stage,
  type Question,
  type RecordBook,
} from "./data.ts";
import { visual } from "./visual.ts";
import "./exam.css";

let combined = false,
  current = 0,
  step = 0,
  extra = false,
  previous = -1,
  previousOrder: number[] = [],
  answer = -1,
  order: number[] = [];
const route = () => (combined ? "tyt-ayt" : "tyt");
const max = () => (combined ? topics.length : boundary);
const book = (): RecordBook =>
  (state.exam ??= { done: [], misses: [], last: 0, scores: [] });
const complete = (id: number) => book().done.includes(id);
const path = (id: number) => "/" + route() + "/" + (id + 1);
const title = () => (combined ? "TYT-AYT Kimya" : "TYT Kimya");
const progress = (limit: number) => book().done.filter((i) => i < limit).length;
const misses = () => book().misses.filter((id) => bank[id].lesson < max());
const letters = "ABCDE";
const nextUnfinished = (from: number, to: number) => {
  const id = topics.findIndex(
    (t) => t.id >= from && t.id < to && !complete(t.id),
  );
  return id === -1 ? from : id;
};
const stageOf = (id: number) => units[topics[id].unit].stage;
export function examProgress() {
  return `<h3>YKS Kimya</h3>${btn("TYT · " + progress(boundary) + " / " + boundary + " ders", "go:/tyt", "row")}${btn("AYT · " + (progress(topics.length) - progress(boundary)) + " / " + (topics.length - boundary) + " ders", "go:/tyt-ayt/" + (nextUnfinished(boundary, topics.length) + 1), "row")}`;
}
function list(query = "") {
  const term = query.trim().toLocaleLowerCase("tr").replaceAll("ı", "i");
  return (
    units
      .map((unit, i) => {
        if (!combined && unit.stage === "AYT") return "";
        const rows = unit.ids.filter((id) =>
          [unit.title, topics[id].title, topics[id].intro, topics[id].concept]
            .join(" ")
            .toLocaleLowerCase("tr")
            .replaceAll("ı", "i")
            .includes(term),
        );
        if (!rows.length) return "";
        const active = topics[current].unit === i;
        return `<details ${active || term ? "open" : ""} class="xUnit ${active ? "here" : ""}"><summary><span>${i + 1}</span><b>${unit.title}</b><small>${unit.ids.filter(complete).length}/${unit.ids.length}</small>${icon("down")}</summary>
   ${rows.map((id) => btn(`<span>${complete(id) ? icon("check") : id + 1}</span>${topics[id].title}`, "go:" + path(id), "xTopic " + (id === current ? "isCurrent" : "") + (complete(id) ? " finished" : ""))).join("")}</details>`;
      })
      .join("") || "<p>Bu aramayla konu bulunamadı.</p>"
  );
}
actions.xList = () => {
  modal(
    "Konu listesi",
    `<input id="xSearch" type="search" placeholder="Konu ara" aria-label="Konu ara" autocomplete="off"><div id="xMatches">${list()}</div>`,
  );
  $<HTMLInputElement>("#xSearch").oninput = (e) =>
    ($("#xMatches").innerHTML = list((e.target as HTMLInputElement).value));
};
actions.xInfo = () =>
  modal(
    "YKS’ye nasıl çalışırım?",
    `<p>Önce konuyu oku, çözümlü örneği adım adım incele ve soruyu yanıtla. Ders sorusunu doğru cevaplayınca ders işaretlenir. Pekiştir ile ikinci bir soru çözebilirsin. İpucunu gerektiğinde aç. Tüm dersler baştan açık.</p>
<p>TYT ilk ${boundary} dersi kapsar. TYT-AYT yolunda aynı ilerlemeyle devam edip ${topics.length - boundary} ileri derse geçersin. Numaralar iki bölümde de aynı konuyu gösterir.</p>
<p>Denemede her dört yanlış bir doğruyu götürür. Boşlar neti değiştirmez. Yanlış ve boş sorular tekrar listene eklenir. Denemeler, ünite testleri ve ders ilerlemen bu cihazda saklanır. Kapatıp Deneme menüsünden yarım kalan testlerine dönebilirsin.</p>
<p>Ünite sırası için <a href="https://ttkb.meb.gov.tr/dosyalar/duyurular/ekler/tytaytveydtsinav.pdf" target="_blank" rel="noopener">MEB 2027 YKS konu ve kazanımları</a> belgesinin kimya bölümünü esas aldık. TYT ve AYT ayrımı çalışma önerisidir. Sorular bu uygulama için hazırlandı.</p>`,
  );
function header() {
  const total = max(),
    n = progress(total);
  return `<div class="xTop"><div><h1>${title()}</h1>${ic("help", "xInfo", "Çalışma rehberi ve kaynak")}</div><div>${btn(icon("list") + " Konular", "xList", "xIndex")}${btn(icon("target") + " Deneme", "xPractice", "neutral")}</div></div>
 <div class="xProgress"><span>${n} / ${total} ders</span><progress value="${n}" max="${total}" aria-label="YKS ders ilerlemesi"></progress>${misses().length ? btn("Tekrar (" + misses().length + ")", "xStart:review", "link") : ""}</div>
 ${combined ? `<div class="xPhases">${(["TYT", "AYT"] as Stage[]).map((s, i) => btn(s + " · " + (i ? topics.length - boundary : boundary) + " ders", "go:" + path(i ? nextUnfinished(boundary, topics.length) : nextUnfinished(0, boundary)), stageOf(current) === s ? "active" : "")).join("")}</div>` : ""}`;
}
function answers(
  q: Question,
  options: number[],
  picked: number,
  action: string,
  reveal = false,
) {
  return `<div class="xAnswers">${options.map((id, i) => btn(`<span>${letters[i]}</span>${q.options[id]}${reveal && id === 0 ? icon("check") : ""}`, action + ":" + id, "answer " + (reveal ? (id === 0 ? "good" : id === picked ? "bad" : "") : id === picked ? "on" : ""), "", reveal)).join("")}</div>`;
}
function solvedExample() {
  const t = topics[current];
  return `<div class="xExample"><h3>${t.example[0]}</h3>${t.example
    .slice(1)
    .map((s, i) => `<div><b>${i + 1}</b><p>${s}</p></div>`)
    .join("")}</div>`;
}
function actionBar() {
  const prev = step
    ? btn(icon("back") + " Geri", "xStep:" + (step - 1), "neutral")
    : current
      ? btn(icon("back") + " Önceki", "go:" + path(current - 1), "neutral")
      : "";
  let next = "";
  if (step < 2)
    next = btn(
      (step === 0 ? "Örneği incele" : "Soruyu çöz") + icon("next"),
      "xStep:" + (step + 1),
      "primary",
    );
  else if (answer > 0) next = btn("Tekrar dene", "xRetry", "primary");
  else if (answer === 0) {
    const remaining = nextUnfinished(0, max());
    next =
      current + 1 < max()
        ? btn(
            (combined && current + 1 === boundary
              ? "AYT’ye geç"
              : "Sonraki ders") + icon("next"),
            "go:" + path(current + 1),
            "primary",
          )
        : progress(max()) < max()
          ? btn("Eksik derslere dön", "go:" + path(remaining), "primary")
          : btn("Deneme çöz", "xPractice", "primary");
  }
  return `<div class="xFoot">${prev}${next}</div>`;
}
main.addEventListener(
  "toggle",
  (e) => {
    const target = e.target;
    if (
      target instanceof HTMLDetailsElement &&
      target.open &&
      target.matches(".xHint")
    ) {
      target.scrollIntoView({ block: "nearest" });
    }
  },
  true,
);
function question() {
  const q = extra ? practice[current] : topics[current];
  const hint =
    extra && answer < 0
      ? `<details class="xHint"><summary>${icon("bulb")} İpucu</summary><p>${practice[current].hint}</p></details>`
      : "";
  const select = `<div class="xPair" role="group" aria-label="Alıştırma">${["Ders sorusu", "Pekiştir"].map((label, i) => btn(label, "xChoice:" + i, +extra === i ? "on" : "")).join("")}</div>`;
  const feedback =
    answer < 0
      ? ""
      : `<p role="status" class="xWhy"><b class="${answer === 0 ? "good" : "bad"}">${answer !== 0 ? "Çözümü incele." : extra ? "Doğru, aynı kuralı yeni bir örneğe uyguladın." : "Doğru, ders tamamlandı."}</b> ${q.why}</p>`;
  const suggest =
    answer === 0
      ? `<div class="xSuggest">${!extra ? btn("Yeni bir soruyla pekiştir " + icon("next"), "xChoice:1", "link") : !complete(current) ? btn("Ders sorusuna dön", "xChoice:0", "link") : ""}${units[topics[current].unit].ids.at(-1) === current ? btn("Ünite testini çöz", "xStart:" + topics[current].unit, "neutral") : ""}</div>`
      : "";
  return (
    select +
    `<h3>${q.question}</h3>` +
    hint +
    answers(q, order, answer, "xAnswer", answer >= 0) +
    feedback +
    suggest
  );
}
function lesson() {
  const t = topics[current];
  const related =
    current === 10
      ? btn(
          icon("table") + " Tablodaki 10 rengi keşfet",
          "go:/tablo/renkler",
          "link",
        )
      : t.related
        ? btn(
            icon("lab") + " Uygula · " + lessons[t.related - 1].title,
            "go:/temel/" + t.related,
            "link",
          )
        : "";
  return `<small>${stageOf(current)} · ${units[t.unit].title}</small>
 <h2 tabindex="-1">${t.title}</h2>
 <div class="tabs">${["Konu", "Çözümlü örnek", "Soru"].map((s, i) => btn(s, "xStep:" + i, step === i ? "active" : "")).join("")}</div>
 <div class="xReading">${step === 0 ? `<p>${t.intro}</p>${visual(t.id + 1)}<p>${t.concept}</p>${related}` : step === 1 ? solvedExample() : question()}</div>
 ${actionBar()}`;
}
function render() {
  main.innerHTML = `<section class="exam"><div class="xHeader">${header()}</div><div class="xLayout"><div class="xRail"><div class="bar"><b>Konu listesi</b>${btn("Konu ara", "xList", "link")}</div>${list()}</div><article id="xLesson">${lesson()}</article></div></section>`;
  const rail = $(".xRail"),
    selected = $(".xRail .isCurrent");
  if (rail.clientHeight)
    rail.scrollTop = Math.max(
      0,
      selected.getBoundingClientRect().top -
        rail.getBoundingClientRect().top -
        155,
    );
}
export function exam(section: string, arg: string) {
  combined = section === "tyt-ayt";
  const b = book();
  const resumed = b.last < max() ? b.last : nextUnfinished(0, max());
  current =
    Number.isInteger(+arg) && +arg >= 1 && +arg <= max() ? +arg - 1 : resumed;
  if (!arg && complete(current) && progress(max()) < max()) {
    current = topics.findIndex(
      (t) => t.id > current && t.id < max() && !complete(t.id),
    );
    if (current === -1) current = nextUnfinished(0, max());
  }
  b.last = current;
  step = 0;
  extra = false;
  previous = -1;
  previousOrder = shuffled([0, 1, 2, 3, 4]);
  answer = -1;
  order = shuffled([0, 1, 2, 3, 4]);
  render();
}
function update() {
  $("#xLesson").innerHTML = lesson();
  $("#xLesson h2").focus({ preventScroll: true });
  $("#xLesson").scrollIntoView({ block: "start" });
}
actions.xStep = (a) => {
  step = +a;
  update();
};
actions.xChoice = (v) => {
  if (+extra === +v) return;
  extra = !extra;
  [previous, answer] = [answer, previous];
  [previousOrder, order] = [order, previousOrder];
  update();
};
actions.xRetry = () => {
  answer = -1;
  order = shuffled(order);
  update();
};
function track(id: number, ok: boolean) {
  const b = book();
  b.misses = b.misses.filter((i) => i !== id);
  if (!ok) b.misses.push(id);
}
actions.xAnswer = (a) => {
  if (answer !== -1) return;
  answer = +a;
  if (!extra && !answer && !complete(current)) book().done.push(current);
  track(extra ? practice[current].id : current, !answer);
  save();
  render();
  $(".xWhy").scrollIntoView({ block: "nearest" });
};
const summaryLine = (s: RecordBook["scores"][number]) =>
  `${s.stage} · ${s.right} doğru · ${s.wrong} yanlış · ${s.blank} boş · ${fmt(s.right - s.wrong / 4)} net`;
const draftFor = (paper: Paper) =>
  book().drafts?.find((d) => d.paper === paper);
function testLink(paper: Paper, label: string, cls = "row") {
  const draft = draftFor(paper);
  const score = typeof paper === "number" ? book().unitScores?.[paper] : null;
  const detail = draft
    ? `Devam et · ${draft.cursor + 1}/${draft.items.length}`
    : score != null
      ? `Son sonuç · ${score}/${countFor(paper)} doğru`
      : `${countFor(paper)} soru`;
  return btn(
    `<span>${label} · ${detail}</span>${icon("next")}`,
    "xStart:" + paper,
    cls,
  );
}
actions.xPractice = () => {
  const old = book()
    .scores.filter((s) => combined || s.stage === "TYT")
    .slice(0, 5);
  const unit = topics[current].unit;
  const others = units
    .map((u, i) => i)
    .filter((i) => i !== unit && (combined || units[i].stage === "TYT"));
  const unfinished = others.filter((i) => draftFor(i));
  const rest = others.filter((i) => !draftFor(i));
  modal(
    "Deneme ve ünite testleri",
    `<p>Çözümler tur sonunda açılır. Her dört yanlış bir doğruyu götürür. Yarım bıraktığın testlere buradan devam edebilirsin.</p>
 ${testLink("TYT", "TYT Kimya", "primary")}${combined ? testLink("AYT", "AYT Kimya", "primary") : ""}
 ${misses().length ? btn("Yanlış ve boşları çöz (" + misses().length + ")", "xStart:review", "neutral") : ""}
 <h3>Ünite testi</h3><small>Her dersten bir pekiştirme sorusu. İpuçları yalnızca derste görünür.</small>
 ${testLink(unit, units[unit].title)}
 ${unfinished.map((i) => testLink(i, units[i].title)).join("")}
 ${rest.length ? `<details><summary>Diğer üniteler</summary>${rest.map((i) => testLink(i, units[i].title)).join("")}</details>` : ""}
 ${old.length ? "<h3>Son denemeler</h3>" + old.map((s) => "<small>" + summaryLine(s) + "</small>").join("") : ""}`,
  );
};
let test: Draft["items"] = [],
  cursor = 0,
  stage: Paper | "review" = "review";
actions.xStart = (s) => {
  stage = s === "review" || s === "TYT" || s === "AYT" ? s : +s;
  const draft = stage === "review" ? null : draftFor(stage);
  if (draft) {
    test = draft.items;
    cursor = draft.cursor;
  } else {
    const qs =
      stage === "review"
        ? misses().map((i) => bank[i])
        : typeof stage === "number"
          ? shuffled(units[stage].ids.map((id) => practice[id]))
          : sample(stage, !book().scores.some((item) => item.stage === stage));
    if (!qs.length) return;
    test = qs.map((q) => ({
      id: q.id,
      order: shuffled([0, 1, 2, 3, 4]),
      pick: -1,
    }));
    cursor = 0;
    if (stage !== "review") {
      (book().drafts ??= []).push({ paper: stage, items: test, cursor });
      save();
    }
  }
  showQuiz();
};
function quizStatus() {
  const blank = test.filter((t) => t.pick === -1).length;
  return `${blank} boş · ${stage === "review" ? "Tekrarı kapatırsan önceki listen korunur." : "Kapatıp Deneme’den devam edebilirsin."}`;
}
function showQuiz() {
  const { id, order, pick } = test[cursor],
    q = bank[id];
  modal(
    stage === "review"
      ? "Tekrar"
      : typeof stage === "number"
        ? units[stage].title
        : stage + " Kimya",
    `<div class="bar"><b>Soru ${cursor + 1} / ${test.length}</b>${btn("Boş bırak", "xPick:-1", "link")}</div><h3>${q.question}</h3>${answers(q, order, pick, "xPick")}
 <div class="bar">${btn("Geri", "xMove:-1", "neutral", "", !cursor)}${cursor === test.length - 1 ? btn("Sonuçları gör", "xFinish", "primary") : btn("Sonraki " + icon("next"), "xMove:1", "primary")}</div>
 <small id="xStatus">${quizStatus()}</small>
 <div role="group" class="xJump" aria-label="Sorular">${test.map((t, i) => btn(String(i + 1) + (t.pick === -1 ? "" : icon("check")), "xJump:" + i, i === cursor ? "active" : "", "Soru " + (i + 1) + (t.pick === -1 ? ", boş" : ", işaretli"))).join("")}</div>`,
  );
  markChoice();
}
function markChoice() {
  const pick = test[cursor].pick;
  dlg.querySelectorAll<HTMLElement>(".xAnswers button").forEach((b) => {
    const selected = b.dataset.do === "xPick:" + pick;
    b.classList.toggle("on", selected);
    b.setAttribute("aria-pressed", String(selected));
  });
}
actions.xJump = (v) => {
  cursor = +v;
  if (stage !== "review") {
    draftFor(stage)!.cursor = cursor;
    save();
  }
  showQuiz();
};
actions.xMove = (v, t) => actions.xJump(String(cursor + +v), t);
actions.xPick = (v) => {
  test[cursor].pick = +v;
  if (stage !== "review") save();
  markChoice();
  $("#xStatus").textContent = quizStatus();
  const button = $(".xJump .active");
  button.innerHTML = String(cursor + 1) + (+v === -1 ? "" : icon("check"));
  button.setAttribute(
    "aria-label",
    "Soru " + (cursor + 1) + (+v === -1 ? ", boş" : ", işaretli"),
  );
};
actions.xFinish = () => {
  const right = test.filter((t) => t.pick === 0).length,
    blank = test.filter((t) => t.pick === -1).length,
    wrong = test.length - right - blank;
  for (const item of test) track(item.id, item.pick === 0);
  const b = book();
  if (stage !== "review") {
    b.drafts = b.drafts?.filter((d) => d.paper !== stage);
    if (typeof stage === "number") (b.unitScores ??= [])[stage] = right;
    else b.scores = [{ stage, right, blank, wrong }, ...b.scores].slice(0, 30);
  }
  save();
  modal(
    "Sonuçlar",
    `<h3>${fmt(right - wrong / 4)} net · ${test.length} soru</h3><p>${right} doğru · ${wrong} yanlış · ${blank} boş</p>
 ${test
   .map(({ id, pick }, i) => {
     const q = bank[id];
     return `<details><summary class="${pick === 0 ? "good" : "bad"}">${i + 1}. ${pick === -1 ? "Boş" : pick === 0 ? "Doğru" : "Yanlış"} · ${topics[q.lesson].title}</summary><p>${q.question}</p>${pick > 0 ? `<p>Seçimin · ${q.options[pick]}</p>` : ""}<p><b>Doğru cevap · ${q.options[0]}</b></p><p>${q.why}</p>${btn("Konuyu incele", "go:" + path(q.lesson), "link")}</details>`;
   })
   .join("")}
 ${misses().length ? btn("Eksiklerimi çalış", "xStart:review", "primary") : ""}${btn("Kapat", "close", "neutral")}`,
  );
  $(".xHeader").innerHTML = header();
};
