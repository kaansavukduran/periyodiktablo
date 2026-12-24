export type Point = [number, number, number];
export type Link = [number, number, number];
export type Model = {
  name: string;
  f: string;
  atoms: string[];
  coords: Point[];
  links: Link[];
  angle: number;
};
export const models: Model[] = [];
function add(f: string, name: string, s: string, angle = 0, bonds = "1111") {
  let atoms = s.split(" "),
    n = atoms.length - 1,
    r = (angle * Math.PI) / 360;
  let coords: Point[] = [[0, 0, 0]];
  if (n === 1) coords.push([1, 0, 0]);
  if (n === 2)
    coords.push(
      [-Math.sin(r), -Math.cos(r), 0],
      [Math.sin(r), -Math.cos(r), 0],
    );
  if (n === 3) {
    const k = (Math.sin(r) * 2) / Math.sqrt(3);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3;
      coords.push([
        k * Math.sin(a),
        k * Math.cos(a),
        -Math.sqrt(Math.max(0, 1 - k * k)),
      ]);
    }
  }
  if (n === 4) coords.push([1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]);
  models.push({
    f,
    name,
    atoms,
    coords,
    angle,
    links: atoms.slice(1).map((_, i) => [0, i + 1, +bonds[i]]),
  });
}
add("H2O", "Su", "O H H", 104.5);
models.push({
  f: "H2O2",
  name: "Hidrojen peroksit",
  atoms: ["O", "O", "H", "H"],
  angle: 94.8,
  links: [
    [0, 1, 1],
    [0, 2, 1],
    [1, 3, 1],
  ],
  coords: [
    [0, 0, 0],
    [1.45, 0, 0],
    [-0.08, 0.97, 0],
    [1.53, -0.35, 0.9],
  ],
});
add("H2", "Hidrojen", "H H");
add("O2", "Oksijen", "O O", 0, "2");
add("N2", "Azot", "N N", 0, "3");
add("CO2", "Karbondioksit", "C O O", 180, "22");
add("NH3", "Amonyak", "N H H H", 107);
add("CH4", "Metan", "C H H H H", 109.5);
add("HCl", "Hidrojen klorür", "H Cl");
add("HF", "Hidrojen florür", "H F");
add("HI", "Hidrojen iyodür", "H I");
add("HBr", "Hidrojen bromür", "H Br");
add("H2S", "Hidrojen sülfür", "S H H", 92);
add("F2", "Flor", "F F");
add("Cl2", "Klor", "Cl Cl");
add("Br2", "Brom", "Br Br");
add("I2", "İyot", "I I");
add("CO", "Karbonmonoksit", "C O", 0, "3");
add("CS2", "Karbon disülfür", "C S S", 180, "22");
add("BF3", "Bor triflorür", "B F F F", 120);
add("BCl3", "Bor triklorür", "B Cl Cl Cl", 120);
add("CF4", "Karbon tetraflorür", "C F F F F", 109.5);
add("CCl4", "Karbon tetraklorür", "C Cl Cl Cl Cl", 109.5);
add("SiH4", "Silan", "Si H H H H", 109.5);
add("SiF4", "Silisyum tetraflorür", "Si F F F F", 109.5);
add("SiCl4", "Silisyum tetraklorür", "Si Cl Cl Cl Cl", 109.5);
add("PH3", "Fosfin", "P H H H", 93.5);
add("NF3", "Azot triflorür", "N F F F", 102.5);
add("PF3", "Fosfor triflorür", "P F F F", 97.8);
add("PCl3", "Fosfor triklorür", "P Cl Cl Cl", 100);
add("OF2", "Oksijen diflorür", "O F F", 103);
add("HCN", "Hidrojen siyanür", "C H N", 180, "13");
add("CH2O", "Formaldehit", "C O H H", 120, "211");
export const modelFor = (f: string) => models.find((m) => m.f === f);
export const color = (s: string) =>
  (
    ({
      O: "#ed5746",
      H: "#e6ecfa",
      N: "#6596fa",
      C: "#505865",
      F: "#70d59e",
      P: "#ff903c",
      S: "#ffca52",
      Cl: "#80cc56",
      Br: "#bc6950",
      I: "#af86de",
    }) as Record<string, string>
  )[s] || "#75c5ce";
export function layout(m: Model) {
  const a = (m.angle * Math.PI) / 360;
  if (m.atoms.length === 2)
    return [
      [-45, 0],
      [45, 0],
    ];
  if (m.f === "H2O2")
    return [
      [-36, 0],
      [36, 0],
      [-92, -53],
      [92, 53],
    ];
  if (m.atoms.length === 3)
    return [
      [0, -42 * Math.cos(a)],
      [-82 * Math.sin(a), 42 * Math.cos(a)],
      [82 * Math.sin(a), 42 * Math.cos(a)],
    ];
  const n = m.atoms.length - 1;
  return [
    [0, 0],
    ...Array.from({ length: n }, (_, i) => [
      Math.sin((i * 2 * Math.PI) / n) * 80,
      -Math.cos((i * 2 * Math.PI) / n) * 80,
    ]),
  ];
}
