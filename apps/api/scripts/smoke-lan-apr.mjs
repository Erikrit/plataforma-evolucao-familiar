/**
 * LAN-APR — apresentação no primeiro acesso (M01 §17.1).
 * Costura: GET /me (perfil + pendência) e POST /me/apresentacao (idempotente).
 */
import { PrismaClient } from "@prisma/client";
import { provisionarFamiliaComAdmin } from "./lib-provisionar-familia.mjs";
import { json } from "./lib-authz-smoke.mjs";

const base = process.env.API_URL ?? "http://localhost:3001";
const prisma = new PrismaClient();
const stamp = Date.now();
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

async function convidarEAtivar({
  familiaId,
  slug,
  headersAdmin,
  email,
  senha,
  nome,
  pessoaContaId,
  responsabilidade,
  pessoaAlvoId,
}) {
  const convite = await json(
    await fetch(`${base}/familias/${familiaId}/convites`, {
      method: "POST",
      headers: headersAdmin,
      body: JSON.stringify({
        email,
        nomeConvidado: nome,
        pessoaContaId,
        responsabilidade,
        pessoaAlvoId,
      }),
    }),
  );
  if (convite.status >= 300) {
    throw new Error(`convite: ${JSON.stringify(convite.corpo)}`);
  }
  const ativar = await json(
    await fetch(
      `${base}/convites/${encodeURIComponent(convite.corpo.token)}/ativar`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ senha, familiaSlug: slug }),
      },
    ),
  );
  if (ativar.status >= 300) {
    throw new Error(`ativar: ${JSON.stringify(ativar.corpo)}`);
  }
  return login(email, senha, slug);
}

