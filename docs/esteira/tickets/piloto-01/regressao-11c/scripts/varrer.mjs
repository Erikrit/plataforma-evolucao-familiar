import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs";
const raiz = process.cwd();
const vt = await import(pathToFileURL(raiz + "/scripts/esteira/verificar-tela.mjs").href);
const { chromium, AxeBuilder } = await vt.carregarNavegador(raiz);
const F="oliveira",C="pessoa_laurinha_seed",I="pessoa_vovo_seed";
const priv = [`/f/${F}`,`/f/${F}/pessoas/${C}`,`/f/${F}/pessoas/${I}`,`/f/${F}/pessoas/${I}/cuidados`,`/f/${F}/pessoas/${I}/cuidados/medicamentos`,`/f/${F}/pessoas/${I}/cuidados/consultas`,`/f/${F}/pessoas/${C}/desenvolvimento/biblioteca`,`/f/${F}/pessoas/${C}/desenvolvimento/biblioteca/jogos`,`/f/${F}/pessoas/${C}/desenvolvimento/recompensas`,`/f/${F}/pessoas/${C}/desenvolvimento/cadastros`,`/f/${F}/pessoas/${C}/historico`,`/f/${F}/pessoas/${C}/resumo`,`/f/${F}/pessoas/${I}/historico`,`/f/${F}/pessoas/${I}/resumo`,`/f/${F}/gerenciar-familia`,`/f/${F}/como-funciona`,`/f/${F}/enviar-sugestao`];
const pub = ["/f","/f/criar",`/f/${F}/entrar`,`/f/${F}/convites/ativar`];
const rotas = [...priv.map(c=>({rota:c,caminho:c,perfil:"admin"})), ...pub.map(c=>({rota:c,caminho:c,perfil:null}))];
const entrar = async (ctx) => { const r = await ctx.request.post("http://localhost:3001/sessoes",{data:{email:"admin@pef.local",senha:"admin-local",familiaSlug:F}}); if(!r.ok()) throw new Error("login "+r.status()); await ctx.request.post("http://localhost:3001/me/apresentacao",{failOnStatusCode:false}); };
const saida = process.argv[2];
const res = await vt.verificarRotas({ chromium, AxeBuilder, urlBase:"http://localhost:3000", rotas, saida, larguras:[320,390,768,1280], entrar });
// rolagem horizontal
writeFileSync(saida + "/resumo.json", JSON.stringify(res,null,2));
console.log("status", res.status, "páginas", res.resultados.length);
for (const f of res.falhas) console.log("FALHA", f);
for (const r of res.resultados) {
  const axe = r.axe.map(v=>`${v.impacto}:${v.id}`).join(","); const alv = r.alvosPequenos.filter(a=>!a.aviso).map(a=>a.alvo+" "+a.largura+"x"+a.altura).join("; ");
  const av = r.alvosPequenos.filter(a=>a.aviso).length; const an = r.animacoes.length;
  if (axe||alv||an||r.status>=400||r.urlFinal.replace(/^http:\/\/localhost:3000/,"")!==r.caminho) console.log(r.caminho, r.largura, r.status, "axe["+axe+"]", "alvos["+alv+"]", "avisos", av, "anim", an, r.urlFinal.replace("http://localhost:3000",""));
}
