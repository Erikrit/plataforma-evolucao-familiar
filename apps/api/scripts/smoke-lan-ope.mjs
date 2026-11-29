/**
 * LAN-OPE — leitura de sugestões pelo operador (M01 §17.3 / ADR-019).
 * Costura: GET /operacao/sugestoes-plataforma + GET /me.operador.
 *
 * Exige API com PEF_OPERADORES_EMAILS contendo smoke.lan.ope@pef.local
 * (maiúsculas/espaços ok). Ex.: PEF_OPERADORES_EMAILS="  Smoke.LAN.Ope@pef.local "
 */
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { provisionarFamiliaComAdmin } from "./lib-provisionar-familia.mjs";
import {
  ehEmailOperador,
  parsearEmailsOperadores,
} from "./lib-emails-operadores.cjs";
import { json } from "./lib-authz-smoke.mjs";

const base = process.env.API_URL ?? "http://localhost:3001";
const prisma = new PrismaClient();
const stamp = Date.now();
const EMAIL_OPERADOR = "smoke.lan.ope@pef.local";

function hashSenha(senha) {
  const sal = randomBytes(16).toString("hex");
  const hash = scryptSync(senha, sal, 64).toString("hex");
  return `${sal}:${hash}`;
}

/** Conta fixa do smoke (bate com PEF_OPERADORES_EMAILS); reutiliza se já existir. */
async function garantirOperador(senha) {
  const existente = await prisma.usuario.findUnique({
    where: { email: EMAIL_OPERADOR },
    include: { pessoa: { include: { familia: true } } },
  });
  if (existente) {
    await prisma.usuario.update({
      where: { id: existente.id },
      data: { senhaHash: hashSenha(senha) },
    });
    return {
      familia: {
        id: existente.pessoa.familia.id,
        nome: existente.pessoa.familia.nome,
        slug: existente.pessoa.familia.slug,
      },
      pessoa: { id: existente.pessoa.id, nome: existente.pessoa.nome },
      usuario: { id: existente.id, email: existente.email },
    };
  }
  return provisionarFamiliaComAdmin(prisma, {
    nomeFamilia: `LAN OPE OP ${stamp}`,
    slug: `lan-ope-op-${stamp}`,
    nomeAdmin: `Operador ${stamp}`,
    emailAdmin: EMAIL_OPERADOR,
    senhaAdmin: senha,
  });
}
const CHAVES_ITEM = [
  "id",
  "tipo",
  "texto",
  "telaOrigem",
  "versaoAplicativo",
  "criadaEm",
];
const CHAVES_ITEM_COM_EMAIL = [...CHAVES_ITEM, "email"];
const resultados = [];
const reg = (nome, ok, detalhe) => resultados.push({ nome, ok, detalhe });

async function login(email, senha, familiaSlug) {
  const r = await json(
    await fetch(`${base}/sessoes`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, senha, familiaSlug }),
    }),
  );
  if (r.status >= 300) {
    throw new Error(`login: ${JSON.stringify(r.corpo)}`);
  }
  return r.corpo;
}

function headers(token) {
  return {
    "content-type": "application/json",
    "x-sessao-token": token,
  };
}

function chavesDe(obj) {
  return Object.keys(obj ?? {}).sort();
}

function chavesProibidas(obj) {
  const proibidas = [
    "familia",
    "familiaId",
    "slug",
    "pessoa",
    "pessoaId",
    "usuarioId",
    "usuario",
    "perfil",
    "perfilExperiencia",
    "contatoPermitido",
    "chaveIdempotencia",
  ];
  return proibidas.filter((k) => k in (obj ?? {}));
}

async function gravarSugestao(usuarioId, dados) {
  return prisma.sugestaoPlataforma.create({
    data: {
      tipo: dados.tipo,
      texto: dados.texto,
      telaOrigem: dados.telaOrigem ?? "Gestão da família",
      versaoAplicativo: dados.versaoAplicativo ?? "0.1.0",
      contatoPermitido: dados.contatoPermitido ?? false,
      chaveIdempotencia: dados.chaveIdempotencia,
      usuarioId,
    },
  });
}