try {
  const slug = `lan-apr-${stamp}`;
  const emailAdmin = `lan.apr.admin.${stamp}@pef.local`;
  const senhaAdmin = `LanApr-Admin-${stamp}-ok`;
  const emailResp = `lan.apr.resp.${stamp}@pef.local`;
  const senhaResp = `LanApr-Resp-${stamp}-ok`;
  const emailInt = `lan.apr.int.${stamp}@pef.local`;
  const senhaInt = `LanApr-Int-${stamp}-ok`;

  const fam = await provisionarFamiliaComAdmin(prisma, {
    nomeFamilia: `LAN APR ${stamp}`,
    slug,
    nomeAdmin: `Admin LAN ${stamp}`,
    emailAdmin,
    senhaAdmin,
  });

  const sessAdmin = await login(emailAdmin, senhaAdmin, slug);
  const hAdmin = headers(sessAdmin.token);

  const meAdmin = await json(await fetch(`${base}/me`, { headers: hAdmin }));
  reg(
    "LAN-APR-01-admin-pendente",
    meAdmin.status === 200 &&
      meAdmin.corpo?.apresentacaoPendente === true &&
      meAdmin.corpo?.perfilExperiencia === "Administrador",
    {
      status: meAdmin.status,
      pendente: meAdmin.corpo?.apresentacaoPendente,
      perfil: meAdmin.corpo?.perfilExperiencia,
    },
  );

  const alvo = await json(
    await fetch(`${base}/familias/${fam.familia.id}/pessoas`, {
      method: "POST",
      headers: hAdmin,
      body: JSON.stringify({ nome: `Alvo LAN ${stamp}` }),
    }),
  );
  reg("provisionar-pessoa-alvo", alvo.status < 300, {
    status: alvo.status,
    id: alvo.corpo?.id,
  });

  const pessoaResp = await json(
    await fetch(`${base}/familias/${fam.familia.id}/pessoas`, {
      method: "POST",
      headers: hAdmin,
      body: JSON.stringify({ nome: `Resp LAN ${stamp}` }),
    }),
  );
  const sessResp = await convidarEAtivar({
    familiaId: fam.familia.id,
    slug,
    headersAdmin: hAdmin,
    email: emailResp,
    senha: senhaResp,
    nome: `Resp LAN ${stamp}`,
    pessoaContaId: pessoaResp.corpo.id,
    responsabilidade: "responsavel_cuidados",
    pessoaAlvoId: alvo.corpo.id,
  });
  const meResp = await json(
    await fetch(`${base}/me`, { headers: headers(sessResp.token) }),
  );
  reg(
    "LAN-APR-01-responsavel-perfil",
    meResp.status === 200 &&
      meResp.corpo?.apresentacaoPendente === true &&
      meResp.corpo?.perfilExperiencia === "Responsável",
    {
      status: meResp.status,
      pendente: meResp.corpo?.apresentacaoPendente,
      perfil: meResp.corpo?.perfilExperiencia,
    },
  );

  const pessoaInt = await json(
    await fetch(`${base}/familias/${fam.familia.id}/pessoas`, {
      method: "POST",
      headers: hAdmin,
      body: JSON.stringify({ nome: `Int LAN ${stamp}` }),
    }),
  );
  const sessInt = await convidarEAtivar({
    familiaId: fam.familia.id,
    slug,
    headersAdmin: hAdmin,
    email: emailInt,
    senha: senhaInt,
    nome: `Int LAN ${stamp}`,
    pessoaContaId: pessoaInt.corpo.id,
    responsabilidade: "colaboradora_cuidados",
    pessoaAlvoId: alvo.corpo.id,
  });
  const meInt = await json(
    await fetch(`${base}/me`, { headers: headers(sessInt.token) }),
  );
  reg(
    "LAN-APR-01-integrante-perfil",
    meInt.status === 200 &&
      meInt.corpo?.apresentacaoPendente === true &&
      meInt.corpo?.perfilExperiencia === "Integrante",
    {
      status: meInt.status,
      pendente: meInt.corpo?.apresentacaoPendente,
      perfil: meInt.corpo?.perfilExperiencia,
    },
  );

  const registrar = await json(
    await fetch(`${base}/me/apresentacao`, {
      method: "POST",
      headers: hAdmin,
    }),
  );
  reg(
    "LAN-APR-02-registrar",
    registrar.status < 300 &&
      registrar.corpo?.apresentacaoPendente === false &&
      typeof registrar.corpo?.apresentacaoVistaEm === "string",
    { status: registrar.status, corpo: registrar.corpo },
  );

  const meApos = await json(await fetch(`${base}/me`, { headers: hAdmin }));
  reg(
    "LAN-APR-02-me-apos-registro",
    meApos.status === 200 && meApos.corpo?.apresentacaoPendente === false,
    {
      status: meApos.status,
      pendente: meApos.corpo?.apresentacaoPendente,
    },
  );

  const reenvio = await json(
    await fetch(`${base}/me/apresentacao`, {
      method: "POST",
      headers: hAdmin,
    }),
  );
  reg(
    "LAN-APR-02-idempotente",
    reenvio.status < 300 &&
      reenvio.corpo?.apresentacaoPendente === false &&
      reenvio.corpo?.apresentacaoVistaEm === registrar.corpo?.apresentacaoVistaEm,
    {
      status: reenvio.status,
      primeira: registrar.corpo?.apresentacaoVistaEm,
      segunda: reenvio.corpo?.apresentacaoVistaEm,
    },
  );

  const sessOutroNav = await login(emailAdmin, senhaAdmin, slug);
  const meOutroNav = await json(
    await fetch(`${base}/me`, { headers: headers(sessOutroNav.token) }),
  );
  reg(
    "LAN-APR-02-outro-navegador",
    meOutroNav.status === 200 &&
      meOutroNav.corpo?.apresentacaoPendente === false,
    {
      status: meOutroNav.status,
      pendente: meOutroNav.corpo?.apresentacaoPendente,
    },
  );

  const conta = await prisma.usuario.findUnique({
    where: { id: fam.usuario.id },
    select: { apresentacaoVistaEm: true },
  });
  reg(
    "LAN-APR-03-sem-registro-permanece-pendente",
    meInt.corpo?.apresentacaoPendente === true &&
      (await prisma.usuario.findUnique({
        where: { email: emailInt },
        select: { apresentacaoVistaEm: true },
      }))?.apresentacaoVistaEm == null,
    { integrantePendente: meInt.corpo?.apresentacaoPendente },
  );

  const vistaAntesReabrir = conta?.apresentacaoVistaEm?.toISOString() ?? null;
  const meReabrir = await json(await fetch(`${base}/me`, { headers: hAdmin }));
  reg(
    "LAN-APR-04-reabrir-nao-exige-post",
    meReabrir.status === 200 &&
      meReabrir.corpo?.apresentacaoPendente === false &&
      meReabrir.corpo?.perfilExperiencia === "Administrador" &&
      vistaAntesReabrir != null,
    {
      pendente: meReabrir.corpo?.apresentacaoPendente,
      perfil: meReabrir.corpo?.perfilExperiencia,
      vistaEm: vistaAntesReabrir,
    },
  );

  const slugReservado = await json(
    await fetch(`${base}/familias`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        nomeFamilia: `Reservado ${stamp}`,
        slug: "como-funciona",
        nomeTitular: `Titular ${stamp}`,
        email: `reservado.como.${stamp}@pef.local`,
        senha: senhaAdmin,
      }),
    }),
  );
  reg(
    "slug-como-funciona-reservado",
    slugReservado.status === 400,
    { status: slugReservado.status, corpo: slugReservado.corpo },
  );

  const ok = resultados.every((r) => r.ok);
  console.log(JSON.stringify({ ok, resultados }, null, 2));
  process.exit(ok ? 0 : 1);
} catch (erro) {
  console.error(erro);
  console.log(JSON.stringify({ ok: false, resultados, erro: String(erro) }, null, 2));
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
