import { parse, pretty, bySymbol } from "./core.ts";
import { modelFor } from "./models.ts";

// Names are curated for the displayed structures. Composition alone cannot
// identify a compound or choose a naming convention.
export const stories: Record<string, [string, string]> = {
  H2O2: [
    "Hidrojen peroksit",
    "H–O–O–H yapısında uçlardaki H’ler hidrojeni gösterir. Ortadaki iki oksijen birbirine tek bağla bağlıdır. Bu –O–O– grubuna peroksit grubu denir.",
  ],
  H2O: [
    "Su",
    "H–O–H yapısında bir oksijen iki hidrojene bağlı. “Su” bu bileşiğin özel adı. Harflerden bu kelimeyi çıkaramayız. Burada O–O bağı yok.",
  ],
  CO: [
    "Karbonmonoksit",
    "C karbon, O oksijen. Oksijen ikinci sırada oksit diye adlandırılır. Mono bir demek. Mono ile oksit birleşince bir o düşer ve monoksit olur.",
  ],
  CO2: [
    "Karbondioksit",
    "C karbon, di iki, oksit oksijeni anlatır. O=C=O yapısında iki oksijen de karbona bağlı. Aralarında O–O bağı yok.",
  ],
  CH4: [
    "Metan",
    "Tek karbonlu en basit doymuş hidrokarbondur. Met- bir karbonu anlatır. -an, bu ailede yalnızca tek bağlar olduğunu belirtir. Karbonun dört bağını dört H tamamlar.",
  ],
  NH3: [
    "Amonyak",
    "Amonyak bu bileşiğin yaygın adı. N azotun simgesi. Azotun üç bağının her birine bir H bağlı olduğu için NH₃ yazılır.",
  ],
  SiH4: [
    "Silan",
    "Si silisyumun simgesi. Silan, silisyumun dört hidrojene tek bağlarla bağlandığı bileşiğin adı.",
  ],
  PH3: [
    "Fosfin",
    "P fosforun simgesi. Fosfin, bir fosforun üç hidrojene bağlandığı bileşiğin yaygın adı.",
  ],
  HCN: [
    "Hidrojen siyanür",
    "C≡N parçası siyanür adını verir. H, bu parçanın karbon ucuna bağlıdır.",
  ],
  CH2O: [
    "Formaldehit",
    "Bu modelde karbon, oksijene çift bağla ve iki hidrojene tek bağlarla bağlı. En basit aldehit olan bu molekülün yaygın adı formaldehittir.",
  ],
  H2S: [
    "Hidrojen sülfür",
    "S kükürt. Bu bileşikte adı sülfür olur. Kükürdün iki bağına birer hidrojen bağlanır.",
  ],
  NaCl: [
    "Sodyum klorür",
    "Na⁺ sodyum, Cl⁻ klorür iyonudur. +1 ve −1 birbirini dengeler. Kristalde oran 1’e 1 olduğundan NaCl yazılır.",
  ],
  "Ca(OH)2": [
    "Kalsiyum hidroksit",
    "Ca²⁺ kalsiyum, OH⁻ hidroksit iyonudur. +2 yükü dengelemek için iki OH⁻ gerekir. Parantez, 2’nin hem O hem H için geçerli olduğunu gösterir.",
  ],
  MgCl2: [
    "Magnezyum klorür",
    "Bir Mg²⁺ iyonunun +2 yükünü iki Cl⁻ dengeler. Önce magnezyumun, sonra klorürün adını okuruz.",
  ],
  MgO: [
    "Magnezyum oksit",
    "Mg²⁺ ve oksit iyonu O²⁻ eşit sayıda olunca toplam yük sıfırdır. Bu yüzden MgO yazılır.",
  ],
  NaOH: [
    "Sodyum hidroksit",
    "Na⁺ sodyum, OH⁻ hidroksit iyonudur. Yükler birbirini bire bir dengeler, OH grubu bir kez yazılır.",
  ],
  CaCO3: [
    "Kalsiyum karbonat",
    "Ca²⁺ kalsiyum iyonudur. CO₃²⁻ grubunun adı karbonattır. Yükleri birbirini dengeler.",
  ],
  Na2O2: [
    "Sodyum peroksit",
    "Kristalde iki Na⁺ iyonu bir peroksit iyonunun (O₂²⁻) yükünü dengeler. O–O çifti birlikte kaldığı için Na₂O₂ yazılır.",
  ],
  "SO4^2-": [
    "Sülfat iyonu",
    "Bir kükürt ve dört oksijenden oluşan bu gruba sülfat denir. Üstteki 2− tüm grubun yüküdür. Oksijenleri alttaki 4 sayar.",
  ],
  "Na+": [
    "Sodyum iyonu",
    "Na sodyumdur. Bir elektron verdiğinde 11 protonuna karşılık 10 elektronu kalır. Artan bir pozitif yükü üstte + ile gösteririz.",
  ],
  "Cl-": [
    "Klorür iyonu",
    "Klor bir elektron alınca bir fazladan eksi yük taşır. Bu iyona klorür denir.",
  ],
  "OH-": [
    "Hidroksit iyonu",
    "Bir O ile bir H’den oluşan bu grup bir eksi yük taşır. Grubun adı hidroksittir.",
  ],
  C2H6O: [
    "Birden fazla olası ad",
    "CH₃–CH₂–OH etanol, CH₃–O–CH₃ dimetil eterdir. Atom sayıları aynı olsa da oksijen farklı yerlere bağlanır. Kesin adı seçmek için yapıyı bilmeliyiz.",
  ],
  Co: [
    "Kobalt",
    "Küçük o, C ile birlikte tek simgenin parçasıdır. CO yazarsan O büyük olduğu için karbon ve oksijen okursun.",
  ],
};