try {
  // Oracle local (LAN-OPE-02 parse) — mesma lib da API.
  reg(
    "LAN-OPE-02-parse-lista-vazia",
    parsearEmailsOperadores(undefined).length === 0 &&
      parsearEmailsOperadores("").length === 0 &&
      ehEmailOperador("x@pef.local", "") === false,
    {},
  );
  reg(
    "LAN-OPE-02-parse-espacos-maiusculas",
    ehEmailOperador(
      EMAIL_OPERADOR,
      "  Smoke.LAN.Ope@pef.local , Outro@X.com ",
    ) === true,
    {},
  );

  const senhaOp = `LanOpe-op-${stamp}-ok`;
  const famOp = await garantirOperador(senhaOp);

  const senhaA = `LanOpe-a-${stamp}-ok`;
  const emailA = `lan.ope.a.${stamp}@pef.local`;
  const famA = await provisionarFamiliaComAdmin(prisma, {
    nomeFamilia: `LAN OPE A ${stamp}`,
    slug: `lan-ope-a-${stamp}`,
    nomeAdmin: `Admin A ${stamp}`,
    emailAdmin: emailA,
    senhaAdmin: senhaA,
  });

  const senhaB = `LanOpe-b-${stamp}-ok`;
  const emailB = `lan.ope.b.${stamp}@pef.local`;
  const famB = await provisionarFamiliaComAdmin(prisma, {
    nomeFamilia: `LAN OPE B ${stamp}`,
    slug: `lan-ope-b-${stamp}`,
    nomeAdmin: `Admin B ${stamp}`,
    emailAdmin: emailB,
    senhaAdmin: senhaB,
  });

  const t0 = new Date(Date.now() - 60_000);
  const t1 = new Date(Date.now() - 30_000);
  const t2 = new Date();

  const sAntiga = await gravarSugestao(famA.usuario.id, {
    tipo: "ideia",
    texto: "Sugestão antiga da família A para ordenação.",
    chaveIdempotencia: `${stamp}-a-antiga`,
  });
  await prisma.sugestaoPlataforma.update({
    where: { id: sAntiga.id },
    data: { criadaEm: t0 },
  });

  const textoPerigoso =
    '<script>alert(1)</script> veja http://exemplo.local/x';
  const sMeio = await gravarSugestao(famB.usuario.id, {
    tipo: "problema",
    texto: textoPerigoso,
    contatoPermitido: true,
    chaveIdempotencia: `${stamp}-b-meio`,
  });
  await prisma.sugestaoPlataforma.update({
    where: { id: sMeio.id },
    data: { criadaEm: t1 },
  });

  const sNova = await gravarSugestao(famA.usuario.id, {
    tipo: "ideia",
    texto: "Sugestão mais recente da família A.",
    chaveIdempotencia: `${stamp}-a-nova`,
  });
  await prisma.sugestaoPlataforma.update({
    where: { id: sNova.id },
    data: { criadaEm: t2 },
  });

  const sessOp = await login(EMAIL_OPERADOR, senhaOp, famOp.familia.slug);
  const hOp = headers(sessOp.token);
  const meOp = await json(await fetch(`${base}/me`, { headers: hOp }));
  if (meOp.corpo?.operador !== true) {
    reg("GET-me-operador", false, {
      operador: meOp.corpo?.operador,
      dica: `Defina PEF_OPERADORES_EMAILS com "${EMAIL_OPERADOR}" (espaços/maiúsculas ok) e reinicie a API.`,
    });
    throw new Error(
      `API sem operador reconhecido. PEF_OPERADORES_EMAILS deve incluir ${EMAIL_OPERADOR}`,
    );
  }
  reg("GET-me-operador", meOp.corpo.operador === true, {
    operador: meOp.corpo.operador,
  });

  const sessA = await login(emailA, senhaA, famA.familia.slug);
  const hA = headers(sessA.token);
  const meA = await json(await fetch(`${base}/me`, { headers: hA }));
  reg(
    "GET-me-nao-operador",
    meA.corpo?.operador === false,
    { operador: meA.corpo?.operador },
  );

  const negado = await json(
    await fetch(`${base}/operacao/sugestoes-plataforma`, { headers: hA }),
  );
  reg("LAN-OPE-02-nao-operador-404", negado.status === 404, {
    status: negado.status,
  });

  const lista = await json(
    await fetch(`${base}/operacao/sugestoes-plataforma?porPagina=2&pagina=1`, {
      headers: hOp,
    }),
  );
  const itens = lista.corpo?.itens ?? [];
  const idsOrdem = itens.map((i) => i.id);
  const ordemOk =
    lista.status < 300 &&
    itens.length === 2 &&
    idsOrdem[0] === sNova.id &&
    idsOrdem[1] === sMeio.id &&
    lista.corpo?.total >= 3 &&
    lista.corpo?.pagina === 1;
  reg("LAN-OPE-01-ordem-e-pagina", ordemOk, {
    status: lista.status,
    idsOrdem,
    total: lista.corpo?.total,
    pagina: lista.corpo?.pagina,
  });

  const pagina2 = await json(
    await fetch(`${base}/operacao/sugestoes-plataforma?porPagina=2&pagina=2`, {
      headers: hOp,
    }),
  );
  reg(
    "LAN-OPE-01-pagina-2",
    pagina2.status < 300 &&
      (pagina2.corpo?.itens ?? []).some((i) => i.id === sAntiga.id),
    {
      status: pagina2.status,
      ids: (pagina2.corpo?.itens ?? []).map((i) => i.id),
    },
  );

  const filtro = await json(
    await fetch(
      `${base}/operacao/sugestoes-plataforma?tipo=problema&porPagina=20`,
      { headers: hOp },
    ),
  );
  const soProblema =
    filtro.status < 300 &&
    (filtro.corpo?.itens ?? []).length >= 1 &&
    (filtro.corpo?.itens ?? []).every((i) => i.tipo === "problema") &&
    (filtro.corpo?.itens ?? []).some((i) => i.id === sMeio.id);
  reg("LAN-OPE-01-filtro-tipo", soProblema, {
    status: filtro.status,
    tipos: (filtro.corpo?.itens ?? []).map((i) => i.tipo),
  });

  const itemSemEmail = (lista.corpo?.itens ?? []).find((i) => i.id === sNova.id);
  const itemComEmail = (lista.corpo?.itens ?? []).find((i) => i.id === sMeio.id);
  const projOk =
    itemSemEmail &&
    itemComEmail &&
    chavesDe(itemSemEmail).join(",") === CHAVES_ITEM.slice().sort().join(",") &&
    chavesDe(itemComEmail).join(",") ===
      CHAVES_ITEM_COM_EMAIL.slice().sort().join(",") &&
    itemComEmail.email === emailB &&
    itemSemEmail.email === undefined &&
    chavesProibidas(itemSemEmail).length === 0 &&
    chavesProibidas(itemComEmail).length === 0 &&
    chavesProibidas(lista.corpo).length === 0;
  reg("LAN-OPE-03-projecao-fechada", projOk, {
    chavesSem: itemSemEmail ? chavesDe(itemSemEmail) : null,
    chavesCom: itemComEmail ? chavesDe(itemComEmail) : null,
    email: itemComEmail?.email,
  });

  const perigoso = (filtro.corpo?.itens ?? []).find((i) => i.id === sMeio.id);
  reg(
    "LAN-OPE-05-texto-literal",
    perigoso?.texto === textoPerigoso,
    { texto: perigoso?.texto },
  );

  const ok = resultados.every((r) => r.ok);
  console.log(JSON.stringify({ ok, resultados }, null, 2));
  process.exit(ok ? 0 : 1);
} catch (erro) {
  console.error(erro);
  console.log(
    JSON.stringify({ ok: false, resultados, erro: String(erro) }, null, 2),
  );
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
