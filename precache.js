import { writeFileSync, readdirSync } from "node:fs";
const assets = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map(
    (f) =>
      "./" +
      f.parentPath.slice(5) +
      (f.parentPath === "dist" ? "" : "/") +
      f.name,
  );
writeFileSync(
  "dist/sw.js",
  `
const cache='periyodiktablo-${Date.now()}'
const assets=${JSON.stringify(assets)}
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('periyodiktablo-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
const req=e.request
if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return
e.respondWith(caches.open(cache).then(async c=>await c.match(req.mode==='navigate'?'./index.html':req,{ignoreVary:true})||fetch(req)))
})
`,
);
