import { validBook, type RecordBook } from "./exam/data.ts";
import { validRoom, type Room } from "./room.ts";
import type { Progress } from "./core.ts";
import { bySymbol, models } from "./core.ts";
export const paths: Record<string, string> = {
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  table: "M3 3H7V11H17V7H21V21H3ZM3 16H21M3 11H21M7 11V21M12 11V21M17 11V21",
  lab: "M9 3H15M10 3V10L3.7 19Q3 21 5 21H19Q21 21 20.3 19L14 10V3M7 14H17",
  help: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 13 12Q12 12.5 12 14M12 17V17.2",
  info: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 16V11H10M12 7V7.2",
  next: "M4 12H20M13 5L20 12L13 19",
  back: "M20 12H4M11 5L4 12L11 19",
  list: "M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4",
  down: "M6 9L12 15L18 9",
  close: "M6 6L18 18M18 6L6 18",
  expand: "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15",
  reset: "M3 10A9 9 0 1 1 5 18M3 4V10H9",
  bulb: "M9 21H15M9 17C9 14 5 14 5 9A7 7 0 1 1 19 9C19 14 15 14 15 17Z",
  check: "M4 12L9 17L20 6",
  chart: "M5 20V13M12 20V5M19 20V9",
  target:
    "M21 12A9 9 0 1 1 12 3M17 12A5 5 0 1 1 12 7M12 12L21 3M16 8V4L20 1V4H23L20 8Z",
  drop: "M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2ZM9 15Q9 17 11 18",
  plus: "M5 12H19M12 5V19",
  minus: "M5 12H19",
};
export function icon(name: string) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}
export const $ = <T extends HTMLElement = HTMLElement>(q: string) =>
  document.querySelector<T>(q)!;
export const main = $("main"),
  dlg = $<HTMLDialogElement>("dialog");
export const esc = (v: string) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function btn(
  text: string,
  act: string,
  cls = "",
  label = "",
  disabled = false,
) {
  return `<button type="button" data-do="${esc(act)}" class="${cls}" ${label ? 'aria-label="' + esc(label) + '" title="' + esc(label) + '"' : ""} ${disabled ? "disabled" : ""}>${text}</button>`;
}
export const ic = (i: string, act: string, label: string) =>
  btn(icon(i), act, "square", label);
export const select = (
  id: string,
  label: string,
  items: string[],
  index: number,
) =>
  `<select id="${id}" aria-label="${label}">${items.map((x, i) => `<option value="${i}" ${i === index ? "selected" : ""}>${x}</option>`).join("")}</select>`;
export const fmt = (n: number, d = 2) =>
  n.toLocaleString("tr-TR", { maximumFractionDigits: d });
