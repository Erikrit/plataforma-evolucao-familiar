// Verificador do protótipo revisado de Canais do Jardim (ticket 12, PILOTO-01).
// Uso, a partir da raiz do repositório:
//   node --test docs/esteira/tickets/piloto-01/prototipo-12/verificar-canais.mjs
//   CANAIS_NAVEGADOR=1 node --test docs/esteira/tickets/piloto-01/prototipo-12/verificar-canais.mjs
// A segunda forma também abre a página no Chromium do Playwright, com axe-core.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url));
const arquivo = join(aqui, 'Canais-do-Jardim-revisao-v1.html');
const html = readFileSync(arquivo, 'utf8');
const trecho = html.match(/<script id="motor-canais">([\s\S]*?)<\/script>/);
assert.ok(trecho, 'o HTML precisa de <script id="motor-canais"> com o motor puro');
const M = new Function(`${trecho[1]}; return MotorCanais;`)();
const { N, E, S, W, FASES } = M;

// Fases 1 e 2 do protótipo aprovado em 08/12/2026 (referencias-aprovadas/Canais-do-Jardim.html).
const APROVADO = [
  { fonte: [0, 2, E], canteiros: [[5, 1, W]], pipes: [[1, 2, W | N, 1], [1, 1, S | E, 2], [2, 1, W | E, 1], [3, 1, W | E, 0], [4, 1, W | E, 1]] },
  { fonte: [0, 2, E], canteiros: [[5, 1, W], [5, 3, W]], pipes: [[1, 2, W | E, 1], [2, 2, W | N | S, 1], [2, 1, S | E, 0], [3, 1, W | E, 1], [4, 1, W | E, 0], [2, 3, N | E, 1], [3, 3, W | E, 0], [4, 3, W | E, 1]] },
];

const comportas = f => f.pecas.filter(p => p.tipo === 'comporta').length;
const resolver = (f, limite) => M.resolver(f, limite === undefined ? undefined : { limite });

test('seis fases de demonstração, todas resolúveis e nenhuma resolvida de início', () => {
  assert.equal(FASES.length, 6);
  FASES.forEach((f, i) => {
    const ini = M.estadoInicial(f);
    assert.equal(M.simular(f, ini).vitoria, false, `fase ${i + 1} já começa resolvida`);
    const sols = resolver(f);
    assert.ok(sols.length >= 1, `fase ${i + 1} sem solução`);
    for (const s of sols) assert.ok(s.custo <= f.reservatorio, `fase ${i + 1}: solução acima do reservatório`);
  });
});

test('cada solução encontrada, aplicada à montagem, rega tudo sem vazar', () => {
  FASES.forEach((f, i) => {
    for (const s of resolver(f)) {
      const est = M.estadoInicial(f);
      for (const i of M.toques(f, est, s)) {
        if (f.pecas[i].tipo === 'comporta') est.abertas[i] = !est.abertas[i];
        else est.giros[i] = (est.giros[i] + 1) % 4;
      }
      const r = M.simular(f, est);
      assert.equal(r.vitoria, true, `fase ${i + 1}: solução não vence na simulação`);
      assert.equal(r.gasto, s.custo, `fase ${i + 1}: gasto simulado difere do solucionador`);
    }
  });
});

test('fases 1 e 2 preservam o protótipo aprovado', () => {
  APROVADO.forEach((a, i) => {
    const f = FASES[i];
    assert.deepEqual(f.fonte, a.fonte);
    assert.deepEqual(f.canteiros, a.canteiros);
    assert.deepEqual(f.pecas.map(p => [p.x, p.y, p.m, p.giro]), a.pipes);
    assert.ok(f.pecas.every(p => p.tipo === 'cano'));
  });
});

test('complexidade cresce: canteiros, comportas, reservatório decisivo e escolha de caminho', () => {
  const [, , f3, f4, f5, f6] = FASES;
  assert.equal(FASES[0].canteiros.length, 1);
  assert.equal(FASES[1].canteiros.length, 2, 'fase 2: bifurcação para dois canteiros');
  assert.ok(comportas(f3) >= 2, 'fase 3: comporta a abrir e comporta a fechar');
  // fase 3: nenhuma solução mantém as comportas como começam
  const ini3 = M.estadoInicial(f3);
  for (const s of resolver(f3)) assert.ok([...s.fix].some(([k, v]) => f3.pecas[k].tipo === 'comporta' && v.aberta !== ini3.abertas[k]));
  // fase 4: o reservatório elimina caminhos que, sem limite, funcionariam
  assert.ok(resolver(f4, 99).length > resolver(f4).length, 'fase 4: reservatório precisa decidir');
  assert.equal(f5.canteiros.length, 3, 'fase 5: três canteiros com trechos compartilhados');
  assert.ok(comportas(f5) >= 1);
  assert.ok(f5.reservatorio - Math.min(...resolver(f5).map(s => s.custo)) <= 1, 'fase 5: reservatório justo');
  // fase 6: alternativas resolúveis e o limite impede abrir os dois caminhos
  assert.ok(resolver(f6).length >= 2, 'fase 6: ao menos duas soluções');
  assert.ok(resolver(f6, 99).length > resolver(f6).length);
  assert.ok(f6.pecas.length >= f5.pecas.length);
});

test('vazamento gasta água e comporta fechada segura sem vazar', () => {
  const f = FASES[2];
  const est = M.estadoInicial(f);
  est.giros[0] = 0; // alinha o primeiro cano para a água chegar à bifurcação
  const r = M.simular(f, est);
  assert.ok(r.vazamentos.length > 0, 'fase 3 começa com a comporta aberta para o cano quebrado');
  assert.ok(r.gasto >= 2);
  assert.ok(r.bloqueadas.length > 0, 'comporta fechada segura a água');
});

