import { families, comparisons } from "./families.ts";
import { cats, elements } from "./core.ts";
import { actions, btn, icon, modal, state, save, dlg, $ } from "./ui.ts";
import { shuffled } from "./exam/data.ts";
import "./familyQuiz.css";

function atom(z: number) {
  const e = elements[z - 1];
  const shells = e.shell
    .map((count, i) => {
      const outer = i === e.shell.length - 1;
      const r =
        e.shell.length === 1 ? 52 : 24 + (36 * i) / (e.shell.length - 1);
      const dots = Array.from({ length: count }, (_, j) => {
        const a = (j * 2 * Math.PI) / count - Math.PI / 2;
        return `<circle cx="${(r * Math.cos(a)).toFixed(2)}" cy="${(r * Math.sin(a)).toFixed(2)}" r="${outer ? 4.5 : 2}" fill="${outer ? "#bd441b" : "#3765ad"}"/>`;
      }).join("");
      return `<circle r="${r}" fill="none" stroke="${outer ? "#b55f32" : "#b3b0ac"}"/>${dots}`;
    })
    .join("");
  return `<div><b>${e.name}</b><small>${cats[e.cat]}</small><svg viewBox="-69 -69 138 138" aria-hidden="true">${shells}<text font-size="17" font-weight="700" fill="#222632" y="6" text-anchor="middle">${e.s}</text></svg><div aria-label="Katmanlardaki elektron sayıları">${e.shell.map((n, i) => `<span class="${i === e.shell.length - 1 ? "outer" : ""}">${n}</span>`).join(" ")}</div></div>`;
}
const count = () => state.families?.length || 0;
export function challengeLink() {
  return btn(
    icon("target") +
      `<span>İki elementi karşılaştır <small id="pairCount">${count()} / ${families.length}</small></span>`,
    "pair",
    "link pairLink",
  );
}
let active = 0,
  order: number[] = [];
actions.pair = (a) => {
  const remaining = families.findIndex((_, i) => !state.families?.includes(i));
  active = a === "" ? Math.max(0, remaining) : +a;
  const f = families[active],
    task = comparisons[active];
  order = shuffled([0, 1, 2]);
  modal(
    "İki elementi karşılaştır",
    `<div class="bar"><small>${active + 1}. ${cats[active]}</small><small id="pairProgress">${count()} / 10 çözüldü</small></div>
 <div class="paper atomPair">${atom(f.example)}${atom(task.other)}<small>İçten dışa elektron sayıları<br><b>Turuncu noktalar</b> dış katmandaki elektronlardır.</small></div>
 <h3>${task.question}</h3>
 <div class="xAnswers pairChoices">${order.map((id, i) => btn(`<span>${"ABC"[i]}</span>${task.choices[id]}`, "familyAnswer:" + id, "answer")).join("")}</div>
 <div id="pairResult" role="status"></div>`,
  );
};
actions.familyAnswer = (a) => {
  const ok = +a === 0,
    task = comparisons[active];
  if (ok && !state.families?.includes(active)) {
    (state.families ??= []).push(active);
    save();
    $("#pairProgress").textContent = `${count()} / 10 çözüldü`;
    const badge = $("#pairCount");
    if (badge) badge.textContent = `${count()} / 10`;
  }
  dlg
    .querySelectorAll<HTMLButtonElement>(".pairChoices button")
    .forEach((b, i) => {
      b.disabled = true;
      if (order[i] === 0) {
        b.classList.add("good");
        b.innerHTML += icon("check");
      } else if (order[i] === +a) b.classList.add("bad");
    });
  const next = Array.from(
    { length: families.length },
    (_, i) => (active + 1 + i) % families.length,
  ).find((i) => !state.families?.includes(i));
  const finish = next === undefined;
  $("#pairResult").innerHTML =
    `<p><b class="${ok ? "good" : "bad"}">${ok ? "Doğru!" : `Doğru cevap · ${task.choices[0]}.`}</b> ${task.why}</p>
 ${finish && ok ? "<p>On sınıfın tamamını çalıştın.</p>" : ""}
 <div class="stackRow">${!ok ? btn("Tekrar dene", "pair:" + active, "primary") : ""}${finish ? btn("Rehbere dön", "close", "neutral") : next === active ? "" : btn("Sonraki çift" + icon("next"), "pair:" + next, ok ? "primary" : "neutral")}</div>`;
  $("#pairResult").scrollIntoView({ block: "nearest" });
};
