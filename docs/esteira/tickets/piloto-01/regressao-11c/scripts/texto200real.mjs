import { pathToFileURL } from "node:url"; import { writeFileSync, mkdirSync, rmSync } from "node:fs"; import { join } from "node:path";
const vt = await import(pathToFileURL(process.cwd() + "/scripts/esteira/verificar-tela.mjs").href);
const { chromium } = await vt.carregarNavegador(process.cwd());
const [saida, perfilDir, largs] = process.argv.slice(2); mkdirSync(saida,{recursive:true});
rmSync(perfilDir,{recursive:true,force:true}); mkdirSync(join(perfilDir,"Default"),{recursive:true});
writeFileSync(join(perfilDir,"Default","Preferences"), JSON.stringify({webkit:{webprefs:{default_font_size:32,default_fixed_font_size:26,minimum_font_size:0}}}));
const ctx = await chromium.launchPersistentContext(perfilDir,{reducedMotion:"reduce",viewport:{width:1280,height:900}});
await ctx.request.post("http://localhost:3001/sessoes",{data:{email:"admin@pef.local",senha:"admin-local",familiaSlug:"oliveira"}});
const F="oliveira",C="pessoa_laurinha_seed",I="pessoa_vovo_seed";
const rotas=[`/f/${F}`,`/f/${F}/pessoas/${C}`,`/f/${F}/pessoas/${I}/cuidados`,`/f/${F}/pessoas/${I}/cuidados/medicamentos`,`/f/${F}/pessoas/${I}/cuidados/consultas`,`/f/${F}/pessoas/${C}/desenvolvimento/biblioteca`,`/f/${F}/pessoas/${C}/desenvolvimento/biblioteca/jogos`,`/f/${F}/pessoas/${C}/desenvolvimento/recompensas`,`/f/${F}/pessoas/${C}/desenvolvimento/cadastros`,`/f/${F}/pessoas/${C}/historico`,`/f/${F}/pessoas/${C}/resumo`,`/f/${F}/gerenciar-familia`,`/f/${F}/como-funciona`,`/f/${F}/enviar-sugestao`,`/f/${F}/entrar`,`/f/criar`];
const p = ctx.pages()[0] ?? await ctx.newPage(); const out=[]; const cdp = await ctx.newCDPSession(p); await cdp.send("Page.enable"); await cdp.send("Page.setFontSizes",{fontSizes:{standard:32,fixed:26}});
const medir = () => { const w=document.documentElement.clientWidth;
  const cortados=[...document.querySelectorAll("label,button,a,span,p,h1,h2,h3")].filter(e=>{const s=getComputedStyle(e);return !e.className.toString().includes("VisuallyHidden")&&/(hidden|clip)/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>0&&e.innerText.trim()&&!(e.querySelector('[class*=VisuallyHidden]')&&e.scrollWidth-e.clientWidth>0&&e.innerText.split('\n')[0].length*0+1&&(()=>{const c=e.cloneNode(true);c.querySelectorAll('[class*=VisuallyHidden]').forEach(x=>x.remove());const t=document.createElement('span');t.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:'+getComputedStyle(e).font;t.textContent=c.textContent;document.body.appendChild(t);const ok=t.getBoundingClientRect().width<=e.clientWidth+1;t.remove();return ok})())}).map(e=>'"'+e.innerText.trim().split('\n')[0].slice(0,25)+'"');
  return { fonteBase: getComputedStyle(document.documentElement).fontSize, rolagem: document.documentElement.scrollWidth>w+1, cortados: cortados.slice(0,6) }; };
for (const w of largs.split(",").map(Number)) for (const r of rotas) {
  await p.setViewportSize({width:w,height:900}); await p.goto("http://localhost:3000"+r,{waitUntil:"networkidle"}); await p.waitForTimeout(400);
  const t = await p.evaluate(medir); out.push({r,w,...t});
  await p.screenshot({path:`${saida}/${(r.split('/').slice(-1)[0])}-${w}.png`,fullPage:true});
  console.log(w, r.replace('/f/oliveira',''), t.fonteBase, t.rolagem?'ROLAGEM':'', t.cortados.join(' '));
}
writeFileSync(saida+"/texto200-real.json",JSON.stringify(out,null,1)); await ctx.close();
