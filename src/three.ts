import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { color, type Model } from "./models.ts";
import { bySymbol } from "./core.ts";
import { $, btn, dlg } from "./ui.ts";
export function show(m: Model) {
  const el = $("#three"),
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(40, 1, 0.1, 80),
    canvas = renderer.domElement;
  const pts = m.coords.map((c) => new T.Vector3(...c)),
    center = new T.Box3().setFromPoints(pts).getCenter(new T.Vector3());
  pts.forEach((p) => p.sub(center));
  const spheres = pts.map((p, i) => {
    const s = m.atoms[i];
    const mesh = new T.Mesh(
      new T.SphereGeometry(
        (s === "H" ? 0.23 : 0.32) * (m.atoms.length === 5 ? 1.55 : 1),
        40,
        28,
      ),
      new T.MeshStandardMaterial({ color: color(s), roughness: 0.34 }),
    );
    mesh.position.copy(p);
    scene.add(mesh);
    return mesh;
  });
  for (const [a, b, k] of m.links) {
    const v = pts[b].clone().sub(pts[a]),
      mid = pts[a].clone().lerp(pts[b], 0.5),
      normal = new T.Vector3(-v.y, v.x, 0).normalize();
    for (let i = 0; i < k; i++) {
      const stick = new T.Mesh(
        new T.CylinderGeometry(0.05, 0.05, v.length(), 18),
        new T.MeshStandardMaterial({ color: "#636973" }),
      );
      stick.position
        .copy(mid)
        .addScaledVector(normal, 0.14 * (i - (k - 1) / 2));
      stick.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.clone().normalize(),
      );
      scene.add(stick);
    }
  }
  const light = new T.DirectionalLight(0xffffff, 2.3);
  light.position.set(3, 6, 5);
  scene.add(light, new T.HemisphereLight(0xffffff, 0xc5cae1, 1.9));
  cam.position.set(0, 0, m.atoms.length === 5 ? 6.7 : 4.8);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  el.replaceChildren(canvas);
  const orbit = new OrbitControls(cam, canvas);
  orbit.minDistance = 2;
  orbit.maxDistance = 11;
  orbit.enablePan = false;
  const draw = () => renderer.render(scene, cam);
  orbit.addEventListener("change", draw);
  const resize = new ResizeObserver(() => {
    cam.aspect = el.clientWidth / el.clientHeight;
    cam.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, el.clientHeight);
    draw();
  });
  resize.observe(el);
  $("#picked").textContent =
    "Sürükleyerek döndür, bir atom seç veya iki parmakla yakınlaş.";
  canvas.onclick = (e) => {
    const r = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) * 2) / r.width - 1,
        1 - ((e.clientY - r.top) * 2) / r.height,
      ),
      cam,
    );
    const hit = ray.intersectObjects(spheres)[0];
    if (hit) {
      const i = spheres.indexOf(hit.object as (typeof spheres)[0]);
      $("#picked").textContent = bySymbol(m.atoms[i]).name + " · " + m.atoms[i];
    }
  };
  $("#camera").innerHTML = ["Döndür", "Yaklaş", "Uzaklaş", "Sıfırla"]
    .map((x) => btn(x, "", "neutral"))
    .join("");
  $("#camera")
    .querySelectorAll("button")
    .forEach(
      (b, i) =>
        (b.onclick = () => {
          if (i === 0) scene.rotateY(0.4);
          else if (i === 3) {
            scene.rotation.set(0, 0, 0);
            orbit.reset();
          } else cam.position.multiplyScalar(i === 1 ? 0.85 : 1.15);
          orbit.update();
          draw();
        }),
    );
  dlg.addEventListener(
    "close",
    () => {
      resize.disconnect();
      orbit.dispose();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.material.dispose();
          o.geometry.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
    { once: true },
  );
}
