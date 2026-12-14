/**
 * DES-ACE-01 a 07 (Módulo 01 §18): desativar pessoa, com histórico preservado
 * e proteção de quem criou a família. Dados fictícios; requer API em API_URL.
 */
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { provisionarFamiliaComAdmin } from "./lib-provisionar-familia.mjs";

const prisma = new PrismaClient();
const base = (process.env.API_URL ?? "http://localhost:3001").replace(/\/$/, "");
const referencia = `${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
let checagens = 0;

function conferir(nome, condicao, detalhe) {
  assert.ok(condicao, `${nome} ${detalhe ? JSON.stringify(detalhe) : ""}`);
  checagens += 1;
  console.log(`PASS ${nome}`);
}

async function chamar(caminho, { metodo = "GET", token, corpo } = {}) {
  const headers = {};
  if (token) headers["x-sessao-token"] = token;
  if (corpo) headers["content-type"] = "application/json";
  const resposta = await fetch(base + caminho, {
    method: metodo,
    headers,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const texto = await resposta.text();
  let dados = null;
  try {
    dados = JSON.parse(texto);
  } catch {
    dados = texto;
  }
  return { status: resposta.status, dados };
}

async function entrar(slug, email, senha) {
  const resposta = await chamar("/sessoes", {
    metodo: "POST",
    corpo: { familiaSlug: slug, email, senha },
  });
  assert.equal(resposta.status, 201, JSON.stringify(resposta.dados));
  return resposta.dados;
}

async function criarFamilia(rotulo) {
  const slug = `des-${rotulo}-${referencia}`;
  const email = `des-${rotulo}-${referencia}@pef.example`;
  const senha = `Fixtura-Des-${rotulo}-${referencia}`;
  const { familia, pessoa } = await provisionarFamiliaComAdmin(prisma, {
    slug,
    nomeFamilia: `Família fictícia ${rotulo}`,
    nomeAdmin: `Criadora fictícia ${rotulo}`,
    emailAdmin: email,
    senhaAdmin: senha,
  });
  const sessao = await entrar(slug, email, senha);
  return {
    slug,
    familiaId: familia.id,
    pessoaId: pessoa.id,
    nome: pessoa.nome,
    token: sessao.token,
    usuarioId: sessao.usuario.id,
  };
}

async function criarPessoa(familia, nome) {
  const resposta = await chamar(`/familias/${familia.familiaId}/pessoas`, {
    metodo: "POST",
    token: familia.token,
    corpo: { nome },
  });
  assert.equal(resposta.status, 201, JSON.stringify(resposta.dados));
  return resposta.dados;
}

async function criarConviteConta(familia, pessoa, email) {
  const convite = await chamar(`/familias/${familia.familiaId}/convites`, {
    metodo: "POST",
    token: familia.token,
    corpo: { email, nomeConvidado: pessoa.nome, pessoaContaId: pessoa.id },
  });
  assert.ok(convite.status < 300, JSON.stringify(convite.dados));
  return convite.dados;
}

/** Pessoa com conta própria, criada pelo fluxo de convite. */
async function criarComConta(familia, rotulo) {
  const pessoa = await criarPessoa(familia, `Pessoa ${rotulo} fictícia`);
  const email = `des-${rotulo}-${referencia}@pef.example`;
  const senha = `Fixtura-${rotulo}-${referencia}`;
  const convite = await criarConviteConta(familia, pessoa, email);
  const ativacao = await chamar(`/convites/${encodeURIComponent(convite.token)}/ativar`, {
    metodo: "POST",
    corpo: { senha, familiaSlug: familia.slug },
  });
  assert.ok(ativacao.status < 300, JSON.stringify(ativacao.dados));
  const sessao = await entrar(familia.slug, email, senha);
  return { ...pessoa, email, senha, token: sessao.token, usuarioId: sessao.usuario.id };
}

function desativar(familia, pessoa, token = familia.token, nomeConfirmacao = pessoa.nome) {
  return chamar(`/familias/${familia.familiaId}/pessoas/${pessoa.id}/desativacao`, {
    metodo: "POST",
    token,
    corpo: { nomeConfirmacao },
  });
}

async function idsNaLista(familia, token = familia.token) {
  const lista = await chamar(`/familias/${familia.familiaId}/pessoas`, { token });
  assert.equal(lista.status, 200, JSON.stringify(lista.dados));
  return new Set(lista.dados.map((p) => p.id));
}

async function inicio(familia, token = familia.token) {
  return chamar(`/familias/${familia.familiaId}/inicio`, { token });
}

try {
  const familia = await criarFamilia("a");
  const outra = await criarFamilia("b");

  const semConta = await criarPessoa(familia, "Pessoa sem conta fictícia");
  const comConta = await criarComConta(familia, "conta");
  const outroAdmin = await criarComConta(familia, "admin");
  const participante = await criarComConta(familia, "participante");
  const crianca = await criarPessoa(familia, "Criança fictícia");

  // Outro administrador: o fluxo genérico não concede administração (ADR-014).
  await prisma.autorizacao.create({
    data: {
      familiaId: familia.familiaId,
      usuarioId: outroAdmin.usuarioId,
      responsabilidade: "administrador",
      pessoaAlvoId: null,
    },
  });
  const sessaoOutroAdmin = await entrar(familia.slug, outroAdmin.email, outroAdmin.senha);

  // Acessos dela e sobre ela, e acesso isolado de terceiro (DES-ACE-04/06).
  const concederCuidados = (usuarioId, pessoaAlvoId) =>
    chamar(`/familias/${familia.familiaId}/autorizacoes`, {
      metodo: "POST",
      token: familia.token,
      corpo: { usuarioId, responsabilidade: "responsavel_cuidados", pessoaAlvoId },
    });
  const acessoDela = await concederCuidados(comConta.usuarioId, crianca.id);
  const acessoSobreEla = await concederCuidados(participante.usuarioId, comConta.id);
  const acessoIsolado = await concederCuidados(participante.usuarioId, crianca.id);
  assert.ok(acessoDela.status < 300 && acessoSobreEla.status < 300 && acessoIsolado.status < 300);
  const sessaoComConta = await entrar(familia.slug, comConta.email, comConta.senha);

  // Convite pendente ligado à pessoa sem conta (DES-ACE-04).
  const convitePendente = await criarConviteConta(
    familia,
    semConta,
    `des-pendente-${referencia}@pef.example`,
  );

  // DES-ACE-02: criador identificado, sem a ação e recusado pela API.
  const familiaBanco = await prisma.familia.findUnique({ where: { id: familia.familiaId } });
  conferir("DES-ACE-02 criador registrado na família", familiaBanco?.criadorPessoaId === familia.pessoaId, familiaBanco);
  const cartoes = (await inicio(familia)).dados?.cartoes ?? [];
  const cartaoCriador = cartoes.find((c) => c.pessoaId === familia.pessoaId);
  const cartaoOutro = cartoes.find((c) => c.pessoaId === outroAdmin.id);
  conferir(
    "DES-ACE-02 cartão marca só o criador",
    cartaoCriador?.criadorFamilia === true && cartaoOutro?.criadorFamilia === false,
    { cartaoCriador, cartaoOutro },
  );
  const criadorPorOutroAdmin = await desativar(familia, { id: familia.pessoaId, nome: familia.nome }, sessaoOutroAdmin.token);
  conferir("DES-ACE-02 API recusa desativar o criador", criadorPorOutroAdmin.status === 403, criadorPorOutroAdmin);
  const criadorPorSiMesmo = await desativar(familia, { id: familia.pessoaId, nome: familia.nome });
  conferir("DES-ACE-02 criador não desativa a si mesmo", criadorPorSiMesmo.status === 403, criadorPorSiMesmo);

  // DES-ACE-07: não administrador e outra família.
  const porParticipante = await desativar(familia, semConta, participante.token);
  conferir("DES-ACE-07 não administrador não desativa", porParticipante.status === 403, porParticipante);
  const outraNoProprioEndereco = await chamar(
    `/familias/${outra.familiaId}/pessoas/${semConta.id}/desativacao`,
    { metodo: "POST", token: outra.token, corpo: { nomeConfirmacao: semConta.nome } },
  );
  conferir("DES-ACE-07 outra família não encontra a pessoa", outraNoProprioEndereco.status === 404, outraNoProprioEndereco);
  const outraNoEnderecoAlheio = await desativar(familia, semConta, outra.token);
  conferir("DES-ACE-07 outra família não alcança a família", outraNoEnderecoAlheio.status === 403, outraNoEnderecoAlheio);
  conferir("DES-ACE-07 pessoa segue ativa após recusas", (await idsNaLista(familia)).has(semConta.id));

  // DES-ACE-01: confirmação pelo nome.
  const nomeErrado = await desativar(familia, semConta, familia.token, "Outro nome");
  conferir("DES-ACE-01 nome diferente é recusado", nomeErrado.status === 400, nomeErrado);
  const contagemAntes = {
    autorizacoes: await prisma.autorizacao.count({ where: { familiaId: familia.familiaId } }),
    convites: await prisma.convite.count({ where: { familiaId: familia.familiaId } }),
    pessoas: await prisma.pessoa.count({ where: { familiaId: familia.familiaId } }),
    usuarios: await prisma.usuario.count({ where: { pessoa: { familiaId: familia.familiaId } } }),
  };
  const r1 = await desativar(familia, semConta, familia.token, `  ${semConta.nome.toUpperCase()} `);
  conferir("DES-ACE-01 desativa pessoa sem conta", r1.status === 201 && Boolean(r1.dados?.desativadaEm), r1);
  const r2 = await desativar(familia, comConta);
  conferir("DES-ACE-01 desativa pessoa com conta", r2.status === 201, r2);
  const r3 = await desativar(familia, outroAdmin);
  conferir("DES-ACE-01 desativa outro administrador", r3.status === 201, r3);
  const repetida = await desativar(familia, semConta);
  conferir("DES-ACE-03 pessoa já desativada responde como inexistente", repetida.status === 404, repetida);

  // DES-ACE-03: some da lista, do início e das telas por pessoa.
  const lista = await idsNaLista(familia);
  conferir(
    "DES-ACE-03 sai da lista de pessoas",
    !lista.has(semConta.id) && !lista.has(comConta.id) && !lista.has(outroAdmin.id) && lista.has(crianca.id),
  );
  const dadosInicio = (await inicio(familia)).dados;
  const idsInicio = new Set((dadosInicio?.cartoes ?? []).map((c) => c.pessoaId));
  const idsContextos = new Set((dadosInicio?.contextos ?? []).map((c) => c.pessoaId));
  conferir(
    "DES-ACE-03 sai dos cartões, seletores e contextos",
    !idsInicio.has(semConta.id) && !idsInicio.has(comConta.id) && !idsContextos.has(comConta.id) && idsInicio.has(crianca.id),
  );
  const perfil = await chamar(`/familias/${familia.familiaId}/pessoas/${comConta.id}`, { token: familia.token });
  conferir("DES-ACE-03 URL direta responde como inexistente", perfil.status === 404, perfil);
  const editar = await chamar(`/familias/${familia.familiaId}/pessoas/${semConta.id}`, {
    metodo: "PATCH",
    token: familia.token,
    corpo: { vinculo: "tia" },
  });
  conferir("DES-ACE-03 perfil desativado não é editável", editar.status >= 400, editar);
  const acessosParticipante = (await inicio(familia, participante.token)).dados?.cartoes ?? [];
  conferir(
    "DES-ACE-03 some também para quem a acompanhava",
    !acessosParticipante.some((c) => c.pessoaId === comConta.id),
    acessosParticipante,
  );

  // DES-ACE-04: acessos, convites, login e sessão aberta.
  const acessos = await prisma.autorizacao.findMany({
    where: { id: { in: [acessoDela.dados.id, acessoSobreEla.dados.id, acessoIsolado.dados.id] } },
  });
  const ativaPorId = new Map(acessos.map((a) => [a.id, a.ativa]));
  conferir(
    "DES-ACE-04 acessos dela e sobre ela deixam de valer",
    ativaPorId.get(acessoDela.dados.id) === false && ativaPorId.get(acessoSobreEla.dados.id) === false,
    acessos,
  );
  const adminRevogado = await prisma.autorizacao.count({
    where: { usuarioId: outroAdmin.usuarioId, responsabilidade: "administrador", ativa: true },
  });
  conferir("DES-ACE-04 administração do desativado deixa de valer", adminRevogado === 0);
  const ativarPendente = await chamar(`/convites/${encodeURIComponent(convitePendente.token)}/ativar`, {
    metodo: "POST",
    corpo: { senha: `Fixtura-Pendente-${referencia}`, familiaSlug: familia.slug },
  });
  conferir("DES-ACE-04 convite pendente revogado", ativarPendente.status >= 400, ativarPendente);
  const convitesLista = await chamar(`/familias/${familia.familiaId}/convites`, { token: familia.token });
  conferir(
    "DES-ACE-04 convite revogado sai da lista de convites",
    convitesLista.status === 200 && !convitesLista.dados.some((c) => c.id === convitePendente.id),
    convitesLista,
  );
  const login = await chamar("/sessoes", {
    metodo: "POST",
    corpo: { familiaSlug: familia.slug, email: comConta.email, senha: comConta.senha },
  });
  conferir("DES-ACE-04 login recusado", login.status === 401, login);
  const sessaoAberta = await inicio(familia, sessaoComConta.token);
  conferir("DES-ACE-04 sessão aberta falha na próxima operação", sessaoAberta.status === 401, sessaoAberta);
  const sessaoAdmin = await inicio(familia, sessaoOutroAdmin.token);
  conferir("DES-ACE-04 sessão do administrador desativado falha", sessaoAdmin.status === 401, sessaoAdmin);
  const reconcederSobreEla = await concederCuidados(participante.usuarioId, comConta.id);
  conferir("DES-ACE-04 não se concede acesso sobre pessoa desativada", reconcederSobreEla.status === 404, reconcederSobreEla);

  // DES-ACE-05: nada é apagado.
  const contagemDepois = {
    autorizacoes: await prisma.autorizacao.count({ where: { familiaId: familia.familiaId } }),
    convites: await prisma.convite.count({ where: { familiaId: familia.familiaId } }),
    pessoas: await prisma.pessoa.count({ where: { familiaId: familia.familiaId } }),
    usuarios: await prisma.usuario.count({ where: { pessoa: { familiaId: familia.familiaId } } }),
  };
  conferir("DES-ACE-05 nenhuma linha apagada", JSON.stringify(contagemAntes) === JSON.stringify(contagemDepois), {
    contagemAntes,
    contagemDepois,
  });
  const pessoaBanco = await prisma.pessoa.findUnique({ where: { id: comConta.id }, include: { usuario: true } });
  conferir(
    "DES-ACE-05 pessoa e conta preservadas, marcadas como desativadas",
    pessoaBanco?.nome === comConta.nome && pessoaBanco?.desativadaEm instanceof Date && Boolean(pessoaBanco?.usuario),
    pessoaBanco,
  );

  // DES-ACE-06: acesso isolado do participante preservado.
  conferir("DES-ACE-06 demais acessos continuam valendo", ativaPorId.get(acessoIsolado.dados.id) === true);
  const revogarIsolado = await chamar(`/familias/${familia.familiaId}/autorizacoes/${acessoIsolado.dados.id}`, {
    metodo: "DELETE",
    token: familia.token,
  });
  conferir(
    "DES-ACE-06 revogar permissão isolada preserva a pessoa",
    revogarIsolado.status < 300 && (await idsNaLista(familia)).has(participante.id),
    revogarIsolado,
  );

  console.log(`smoke-des: ${checagens} checagens OK`);
} finally {
  await prisma.$disconnect();
}
