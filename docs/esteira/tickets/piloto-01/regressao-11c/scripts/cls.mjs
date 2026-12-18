import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { join } from "node:path";
const exigir = createRequire(join(process.cwd(), "package.json"));
const { chromium } = await import(pathToFileURL(exigir.resolve("@playwright/test")).href).then((m) => m.default ?? m);
const b = await chromium.launch(); const c0 = await b.newContext();
await c0.request.post("http://localhost:3001/sessoes",{data:{email:"admin@pef.local",senha:"admin-local",familiaSlug:"oliveira"}});
const st = await c0.storageState();
for (const r of process.argv.slice(2)) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, storageState: st, serviceWorkers:"block" });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
  await p.addInitScript(()=>{window.__s=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__s.push({v:+e.value.toFixed(4),t:Math.round(e.startTime),src:e.sources.map(s=>{const n=s.node;return n?(n.nodeName+'.'+String(n.className||'').split(' ')[0]+' "'+(n.textContent||'').trim().slice(0,30)+'" '+JSON.stringify([s.previousRect.y,s.currentRect.y,s.previousRect.height,s.currentRect.height])):'?'})})}).observe({type:'layout-shift',buffered:true})});
  await p.goto("http://localhost:3000/"+r.replace(/^\//,""),{waitUntil:"networkidle"}); await p.waitForTimeout(1500);
  console.log(r, JSON.stringify(await p.evaluate(()=>window.__s),null,1)); await ctx.close();
}
await b.close();