const endings: Record<string, string> = {
  Cl: "klorür",
  F: "florür",
  Br: "bromür",
  I: "iyodür",
  S: "sülfür",
};
export const drills = [
  "H2O",
  "H2O2",
  "O2",
  "CO2",
  "CO",
  "N2",
  "CH4",
  "NH3",
  "HCl",
  "CS2",
  "BF3",
  "CCl4",
  "NaCl",
  "MgCl2",
  "Ca(OH)2",
  "Na2O2",
];
export function story(key: string) {
  if (Object.hasOwn(stories, key)) return stories[key];
  const m = modelFor(key);
  if (!m) return undefined;
  const [x, y] = m.atoms;
  const a = bySymbol(x).name.toLocaleLowerCase("tr"),
    b = bySymbol(y).name.toLocaleLowerCase("tr");
  if (x === y)
    return [
      m.name,
      `İki ${a} atomu birbirine bağlı. İkisi de aynı element olduğu için molekül de ${a} adıyla anılır. ${x} tek bir atomu, ${x}₂ bu iki atomlu molekülü gösterir.${x === "O" ? " Burada O=O çift bağı var. Peroksitteki bağ teklidir." : ""}`,
    ];
  const n = m.atoms.length - 1;
  return [
    m.name,
    `${x} ${a}, ${y} ${b} simgesi. Bu bileşikte ${b} için “${endings[y]}” deriz. ${n === 1 ? "İki elementten de birer atom var. Bu adda sayı ön eki kullanılmaz." : `${n} ${b} olduğu için önüne “${["", "", "di", "tri", "tetra"][n]}” gelir. İlk elementten bir tane olunca “mono” genellikle söylenmez.`}`,
  ];
}
export function writing(a: ReturnType<typeof parse>) {
  const entries = Object.entries(a.unit);
  const counts = entries
    .map(
      ([s, n]) =>
        n + " " + bySymbol(s).name.toLocaleLowerCase("tr") + " (" + s + ")",
    )
    .join(", ");
  if (a.times > 1)
    return `Baştaki ${a.times} tüm birimi çarpar. ${entries.map(([s, n]) => `${a.times} × ${n} = ${n * a.times} ${s}`).join(", ")}.${a.body === "H2O" ? " Her bir su molekülünün içinde hâlâ tek oksijen var." : ""}`;
  if (a.body.includes("("))
    return counts + ". Parantezin sağındaki sayı içerideki her atomu çarpar.";
  if (a.charge) return counts + ". Üstteki işaret yükü gösterir.";
  if (a.body === "H2O2")
    return "Suda olduğu gibi önce H, sonra O yazılır. Her birinden iki tane var, bu yüzden ikisinin de sağına küçük 2 gelir. H₂O₂ sayıları, H–O–O–H bağları gösterir.";
  if (a.body === "H2O")
    return "2 hidrojen → H₂, 1 oksijen → O. Bir tane varsa 1 yazmayız. İkisini yan yana yazınca H₂O olur.";
  if (entries.length === 1 && a.total === 1)
    return counts + ". Tek atom için simge yeterli.";
  return (
    counts +
    ". " +
    pretty(a.body) +
    " yazımında küçük sayı solundaki simgeye aittir. Bir tane varsa sayı yazılmaz."
  );
}
export function hint(raw: string, f: string) {
  const target = parse(f);
  if (!raw)
    return "Önce ilk elementin simgesini yaz. Sayı için normal rakam kullanabilirsin.";
  try {
    const a = parse(raw);
    if (a.body === f && !a.charge && a.times === 1 && !raw.startsWith("1"))
      return "";
    if (a.times !== 1 || raw.startsWith("1"))
      return a.times === 2 && a.body === "H2O" && f === "H2O2"
        ? "2H₂O iki ayrı su molekülü demek. Burada tek molekül var. İki oksijeni göstermek için 2’yi O’nun sağına koy."
        : "Baştaki sayı bütün yapıyı çoğaltır. Soru tek bir birim istiyor.";
    if (a.charge)
      return "Bu örneğin toplam yükü sıfır. Üstteki yük işaretini kaldır.";
    if (f === "CO" && a.body === "Co")
      return "Co tek bir kobalt atomu. Oksijeni ayrı bir element olarak göstermek için O’yu büyük yaz.";
    if (f === "H2O2" && a.body === "H2O")
      return "H₂O suyu gösterir. Hidrojenler tamam. Peroksit grubunda iki O var. İkinci oksijeni de O’nun yanında say.";
    if (f === "H2O" && a.body === "H2O2")
      return "H₂O₂’de iki oksijen birbirine bağlı. Bu modelde tek oksijen var. O’nun yanındaki 2’yi sil.";
    const extra = Object.keys(a.unit).find((s) => !target.unit[s]);
    if (extra)
      return (
        bySymbol(extra).name +
        " (" +
        extra +
        ") bu yapıda yok. Simgelerin büyük ve küçük harflerini kontrol et."
      );
    for (const [s, n] of Object.entries(target.unit))
      if (a.unit[s] !== n)
        return `${s} için ${a.unit[s] || 0} atom yazdın. ${n} gerekiyor. ${n === 1 ? "Bir atom için sayı yazma." : "Küçük sayıyı simgenin sağına yaz."}`;
    return f === "Ca(OH)2"
      ? "Sayılar doğru. OH grubunu paranteze al ve 2’yi parantezin dışına yaz."
      : "Atom sayıları doğru. Bu alıştırmada yaygın formül yazımını kullan. " +
          Object.keys(target.unit).join(", ") +
          " sırasıyla yaz ve aynı simgeleri bir araya topla. 1’leri atla.";
  } catch {
    return raw.includes("0")
      ? "Oksijenin simgesi büyük O harfidir. Sıfır rakamıyla karışabilir."
      : /^[a-z]/.test(raw)
        ? "Her simge büyük harfle başlar. Örneğin hidrojen için H yaz."
        : "Simgeleri büyük harfle başlat. Sayıyı simgenin sağına yaz. Açtığın parantezi kapat.";
  }
}
