import { nucleus, relations, relatives } from "./isotopes.ts";
import { btn, actions, modal, $, select } from "./ui.ts";
export function nuclearPanel(p: number, n: number, e: number) {
  const iso = nucleus(p, n);
  return `<div class="nuclide"><div><b>${iso.symbol} · ${iso.label}</b><small>${iso.note}</small></div>${btn("Karşılaştır", "compare:" + [p, n, e].join(","), "neutral", "İzotop, izoton, izobar ve izomer karşılaştır")} </div>`;
}
const meanings = [
  "Proton sayıları aynı, nötron sayıları farklı. Aynı elementin farklı kütleli türleridir.",
  "Nötron sayıları aynı, proton sayıları farklı. Bunlar farklı elementlerdir.",
  "Kütle numaraları aynı, proton sayıları farklı. Proton ve nötron toplamı değişmez.",
];
actions.compare = (arg) => {
  const [p, n, e] = arg.split(",").map(Number);
  const row = (x: number, y: number) =>
    `<div><b>${nucleus(x, y).symbol}</b><span>${x}</span><span>${y}</span><span>${x + y}</span></div>`;
  const sets = relations.map((k) => relatives(p, n, k));
  modal(
    "Atomları karşılaştır",
    `<div class="flow compare"><p>${nucleus(p, n).label} · ${p} proton + ${n} nötron = ${p + n}. Elektron sayısı (${e}) yükü etkiler, çekirdeğin kimliğini değiştirmez.</p>
${sets
  .map(
    (set, i) =>
      `<section><h3>${relations[i]}</h3><p>${meanings[i]}</p>${
        set.length
          ? select(
              "kind" + i,
              relations[i] + " örneği",
              set.map((x) => nucleus(x.p, x.n).label),
              0,
            ) +
            '<div class="pairResult" id="pair' +
            i +
            '"></div>'
          : "<small>Bu veri setinde karşılaştırılacak başka bir çekirdek yok.</small>"
      }</section>`,
  )
  .join("")}
<section><h3>İzomer</h3><p>Kimyada izomerler aynı formüle, farklı yapılara sahiptir. Örneğin C₂H₆O iki farklı şekilde bağlanabilir.</p><div class="isomerPair"><b>CH₃–CH₂–OH<small>Etanol</small></b><b>CH₃–O–CH₃<small>Dimetil eter</small></b></div>${btn("İki yapıyı ortamda gör", "isomerRoom", "link")}<p>Çekirdek fiziğinde ise nükleer izomer, aynı proton ve nötron sayısıyla daha yüksek bir enerji düzeyinde bir süre kalan çekirdektir. Örneğin ⁹⁹ᵐTc ve ⁹⁹Tc. Sadece parçacıkları sayarak bu ayrımı yapamazsın.</p></section>
<small>IAEA LiveChart · Temel durum kayıtları. Çekirdek kararlılığı elektron dizilimini veya kimyasal kararlılığı belirtmez.</small></div>`,
  );
  sets.forEach((set, i) => {
    if (!set.length) return;
    const input = $<HTMLSelectElement>("#kind" + i);
    const render = () => {
      const { p: x, n: y } = set[+input.value];
      $("#pair" + i).innerHTML =
        `<div class="isoTable same${i}"><div><b>Tür</b><span>Proton</span><span>Nötron</span><span>Toplam</span></div>${row(p, n)}${row(x, y)}</div><small>${nucleus(x, y).note} · Ortak ${["proton", "nötron", "kütle numarası"][i]} ${[p, n, p + n][i]}</small>`;
    };
    input.onchange = render;
    render();
  });
};
