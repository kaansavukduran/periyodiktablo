import { practiceText } from "./practice.ts";
import { tyt } from "./tyt.ts";
import { ayt } from "./ayt.ts";

export type Stage = "TYT" | "AYT";
export type Question = {
  id: number;
  question: string;
  options: string[];
  why: string;
  lesson: number;
};
export type Topic = Question & {
  title: string;
  unit: number;
  intro: string;
  concept: string;
  example: string[];
  related: number;
};
export const topics: Topic[] = [];
export const units: { title: string; stage: Stage; ids: number[] }[] = [];
function course(stage: Stage, data: string) {
  for (const row of data.split("\n")) {
    if (row.startsWith("# ")) {
      units.push({ title: row.slice(2), stage, ids: [] });
      continue;
    }
    const [title, intro, concept, example, question, answers, why, related] =
      row.split("|");
    const id = topics.length;
    topics.push({
      id,
      title,
      unit: units.length - 1,
      intro,
      concept,
      example: example.split(/→(?! )/u),
      question,
      options: answers.split(";"),
      why,
      related: Number(related || 0),
      lesson: id,
    });
    units.at(-1)!.ids.push(id);
  }
}
course("TYT", tyt);
export const boundary = topics.length;
course("AYT", ayt);

// First practice forms use unseen questions. Subsequent forms also revisit the lessons.
const review = `5|Bir örnekte yalnız N₂ molekülleri var. Örneği doğru tanımlayan ifade hangisidir?|Moleküler yapılı element;İki elementli bileşik;İyonik kristal;Homojen karışım;Heterojen karışım|Alt sayı iki atom olduğunu gösterir. İkisi de N olduğundan yalnız bir element vardır.
9|X³⁺ iyonunun 10 elektronu, çekirdeğinin 14 nötronu var. Kütle numarası kaçtır?|27;21;23;24;31|+3 yük, proton sayısının elektron sayısından üç fazla olduğunu gösterir. 13 proton ile 14 nötron toplam 27 eder.
16|X molekülünün aynı büyüklükte iki polar bağı var. Molekül doğrusal ve merkez atom iki özdeş atoma bağlı. Hangi sonuç çıkar?|Bağların kutupları birbirini dengeler;Molekül kesinlikle iyondur;İki bağ da apolardır;Hidrojen bağı zorunludur;Yapı metaliktir|İki çekim eşit ve zıt yönlüdür. Net dipol sıfır olur. CO₂ buna örnektir.
22|Özdeş iki kapta aynı saf sıvı farklı dış basınçlarda kaynıyor. Birinci kapta sıcaklık daha düşük. Hangisi doğrudur?|Birinci kapta dış basınç daha düşük;İlk sıvının formülü farklı;İlk kapta kaynama yok;Dış basınçlar eşit;İkinci sıvı kesinlikle daha saf|Buhar basıncı sıcaklıkla artar. Daha düşük sıcaklıkta kaynama daha düşük dış basınca işaret eder.
30|Tam yanma denkleminde CH₄ + 2O₂ → CO₂ + 2H₂O. 0,25 mol CH₄ için kaç gram O₂ gerekir? O = 16.|16;4;8;24;32|0,25 × 2 = 0,5 mol O₂ gerekir. Molar kütle 32 g/mol olduğundan 16 g bulunur.
34|Kütlece %20’lik 250 g şeker çözeltisinden yalnızca 50 g su buharlaşıyor. Çökelme yoksa son kütlece yüzde kaçtır?|25;10;15;20;40|50 g şeker korunur. Yeni kütle 200 g olur. 50 / 200 × 100 = 25.
37|Tam nötrleşmede 0,30 mol HCl için kaç mol Mg(OH)₂ gereklidir?|0,15;0,10;0,30;0,45;0,60|Her Mg(OH)₂ iki OH⁻ sağlar. 0,30 mol proton için 0,30 / 2 = 0,15 mol baz gerekir.
42|Temel hâl dizilimi 1s² 2s² 2p⁶ 3s² 3p² olan atomda kaç orbitalde elektron vardır?|8;5;6;7;14|1s, 2s ve 3s üç orbital. 2p üç, 3p ise Hund kuralıyla iki orbital kullanır. Toplam sekiz.
45|Cr₂O₇²⁻ iyonunda Cr atomlarının yükseltgenme basamağı kaçtır?|+6;+2;+3;+4;+7|2x − 14 = −2. İki krom toplam +12 olduğuna göre bir krom +6’dır.
46|Kapalı kaptaki ideal gazın mutlak sıcaklığı üç katına, hacmi iki katına çıkıyor. Son basıncın ilkine oranı kaçtır?|3/2;1/6;2/3;3;6|Mol sayısı sabitken basınç T/V ile orantılıdır. 3 / 2 elde edilir.
51|0,4 mol glikoz 200 g suda çözülüyor. Molalite kaç mol/kg?|2;0,08;0,2;0,5;4|Çözücü kütlesi 0,2 kg. 0,4 / 0,2 = 2 mol/kg.
58|A’dan B’ye ısı değişimi −60 kJ. İki kat miktarda B’den A’ya dönüş için kaç kJ gerekir?|120;−120;−60;30;60|Yön değişince işaret artı olur. İki kat miktar için 2 × 60 = 120 kJ.
61|Sıcaklık sabitken yalnızca X derişimi üç katına çıkarıldığında başlangıç hızı dokuz katına çıkıyor. X’e göre derece kaçtır?|2;0;1;3;9|3 üzeri m = 9 eşitliğinde m = 2 olur.
64|2SO₂(g) + O₂(g) ⇌ 2SO₃(g) dengesinde sabit sıcaklıkta kap hacmi küçültülüyor. Hangi sonuç beklenir?|SO₃ molü artar;Kc artar;Kc azalır;SO₃ molü azalır;İleri tepkime durur|Ürün tarafında iki, giren tarafında üç mol gaz bulunur. Sıkıştırma az mol bulunan tarafı destekler. Kc değişmez.
65|25 °C’de pH değeri 4’ten 6’ya çıkan çözeltide H₃O⁺ derişimi nasıl değişir?|100 kat azalır;2 kat artar;2 kat azalır;100 kat artar;Değişmez|10⁻⁴ değerinden 10⁻⁶ değerine iner. Her bir pH artışı derişimi onda bire düşürür.
68|AgCl için iyon çarpımı 10⁻⁸, Kçç = 10⁻¹⁰ ise ne beklenir?|Çökelme;Doymamış çözelti;İyonların tamamının tükenmesi;Kçç’nin artması;Gaz çıkışı|10⁻⁸ daha büyüktür. İyon çarpımı Kçç değerine düşünceye kadar AgCl çöker.
72|Al³⁺ iyonlarının katotta tamamen Al’a dönüşmesinde 0,2 mol metal için kaç mol elektron gerekir?|0,6;0,1;0,2;0,3;1,2|Bir mol Al için üç mol elektron gerekir. 0,2 × 3 = 0,6.
76|CH₄, NH₃ ve H₂O molekülleri için ortak olan hangisidir?|Merkez atom etrafında dört elektron bölgesi;Aynı molekül şekli;Aynı bağ açısı;Aynı sayıda ortaklaşmamış çift;Aynı atom sayısı|Bağ ve yalnız çift sayıları sırasıyla 4+0, 3+1 ve 2+2’dir. Elektron bölgeleri aynı, molekül şekilleri farklıdır.
82|C₃H₈O formülüne sahip bir bileşikte oksijen iki farklı karbon atomuna bağlıdır. Sınıfı nedir?|Eter;Alkol;Aldehit;Keton;Karboksilik asit|Tek oksijen iki karbon arasındadır. CH₃–O–CH₂–CH₃ yapısı bu duruma uyar.
84|CH₃COOCH₃ bileşiği hangi iki maddenin esterleşmesiyle oluşabilir?|Etanoik asit ve metanol;Metanoik asit ve metanol;Etanoik asit ve etanol;Etanol ve metanol;Propanon ve su|CH₃COO kısmı etanoik asitten, tek bağlı oksijenin yanındaki CH₃ metanolden gelir.`;
export const bank: Question[] = [
  ...topics,
  ...review.split("\n").map((row, i) => {
    const [id, question, answers, why] = row.split("|");
    return {
      id: i + topics.length,
      lesson: +id - 1,
      question,
      options: answers.split(";"),
      why,
    };
  }),
];
// Append rather than interleave to keep all 2.2 question IDs stable in backups.
export const practice = practiceText.split("\n").map((row, lesson) => {
  const [question, answers, why, hint] = row.split("|");
  return {
    id: bank.length + lesson,
    lesson,
    question,
    options: answers.split(";"),
    why,
    hint,
  };
});
bank.push(...practice);