test('dica: 1º pedido só orienta; 2º destaca uma peça; seguir o destaque leva à vitória', () => {
  FASES.forEach((f, i) => {
    const est = M.estadoInicial(f);
    const d1 = M.dica(f, est, 1, true);
    assert.equal(d1.destaque, null, `fase ${i + 1}: 1º pedido não pode apontar peça`);
    assert.ok(d1.texto.length > 0);
    assert.match(M.dica(f, est, 1, false).texto, /nascente/);
    let passos = 0;
    while (!M.simular(f, est).vitoria) {
      const d2 = M.dica(f, est, 2, true);
      assert.notEqual(d2.destaque, null, `fase ${i + 1}: 2º pedido sem destaque`);
      const p = f.pecas[d2.destaque];
      assert.ok(p.tipo === 'cano' || p.tipo === 'comporta');
      if (p.tipo === 'comporta') est.abertas[d2.destaque] = !est.abertas[d2.destaque];
      else est.giros[d2.destaque] = (est.giros[d2.destaque] + 1) % 4;
      assert.ok(++passos < 60, `fase ${i + 1}: dica não converge`);
    }
  });
});

test('arte própria e página autocontida, sem rede', () => {
  assert.doesNotMatch(html, /<(img|link|script)[^>]+(src|href)=["']https?:/i);
  assert.doesNotMatch(html, /url\(["']?https?:/i);
  assert.match(html, /<meta name="versao" content="revisao-v1">/);
});

const navegador = process.env.CANAIS_NAVEGADOR === '1';
test('navegador: telas, axe, alvos, teclado, movimento reduzido e partida jogada', { skip: !navegador && 'defina CANAIS_NAVEGADOR=1' }, async () => {
  const { chromium } = await import('playwright');
  const axe = readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8');
  const browser = await chromium.launch();
  const url = pathToFileURL(arquivo).href;
  const telas = [[320, 640], [390, 844], [1280, 800], [740, 360]];
  try {
    for (const [w, h] of telas) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const erros = [];
      page.on('pageerror', e => erros.push(String(e)));
      page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
      await page.goto(url);
      for (let fase = 0; fase < FASES.length; fase++) {
        await page.evaluate(i => window.__canais.irPara(i), fase);
        await page.addScriptTag({ content: axe });
        const res = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
        assert.deepEqual(res.violations.map(v => `${v.id}: ${v.nodes.length}`), [], `axe ${w}x${h} fase ${fase + 1}`);
        const rolagem = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        assert.equal(rolagem, false, `rolagem horizontal em ${w}x${h}`);
        const pequenos = await page.evaluate(() => [...document.querySelectorAll('button:not([hidden]), [role="button"]')]
          .filter(el => el.offsetParent !== null || el instanceof SVGElement)
          .map(el => { const r = el.getBoundingClientRect(); return { n: el.getAttribute('aria-label') || el.textContent.trim(), w: r.width, h: r.height }; })
          .filter(r => r.w > 0 && (r.w < 44 || r.h < 44)));
        assert.deepEqual(pequenos, [], `alvos < 44 px em ${w}x${h} fase ${fase + 1}`);
      }
      assert.deepEqual(erros, [], `erros de console em ${w}x${h}`);
      await page.close();
    }

    // Partida jogada por toque, com movimento reduzido: cada fase resolvida pela solução do motor.
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await page.goto(url);
    for (let fase = 0; fase < FASES.length; fase++) {
      await page.evaluate(i => window.__canais.irPara(i), fase);
      const toques = await page.evaluate(() => window.__canais.toquesParaResolver());
      for (const i of toques) await page.locator(`[data-peca="${i}"]`).click();
      await page.getByRole('button', { name: /Nascente/ }).click();
      await page.getByText('Muito bem!').waitFor({ timeout: 2000 });
      assert.equal(await page.evaluate(() => window.__canais.vencida()), true, `fase ${fase + 1} não concluiu`);
    }
    // Montagem continua editável depois de um teste sem vitória; editar seca a água e devolve o reservatório.
    await page.evaluate(() => window.__canais.irPara(3));
    await page.getByRole('button', { name: 'Soltar água' }).click();
    await page.locator('#status').filter({ hasText: /canteiro/ }).waitFor({ timeout: 2000 });
    const antes = await page.evaluate(() => window.__canais.gotas());
    await page.locator('[data-peca]').first().click();
    assert.equal(await page.evaluate(() => window.__canais.gotas()), await page.evaluate(() => window.__canais.reservatorio()));
    assert.ok(antes < await page.evaluate(() => window.__canais.reservatorio()));
    // Teclado: Tab até um cano e Enter gira.
    await page.evaluate(() => window.__canais.irPara(0));
    await page.locator('[data-peca="0"]').focus();
    const giro0 = await page.evaluate(() => window.__canais.giro(0));
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => window.__canais.giro(0)), (giro0 + 1) % 4);
    await page.keyboard.press('ArrowUp');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.peca), '1');
    // Como jogar na pausa não gasta a dica.
    await page.getByRole('button', { name: 'Pausa' }).click();
    await page.getByRole('button', { name: 'Como jogar' }).click();
    assert.equal(await page.evaluate(() => window.__canais.usouDica()), false);
    await page.getByRole('button', { name: 'Continuar' }).click();
    // Dica: 1º pedido sem destaque; 2º com destaque.
    await page.getByRole('button', { name: 'Dica' }).click();
    assert.equal(await page.locator('.destaque').count(), 0);
    await page.getByRole('button', { name: 'Dica' }).click();
    assert.equal(await page.locator('.destaque').count(), 1);
    await page.close();
  } finally {
    await browser.close();
  }
});
