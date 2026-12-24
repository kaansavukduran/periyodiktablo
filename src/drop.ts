// Nested scales, from a water drop to the proton in a hydrogen atom.
export function drop(i: number) {
  const bead = (x: number, y: number, r: number, fill: string, label = "") =>
    `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${fill}" stroke="#42384744"/><circle r="${r}" fill="url(#shine${i})"/>${label ? `<text y="7" font-size="22" text-anchor="middle" font-weight="650" fill="${label === "H" ? "#151724" : "white"}">${label}</text>` : ""}</g>`;
  const water = `<path d="M-76 32L0 -27L76 32" fill="none" stroke="#475467" stroke-width="6"/>${bead(0, -27, 31, "#e75138", i === 2 ? "O" : "")}${bead(-76, 32, 23, "#e0ecff", i === 2 ? "H" : "")}${bead(76, 32, 23, "#e0ecff", i === 2 ? "H" : "")}`;
  const cloud = Array.from({ length: 19 }, (_, j) => {
    const a = j * 2.4,
      r = 32 * Math.sqrt(j);
    return `<g transform="translate(${Math.sin(a) * r} ${Math.cos(a) * r * 0.82}) rotate(${j * 103}) scale(.22)">${water}</g>`;
  }).join("");
  const stages = [
    `<ellipse cy="104" rx="49" ry="5" fill="#33527023"/><path d="M0 -100C-18 -54 -68 -2 -68 28A68 68 0 1 0 68 28C68 -2 18 -54 0 -100Z" fill="url(#aqua)" stroke="#438ad4"/><path d="M-45 41Q-55 15 -27 -17" stroke="white" opacity=".7" fill="none" stroke-linecap="round" stroke-width="8"/>`,
    `${cloud}<circle r="32" fill="none" stroke="#e36930" stroke-width="2" stroke-dasharray="5 3"/>`,
    `${water}<circle cx="-76" cy="32" r="32" fill="none" stroke="#e36930" stroke-width="2" stroke-dasharray="5 3"/>`,
    `<circle r="90" stroke="#658aba" stroke-width="1.5" fill="none"/>${bead(0, 0, 29, "#fa6426", "+")}${bead(64, -64, 17, "#2787f4", "−")}`,
  ];
  return `<div class="paper zoom"><svg viewBox="-160 -120 320 240" aria-hidden="true"><defs><radialGradient id="shine${i}" cx="28%" cy="20%" r="88%"><stop stop-color="white" stop-opacity=".65"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#152555" stop-opacity=".26"/></radialGradient><radialGradient id="aqua" cx="33%" cy="50%" r="62%"><stop stop-color="#c9f2ff"/><stop offset=".75" stop-color="#61bdf5"/><stop offset="1" stop-color="#3185dc"/></radialGradient></defs>${stages[i]}</svg></div>`;
}