export type Paper = Stage | number;
export type Draft = {
  paper: Paper;
  cursor: number;
  items: { id: number; order: number[]; pick: number }[];
};
export type RecordBook = {
  done: number[];
  misses: number[];
  last: number;
  scores: { stage: Stage; right: number; wrong: number; blank: number }[];
  drafts?: Draft[];
  unitScores?: (number | null)[];
};
const valid = (n: number, len: number) =>
  Number.isInteger(n) && n >= 0 && n < len;
export const countFor = (stage: Paper) =>
  typeof stage === "number"
    ? units[stage].ids.length
    : stage === "TYT"
      ? 7
      : 13;
function validDraft(d: Draft) {
  if (
    !d ||
    (d.paper !== "TYT" && d.paper !== "AYT" && !valid(d.paper, units.length))
  )
    return false;
  const { items, paper, cursor } = d;
  return (
    Array.isArray(items) &&
    items.length === countFor(paper) &&
    valid(cursor, items.length) &&
    items.every(
      (t) =>
        t &&
        valid(t.id, bank.length) &&
        valid(t.pick + 1, 6) &&
        typeof t.pick === "number" &&
        Array.isArray(t.order) &&
        t.order.length === 5 &&
        new Set(t.order).size === 5 &&
        t.order.every((n) => valid(n, 5)) &&
        (typeof paper === "number"
          ? units[paper].ids.some((l) => practice[l].id === t.id)
          : units[topics[bank[t.id].lesson].unit].stage === paper),
    ) &&
    new Set(items.map((t) => t.id)).size === items.length
  );
}
export function validBook(b: RecordBook) {
  return (
    b &&
    valid(b.last, topics.length) &&
    Array.isArray(b.done) &&
    b.done.every((n) => valid(n, topics.length)) &&
    new Set(b.done).size === b.done.length &&
    Array.isArray(b.misses) &&
    b.misses.every((n) => valid(n, bank.length)) &&
    (b.drafts === undefined ||
      (Array.isArray(b.drafts) &&
        b.drafts.every(validDraft) &&
        new Set(b.drafts.map((d) => d.paper)).size === b.drafts.length)) &&
    (b.unitScores === undefined ||
      (Array.isArray(b.unitScores) &&
        b.unitScores.length <= units.length &&
        b.unitScores.every(
          (n, i) => n === null || valid(n, countFor(i) + 1),
        ))) &&
    Array.isArray(b.scores) &&
    b.scores.every(
      (s) =>
        s &&
        ["TYT", "AYT"].includes(s.stage) &&
        [s.right, s.wrong, s.blank].every((n) => valid(n, 14)) &&
        s.right + s.wrong + s.blank === countFor(s.stage),
    )
  );
}
export function shuffled<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function sample(stage: Stage, first: boolean) {
  const pool = bank.filter(
    (q) =>
      units[topics[q.lesson].unit].stage === stage &&
      (!first || (q.id >= topics.length && q.id < practice[0].id)),
  );
  return shuffled(pool).slice(0, countFor(stage));
}