let timer = 0;
export function say(s: string) {
  const t = $("#notice");
  t.textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => (t.textContent = ""), 3600);
}
export function modal(title: string, content: string) {
  dlg.innerHTML = `<div class="modalTop"><h2 id="dialogTitle">${title}</h2>${ic("close", "close", "Kapat")}</div><div class="inside">${content}</div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
export type Board = {
  nodes: { s: string; x: number; y: number }[];
  links: [number, number, number][];
};
type Save = {
  version: 1;
  room?: Room;
  exam?: RecordBook;
  families?: number[];
  updated?: number;
  lesson: number;
  done: number[];
  route: string;
  progress: Record<string, Progress>;
  board: Board;
  bookmarks: Board[];
  miss: string[];
};
export let state: Save = {
  version: 1,
  lesson: 0,
  done: [],
  route: "/temel/atom-nedir",
  progress: {},
  board: { nodes: [], links: [] },
  bookmarks: [],
  miss: [],
};
const key = "periyodiktablo-v1";
let db: IDBDatabase | undefined;
export function validBoard(b: Board) {
  return (
    Array.isArray(b?.nodes) &&
    b.nodes.length <= 60 &&
    b.nodes.every(
      (n) =>
        typeof n.s === "string" &&
        bySymbol(n.s) &&
        [n.x, n.y].every((v) => Number.isFinite(v) && Math.abs(v) <= 1000),
    ) &&
    Array.isArray(b.links) &&
    b.links.length <= 180 &&
    b.links.every(
      (l) =>
        Array.isArray(l) &&
        l.length === 3 &&
        l.every(Number.isInteger) &&
        l[0] !== l[1] &&
        b.nodes[l[0]] &&
        b.nodes[l[1]] &&
        [1, 2, 3].includes(l[2]),
    )
  );
}
function valid(x: Save) {
  return (
    x?.version === 1 &&
    (x.families === undefined ||
      (Array.isArray(x.families) &&
        new Set(x.families).size === x.families.length &&
        x.families.every((n) => Number.isInteger(n) && n >= 0 && n < 10))) &&
    (x.exam === undefined || validBook(x.exam)) &&
    (x.room === undefined || validRoom(x.room)) &&
    (x.updated === undefined || Number.isSafeInteger(x.updated)) &&
    Number.isInteger(x.lesson) &&
    x.lesson >= 0 &&
    x.lesson < 60 &&
    typeof x.route === "string" &&
    /^\/(temel|tablo|tyt|tyt-ayt|sandbox)(\/[\w-]+)*$/.test(x.route) &&
    Array.isArray(x.done) &&
    x.done.every((n) => Number.isInteger(n) && n >= 0 && n < 60) &&
    validBoard(x.board) &&
    Array.isArray(x.bookmarks) &&
    x.bookmarks.every(validBoard) &&
    Array.isArray(x.miss) &&
    x.miss.every((k) => typeof k === "string" && /^\d{1,3}-[0-3]$/.test(k)) &&
    x.progress &&
    Object.entries(x.progress).every(
      ([k, p]) =>
        /^\d{1,3}-[0-3]$/.test(k) &&
        Number.isInteger(p.stage) &&
        p.stage >= 0 &&
        p.stage <= 5 &&
        Number.isFinite(p.due),
    )
  );
}
export async function init() {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "null");
    if (valid(x)) state = x;
  } catch {}
  try {
    await new Promise<void>((resolve, reject) => {
      const o = indexedDB.open(key, 1);
      o.onupgradeneeded = () => o.result.createObjectStore("data");
      o.onerror = reject;
      o.onsuccess = () => {
        db = o.result;
        const r = db.transaction("data").objectStore("data").get("save");
        r.onsuccess = () => {
          if (
            valid(r.result) &&
            (r.result.updated ?? 0) >= (state.updated ?? 0)
          )
            state = r.result;
          resolve();
        };
        r.onerror = reject;
      };
    });
  } catch {
    say("Bu tarayıcıda kalıcı depolama sınırlı. İlerlemeni yedekleyebilirsin.");
  }
}
export function save() {
  state.updated = Math.max(Date.now(), (state.updated || 0) + 1);
  try {
    db?.transaction("data", "readwrite").objectStore("data").put(state, "save");
  } catch {}
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    if (!db) say("Kayıt yapılamadı. Yardım menüsünden yedek alabilirsin.");
  }
}
export function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.download = "kimya-yedek.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export async function restore(file: File) {
  try {
    if (file.size > 1e6) throw Error();
    const x = JSON.parse(await file.text());
    if (!valid(x)) throw Error();
    if (
      confirm(
        "Bu cihazdaki ilerlemenin ve modellerin yerine yedek yüklensin mi?",
      )
    ) {
      state = x;
      save();
      db?.close();
      location.hash = state.route;
      location.reload();
    }
  } catch {
    alert("Bu yedek okunamadı. Uygulamadan aldığın JSON dosyasını seç.");
  }
}
export const actions: Record<
  string,
  (arg: string, target: HTMLElement) => void
> = {};
export function go(path: string) {
  dlg.close();
  if (location.hash === "#" + path) actions.route("", $("main"));
  else location.hash = path;
}
document.addEventListener("click", (e) => {
  const t = (e.target as Element).closest<HTMLElement>("[data-do]");
  if (!t) return;
  const [a, ...r] = t.dataset.do!.split(":");
  actions[a]?.(r.join(":"), t);
});
actions.close = () => dlg.close();
actions.go = go;
export const options3d = models.map((m) => m.name);
export function resetFocus(fn: () => void) {
  const a = (document.activeElement as HTMLElement)?.dataset.do;
  fn();
  if (a)
    document
      .querySelector<HTMLElement>(`[data-do="${CSS.escape(a)}"]`)
      ?.focus({ preventScroll: true });
}
