import {
  bounds,
  clamp,
  confine,
  parts,
  radius,
  symbol,
  type Room,
} from "./room.ts";
import { color, type Point } from "./models.ts";
import { elements } from "./core.ts";
type Handlers = {
  room: () => Room;
  selected: () => number;
  showElectrons: () => boolean;
  grab: () => void;
  select: (i: number, x: number, y: number, z: number) => void;
  save: () => void;
};
export function vessel(canvas: HTMLCanvasElement, h: Handlers) {
  const ctx = canvas.getContext("2d")!;
  let width = 0,
    height = 0,
    yaw = -0.42,
    pitch = 0.29,
    scale = 1,
    zoom = 1;
  let hits: { i: number; x: number; y: number; r: number }[] = [];
  let pointer = -1,
    drag = -1,
    lastX = 0,
    lastY = 0,
    moved = false,
    ids: number[] = [];
  function camera() {
    const room = h.room(),
      a = room.depth ? yaw : 0,
      b = room.depth ? pitch : 0;
    const ca = Math.cos(a),
      sa = Math.sin(a),
      cb = Math.cos(b),
      sb = Math.sin(b);
    const rotate = (x: number, y: number, z: number): Point => [
      ca * x + sa * z,
      cb * y + sb * (sa * x - ca * z),
      sb * y + cb * (ca * z - sa * x),
    ];
    const inverse = (x: number, y: number, z: number): Point => [
      ca * x + sa * (sb * y - cb * z),
      cb * y + sb * z,
      sa * x + ca * (cb * z - sb * y),
    ];
    const project = (x: number, y: number, z: number): Point => {
      const [u, v, w] = rotate(x, y, room.depth ? z : 0);
      return [width / 2 + scale * u, height / 2 + scale * v, w];
    };
    return { rotate, inverse, project };
  }
  function disk(
    x: number,
    y: number,
    r: number,
    fill: string | CanvasGradient,
    line = "",
    thickness = 1,
  ) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.lineWidth = thickness;
      ctx.strokeStyle = line;
      ctx.stroke();
    }
  }
  function line(
    x: number,
    y: number,
    u: number,
    v: number,
    stroke: string,
    weight: number,
  ) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function draw() {
    if (!width || !height) return;
    const room = h.room(),
      { depth, atoms } = room,
      { project, rotate } = camera();
    const [w, b, d] = bounds(room);
    const corners = Array.from({ length: depth ? 8 : 4 }, (_, i): Point => [
      i & 1 ? w : -w,
      i & 2 ? b : -b,
      depth ? (i & 4 ? d : -d) : 0,
    ]);
    const view = corners.map((c) => rotate(...c));
    scale =
      zoom *
      Math.min(
        (width - 20) / Math.max(...view.map(([x]) => 2 * Math.abs(x))),
        (height - 20) / Math.max(...view.map(([, y]) => 2 * Math.abs(y))),
      );
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const edge = room.temp > 299 ? "#bc5d2f" : "#848079";
    const box = corners.map((c) => project(...c));
    box.forEach(([x, y, z], i) => {
      for (const k of [1, 2, 4]) {
        const p = box[i + k];
        if (!p || i & k) continue;
        ctx.setLineDash(depth && z + p[2] < 0 ? [4, 4] : []);
        line(x, y, p[0], p[1], edge, depth ? 1.35 : 1);
      }
    });
    ctx.setLineDash([]);
    if (!atoms.length) {
      ctx.fillStyle = "#514b42";
      ctx.font = "500 15px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Bir atom veya molekül ekle.", width / 2, height / 2);
      hits = [];
      return;
    }
    const dots = atoms.map((obj, i) => {
      const [x, y, z] = project(obj.x, obj.y, obj.z);
      return {
        x,
        y,
        z,
        i,
        r: radius(obj) * scale * (depth ? 1 + 0.028 * z : 1),
      };
    });
    const layers: { z: number; paint: () => void }[] = [];
    for (const [a, j, k] of room.links) {
      const p = dots[a],
        q = dots[j],
        dx = p.x - q.x,
        dy = p.y - q.y,
        dist = Math.hypot(dx, dy) || 1;
      layers.push({
        z: Math.min(p.z, q.z) - 0.01,
        paint: () => {
          for (let m = 0; m < k; m++) {
            const shift = (m - (k - 1) / 2) * scale * 0.15,
              ox = (dy / dist) * shift,
              oy = (-dx / dist) * shift;
            line(
              p.x + ox,
              p.y + oy,
              q.x + ox,
              q.y + oy,
              "#495462",
              Math.max(2, 0.084 * scale),
            );
            if (h.showElectrons() && scale >= 17)
              for (const f of [0.44, 0.56])
                disk(
                  q.x + dx * f + ox,
                  q.y + dy * f + oy,
                  Math.max(2, scale * 0.041),
                  "#1768c4",
                  "#fff",
                  0.9,
                );
          }
        },
      });
    }
    for (const { x, y, r, z, i } of dots) {
      const atom = atoms[i],
        s = symbol(atom),
        chosen = i === h.selected(),
        charge = atom.p - atom.e;
      layers.push({
        z,
        paint: () => {
          const fill = ctx.createRadialGradient(
            x - r * 0.36,
            y - r * 0.45,
            r * 0.02,
            x,
            y,
            r,
          );
          fill.addColorStop(0, "#ffffff");
          fill.addColorStop(0.32, color(s));
          fill.addColorStop(
            1,
            s === "H"
              ? "#aebed5"
              : s === "O"
                ? "#ba3629"
                : s === "C"
                  ? "#303844"
                  : s === "N"
                    ? "#3056b2"
                    : "#47606e",
          );
          if (chosen) {
            disk(x, y, r + 4, "#ff7a3030", "#c64a1f", 2);
          }
          disk(x, y, r, fill, "#38384370", 0.85);
          ctx.font =
            "650 " +
            Math.max(10, Math.min(r * (s.length > 1 ? 0.8 : 1.05), 23)) +
            "px system-ui";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = ["C", "I", "Br"].includes(s) ? "#fff" : "#101928";
          ctx.fillText(s, x, y + 0.5);
          if (charge) {
            const q =
              (Math.abs(charge) > 1 ? Math.abs(charge) : "") +
              (charge > 0 ? "+" : "−");
            ctx.font = "bold 12px system-ui";
            ctx.strokeStyle = "#fff8e9";
            ctx.lineWidth = 3;
            ctx.strokeText(q, x + r, y - r);
            ctx.fillStyle = charge > 0 ? "#a43815" : "#1c54a7";
            ctx.fillText(q, x + r, y - r);
          }
          if (h.showElectrons() && atom.e) {
            const shells = elements[atom.e - 1]?.shell;
            const sharing = room.links.reduce(
              (v, [u, w, k]) => v + (i === u || i === w ? k : 0),
              0,
            );
            const count = Math.max(
              0,
              (shells?.at(-1) ?? Math.min(atom.e, 8)) - sharing,
            );
            disk(x, y, r + 7, "", "#377bcc80");
            for (let l = 0; l < count; l++) {
              const phi = (2 * Math.PI * l) / count - 0.5;
              disk(
                x + Math.cos(phi) * (r + 7),
                y + Math.sin(phi) * (r + 7),
                2.6,
                "#1c6cd4",
                "#fff",
                0.8,
              );
            }
          }
        },
      });
    }
    layers.sort((a, b) => a.z - b.z).forEach((layer) => layer.paint());
    hits = dots.sort((a, b) => b.z - a.z);
  }
  const resize = new ResizeObserver(() => {
    const rect = canvas.getBoundingClientRect(),
      ratio = Math.min(devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  });
  resize.observe(canvas);
  function translate(indices: number[], dx: number, dy: number, dz = 0) {
    const [u, v, w] = camera().inverse(dx / scale, dy / scale, dz);
    const room = h.room();
    indices.forEach((i) => {
      const a = room.atoms[i];
      a.x += u;
      a.y += v;
      if (room.depth) a.z += w;
    });
    confine(room);
    draw();
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary || pointer >= 0) return;
    const { left, top } = canvas.getBoundingClientRect();
    lastX = e.clientX;
    lastY = e.clientY;
    moved = false;
    const x = lastX - left,
      y = lastY - top;
    const hit = hits
      .filter((d) => Math.hypot(x - d.x, y - d.y) <= Math.max(21, d.r + 4))
      .sort(
        (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y),
      )[0];
    drag = hit?.i ?? -1;
    ids = parts(h.room()).find((g) => g.ids.includes(drag))?.ids || [];
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
  };
  canvas.onpointermove = (e) => {
    if (pointer !== e.pointerId) return;
    const dx = e.clientX - lastX,
      dy = e.clientY - lastY;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    if (!moved && drag >= 0) h.grab();
    moved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    if (drag >= 0) translate(ids, dx, dy);
    else if (h.room().depth) {
      yaw += dx * 0.012;
      pitch = clamp(pitch - dy * 0.012, -1.52, 1.52);
      draw();
    }
  };
  canvas.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    pointer = -1;
    if (!moved) {
      const rect = canvas.getBoundingClientRect();
      const pos = camera().inverse(
        (e.clientX - rect.left - width / 2) / scale,
        (e.clientY - rect.top - height / 2) / scale,
        0,
      );
      h.select(drag, ...pos);
    } else if (drag >= 0) h.save();
    draw();
  };
  canvas.onlostpointercapture = () => {
    if (pointer !== -1 && moved) h.save();
    pointer = -1;
  };
  canvas.onkeydown = (e) => {
    const id = h.selected();
    if (e.key.startsWith("Arrow") && id >= 0) {
      e.preventDefault();
      h.grab();
      translate(
        parts(h.room()).find((g) => g.ids.includes(id))!.ids,
        (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0) * 12,
        (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0) * 12,
      );
      h.save();
    }
  };
  return {
    draw,
    disconnect: () => resize.disconnect(),
    camera: (key: string) => {
      if (key === "rotate") yaw += 0.47;
      else if (key === "reset") {
        yaw = -0.42;
        pitch = 0.29;
        zoom = 1;
      } else zoom = clamp(zoom * (key === "in" ? 1.22 : 1 / 1.22), 0.75, 2.8);
      draw();
    },
    move: (i: number, z: number) => {
      translate(parts(h.room()).find((g) => g.ids.includes(i))!.ids, 0, 0, z);
    },
  };
}
