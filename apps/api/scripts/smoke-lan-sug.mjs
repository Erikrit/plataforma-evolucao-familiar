/**
 * LAN-SUG — envio de sugestão para a plataforma (M01 §17.2).
 * Costura: POST /sugestoes-plataforma (validação, limite, idempotência, privacidade).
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

function corpoValido(overrides = {}) {
  return {
    tipo: "ideia",
    texto: "Queria um atalho para voltar à tela anterior.",
    telaOrigem: "Gestão da família",
    versaoAplicativo: "0.1.0",
    contatoPermitido: false,
    chaveIdempotencia: `lan-sug-${stamp}-unica`,
    ...overrides,
  };
}

function mensagemErro(corpo) {
  if (!corpo || typeof corpo !== "object") return String(corpo);
  const msg = corpo.message;
  if (msg && typeof msg === "object") {
    return msg.mensagem ?? msg.message ?? JSON.stringify(msg);
  }
  if (typeof msg === "string") return msg;
  return corpo.mensagem ?? JSON.stringify(corpo);
}

function campoErro(corpo) {
  const msg = corpo?.message;
  if (msg && typeof msg === "object") return msg.campo ?? null;
  return corpo?.campo ?? null;
}

try {
  const slug = `lan-sug-${stamp}`;
  const email = `lan.sug.${stamp}@pef.local`;
  const senha = `LanSug-${stamp}-ok`;

  const fam = await provisionarFamiliaComAdmin(prisma, {
    nomeFamilia: `LAN SUG ${stamp}`,
    slug,
    nomeAdmin: `Admin SUG ${stamp}`,
    emailAdmin: email,
    senhaAdmin: senha,
  });

  const semSessao = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpoValido()),
    }),
  );
  reg("LAN-SUG-01-sem-sessao", semSessao.status === 401, {
    status: semSessao.status,
  });

  const sess = await login(email, senha, slug);
  const h = headers(sess.token);

  const okEnvio = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(corpoValido()),
    }),
  );
  const gravada = await prisma.sugestaoPlataforma.findUnique({
    where: {
      usuarioId_chaveIdempotencia: {
        usuarioId: fam.usuario.id,
        chaveIdempotencia: `lan-sug-${stamp}-unica`,
      },
    },
  });
  const respostaLimpa =
    okEnvio.corpo &&
    !("usuarioId" in okEnvio.corpo) &&
    !("pessoaId" in okEnvio.corpo) &&
    !("familiaId" in okEnvio.corpo) &&
    !("slug" in okEnvio.corpo) &&
    !("email" in okEnvio.corpo);
  reg(
    "LAN-SUG-01-envio-valido",
    okEnvio.status < 300 &&
      okEnvio.corpo?.mensagem === "Obrigado! Sua sugestão foi enviada." &&
      gravada != null &&
      respostaLimpa,
    {
      status: okEnvio.status,
      mensagem: okEnvio.corpo?.mensagem,
      gravadaId: gravada?.id,
      respostaLimpa,
    },
  );

  const tipoInvalido = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(corpoValido({ tipo: "elogio", chaveIdempotencia: `${stamp}-tipo` })),
    }),
  );
  reg(
    "LAN-SUG-02-tipo-invalido",
    tipoInvalido.status === 400 &&
      campoErro(tipoInvalido.corpo) === "tipo" &&
      /tipo|Ideia|Problema|Outro/i.test(mensagemErro(tipoInvalido.corpo)),
    {
      status: tipoInvalido.status,
      campo: campoErro(tipoInvalido.corpo),
      mensagem: mensagemErro(tipoInvalido.corpo),
    },
  );

  const textoCurto = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(
        corpoValido({ texto: "curto", chaveIdempotencia: `${stamp}-curto` }),
      ),
    }),
  );
  reg(
    "LAN-SUG-02-texto-curto",
    textoCurto.status === 400 && campoErro(textoCurto.corpo) === "texto",
    {
      status: textoCurto.status,
      campo: campoErro(textoCurto.corpo),
      mensagem: mensagemErro(textoCurto.corpo),
    },
  );

  const textoLongo = "x".repeat(1001);
  const textoGrande = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(
        corpoValido({ texto: textoLongo, chaveIdempotencia: `${stamp}-longo` }),
      ),
    }),
  );
  reg(
    "LAN-SUG-02-texto-longo",
    textoGrande.status === 400 && campoErro(textoGrande.corpo) === "texto",
    {
      status: textoGrande.status,
      campo: campoErro(textoGrande.corpo),
    },
  );

  const telaRuim = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(
        corpoValido({
          telaOrigem: `/f/${slug}/pessoas/${fam.pessoa.id}/cuidados`,
          chaveIdempotencia: `${stamp}-tela`,
        }),
      ),
    }),
  );
  reg(
    "LAN-SUG-03-tela-caminho-recusada",
    telaRuim.status === 400 && campoErro(telaRuim.corpo) === "telaOrigem",
    {
      status: telaRuim.status,
      campo: campoErro(telaRuim.corpo),
    },
  );

  const comOrigem = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(
        corpoValido({
          telaOrigem: "Cuidados · Consultas e exames",
          versaoAplicativo: "0.1.0-dev",
          chaveIdempotencia: `${stamp}-origem-ok`,
        }),
      ),
    }),
  );
  const linhaOrigem = await prisma.sugestaoPlataforma.findUnique({
    where: {
      usuarioId_chaveIdempotencia: {
        usuarioId: fam.usuario.id,
        chaveIdempotencia: `${stamp}-origem-ok`,
      },
    },
  });
  const semVazamento =
    linhaOrigem != null &&
    linhaOrigem.telaOrigem === "Cuidados · Consultas e exames" &&
    !linhaOrigem.telaOrigem.includes(slug) &&
    !linhaOrigem.telaOrigem.includes(fam.familia.id) &&
    !linhaOrigem.telaOrigem.includes(fam.pessoa.id) &&
    !linhaOrigem.telaOrigem.includes("/") &&
    linhaOrigem.versaoAplicativo === "0.1.0-dev";
  reg("LAN-SUG-03-grava-rotulo-e-versao", comOrigem.status < 300 && semVazamento, {
    status: comOrigem.status,
    telaOrigem: linhaOrigem?.telaOrigem,
    versao: linhaOrigem?.versaoAplicativo,
  });

  const semContato = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(
        corpoValido({
          chaveIdempotencia: `${stamp}-contato-padrao`,
          // contatoPermitido omitido → false
          contatoPermitido: undefined,
        }),
      ),
    }),
  );
  const linhaContato = await prisma.sugestaoPlataforma.findUnique({
    where: {
      usuarioId_chaveIdempotencia: {
        usuarioId: fam.usuario.id,
        chaveIdempotencia: `${stamp}-contato-padrao`,
      },
    },
  });
  reg(
    "LAN-SUG-04-contato-desmarcado",
    semContato.status < 300 &&
      linhaContato?.contatoPermitido === false &&
      semContato.corpo?.contatoPermitido === false,
    {
      status: semContato.status,
      gravado: linhaContato?.contatoPermitido,
      resposta: semContato.corpo?.contatoPermitido,
    },
  );

  // Já há 3 envios distintos hoje (unica, origem-ok, contato-padrao). Completar até 10.
  let limiteOk = true;
  for (let i = 4; i <= 10; i++) {
    const r = await json(
      await fetch(`${base}/sugestoes-plataforma`, {
        method: "POST",
        headers: h,
        body: JSON.stringify(
          corpoValido({
            texto: `Sugestão número ${i} para testar o limite diário.`,
            chaveIdempotencia: `${stamp}-limite-${i}`,
          }),
        ),
      }),
    );
    if (r.status >= 300) {
      limiteOk = false;
      break;
    }
  }
  const undecima = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(
        corpoValido({
          texto: "Esta deveria ser a décima primeira e ser recusada.",
          chaveIdempotencia: `${stamp}-limite-11`,
        }),
      ),
    }),
  );
  const msgLimite = mensagemErro(undecima.corpo);
  reg(
    "LAN-SUG-05-limite-diario",
    limiteOk &&
      undecima.status === 409 &&
      /10 sugestões|amanhã/i.test(msgLimite),
    {
      limiteOk,
      status: undecima.status,
      mensagem: msgLimite,
    },
  );

  const antes = await prisma.sugestaoPlataforma.count({
    where: { usuarioId: fam.usuario.id },
  });
  const reenvio = await json(
    await fetch(`${base}/sugestoes-plataforma`, {
      method: "POST",
      headers: h,
      body: JSON.stringify(corpoValido()), // mesma chave da primeira
    }),
  );
  const depois = await prisma.sugestaoPlataforma.count({
    where: { usuarioId: fam.usuario.id },
  });
  reg(
    "LAN-SUG-05-idempotencia",
    reenvio.status < 300 &&
      reenvio.corpo?.idempotente === true &&
      depois === antes,
    {
      status: reenvio.status,
      idempotente: reenvio.corpo?.idempotente,
      antes,
      depois,
    },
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
