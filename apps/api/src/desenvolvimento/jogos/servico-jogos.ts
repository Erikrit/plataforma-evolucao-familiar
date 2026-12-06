import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { ProgressoFaseJogo } from "@prisma/client";
import { ServicoAutorizacoes } from "../../autorizacoes/servico-autorizacoes";
import type { UsuarioAutenticado } from "../../comum/tipos-requisicao";
import { ServicoPrisma } from "../../prisma/servico-prisma";
import { selecionarDestaquesJogos } from "./destaques-jogos";
import { obterMotor } from "./motores-jogos";
import { acrescimoPercentual, avaliarTentativa, limiteDaTentativaMs } from "./regras-tempo";

const CHAVE_OPERACAO = /^[a-f0-9]{32}$/;
/** Teto do tempo ativo aceito: uma hora; acima disso o pedido é inválido. */
const TEMPO_ATIVO_MAXIMO_MS = 3_600_000;

/** Tempo da tentativa para o jogo (DIF): base, limite com o acréscimo e expirações seguidas. */
function tempoDaTentativa(tempoBaseSegundos: number | null, expiracoes: number) {
  if (tempoBaseSegundos == null) return null;
  return {
    baseSegundos: tempoBaseSegundos,
    limiteMs: limiteDaTentativaMs(tempoBaseSegundos, expiracoes),
    acrescimoPercentual: acrescimoPercentual(expiracoes),
    expiracoesConsecutivas: expiracoes,
  };
}

/**
 * Trilha em ordem (ticket 15): antes de concluir todas as fases, só a primeira
 * pendente abre; com a trilha concluída, qualquer fase abre para repetir.
 */
export function faseLiberada(numero: number, numeros: readonly number[], concluidas: ReadonlySet<number>) {
  const pendente = [...numeros].sort((a, b) => a - b).find((n) => !concluidas.has(n));
  return pendente === undefined || numero === pendente;
}

@Injectable()
export class ServicoJogos {
  constructor(
    private readonly prisma: ServicoPrisma,
    private readonly autorizacoes: ServicoAutorizacoes,
  ) {}

  async listar(pessoaId: string, usuario: UsuarioAutenticado) {
    const escopo = await this.exigirDesenvolvimento(pessoaId, usuario);
    const [progresso, catalogo] = await Promise.all([
      this.prisma.progressoFaseJogo.findMany({
        where: escopo,
        select: { jogoId: true, fase: true, concluidaEm: true, ultimaAberturaEm: true, melhorEstrelas: true },
      }),
      this.prisma.jogoDigital.findMany({
        where: { ativo: true },
        orderBy: [{ ordemEditorial: "asc" }, { id: "asc" }],
        include: {
          fases: { orderBy: { numero: "asc" } },
        },
      }),
    ]);
    const porFase = new Map(progresso.map((item) => [`${item.jogoId}/${item.fase}`, item]));
    return {
      destaques: selecionarDestaquesJogos(catalogo, progresso),
      jogos: catalogo.map((jogo) => ({
        id: jogo.id,
        nome: jogo.nome,
        descricao: jogo.descricao,
        categoria: jogo.categoria,
        instrucoes: jogo.instrucoes,
        versao: jogo.versao,
        tipoMecanica: jogo.tipoMecanica,
        fases: jogo.fases.map((fase) => {
          const progressoFase = porFase.get(`${jogo.id}/${fase.numero}`);
          const concluidas = new Set(
            jogo.fases.filter((f) => porFase.get(`${jogo.id}/${f.numero}`)?.concluidaEm).map((f) => f.numero),
          );
          return {
            liberada: faseLiberada(fase.numero, jogo.fases.map((f) => f.numero), concluidas),
            numero: fase.numero,
            trilha: fase.trilha,
            titulo: fase.titulo,
            objetivo: fase.objetivo,
            estado: progressoFase?.concluidaEm
              ? "concluida"
              : progressoFase
                ? "experimentada"
                : "nao_explorada",
            // EST-01 a 05: melhor avaliação visual da fase; nula se ainda não houve conclusão avaliada.
            melhorEstrelas: progressoFase?.melhorEstrelas ?? null,
          };
        }),
      })),
    };
  }

  async iniciar(pessoaId: string, jogoId: string, numero: number, usuario: UsuarioAutenticado) {
    const escopo = await this.exigirDesenvolvimento(pessoaId, usuario);
    const { jogo, fase } = await this.exigirFase(jogoId, numero, { exigirAtivo: true });
    await this.exigirFaseLiberada(escopo, jogoId, numero);
    const motor = obterMotor(jogo.tipoMecanica);
    const configuracao = motor.validarConfiguracao(fase.configuracao);
    const identidade = { ...escopo, jogoId, fase: numero };
    const agora = new Date();
    const progresso = await this.prisma.$transaction(async (tx) => {
      await tx.progressoFaseJogo.createMany({
        data: {
          ...identidade,
          primeiraExploracaoEm: agora,
          versaoPrimeiraExploracao: jogo.versao,
          ultimaAberturaEm: agora,
          versaoUltimaAbertura: jogo.versao,
        },
        skipDuplicates: true,
      });
      await tx.progressoFaseJogo.updateMany({
        where: { ...identidade, ultimaAberturaEm: { lt: agora } },
        data: { ultimaAberturaEm: agora, versaoUltimaAbertura: jogo.versao },
      });
      const registro = await tx.progressoFaseJogo.findUniqueOrThrow({
        where: { familiaId_pessoaId_jogoId_fase: identidade },
        select: { expiracoesConsecutivas: true, melhorEstrelas: true },
      });
      if (fase.tempoBaseSegundos != null) {
        // A conclusão desta tentativa é medida contra o limite com que ela abriu.
        await tx.progressoFaseJogo.update({
          where: { familiaId_pessoaId_jogoId_fase: identidade },
          data: { limiteTentativaMs: limiteDaTentativaMs(fase.tempoBaseSegundos, registro.expiracoesConsecutivas) },
        });
      }
      return registro;
    });
    return {
      versao: jogo.versao,
      tipoMecanica: jogo.tipoMecanica,
      conteudo: motor.montarConteudo(configuracao),
      tempo: tempoDaTentativa(fase.tempoBaseSegundos, progresso.expiracoesConsecutivas),
      melhorEstrelas: progresso.melhorEstrelas,
    };
  }

  /**
   * Tempo esgotado (DIF): conta uma expiração seguida desta pessoa nesta fase. A chave da tentativa
   * torna o reenvio inofensivo; reinício manual não chama esta operação.
   */
  async expirar(
    pessoaId: string,
    jogoId: string,
    numero: number,
    usuario: UsuarioAutenticado,
    entrada: { chave?: unknown } | undefined,
  ) {
    const escopo = await this.exigirDesenvolvimento(pessoaId, usuario);
    const { fase } = await this.exigirFase(jogoId, numero, { exigirAtivo: false });
    const chave = entrada?.chave;
    if (typeof chave !== "string" || !CHAVE_OPERACAO.test(chave)) {
      throw new BadRequestException("Tentativa inválida.");
    }
    if (fase.tempoBaseSegundos == null) throw new ConflictException("Esta fase não tem tempo.");
    const identidade = { ...escopo, jogoId, fase: numero };
    return this.prisma.$transaction(async (tx) => {
      // Condição na própria atualização: duas chamadas com a mesma chave contam uma vez.
      await tx.progressoFaseJogo.updateMany({
        where: { ...identidade, OR: [{ chaveUltimaExpiracao: null }, { chaveUltimaExpiracao: { not: chave } }] },
        data: { expiracoesConsecutivas: { increment: 1 }, chaveUltimaExpiracao: chave },
      });
      const atual = await tx.progressoFaseJogo.findUnique({
        where: { familiaId_pessoaId_jogoId_fase: identidade },
        select: { expiracoesConsecutivas: true },
      });
      if (!atual) throw new ConflictException("Comece a fase antes.");
      return tempoDaTentativa(fase.tempoBaseSegundos, atual.expiracoesConsecutivas)!;
    });
  }

  async concluir(
    pessoaId: string,
    jogoId: string,
    numero: number,
    usuario: UsuarioAutenticado,
    entrada: { versao?: unknown; chave?: unknown; tempoAtivoMs?: unknown; usouDica?: unknown } | undefined,
  ) {
    const escopo = await this.exigirDesenvolvimento(pessoaId, usuario);
    const { jogo, fase } = await this.exigirFase(jogoId, numero, { exigirAtivo: false });
    const { versao, chave, tempoAtivoMs, usouDica } = entrada ?? {};
    if (typeof versao !== "number" || !Number.isInteger(versao) || versao < 1
      || typeof chave !== "string" || !CHAVE_OPERACAO.test(chave)) {
      throw new BadRequestException("Confirmação da fase inválida.");
    }
    const comTempo = fase.tempoBaseSegundos != null;
    if (comTempo && (typeof tempoAtivoMs !== "number" || !Number.isInteger(tempoAtivoMs)
      || tempoAtivoMs < 0 || tempoAtivoMs > TEMPO_ATIVO_MAXIMO_MS || typeof usouDica !== "boolean")) {
      throw new BadRequestException("Confirmação da fase inválida.");
    }
    const identidade = { ...escopo, jogoId, fase: numero };
    const where = { familiaId_pessoaId_jogoId_fase: identidade };

    return this.prisma.$transaction(async (tx) => {
      const atual = await tx.progressoFaseJogo.findUnique({ where });
      if (!atual) throw new ConflictException("Comece a fase antes de concluir.");
      // EST-01 a 05: avaliação desta tentativa pelo tempo ativo congelado na conclusão (o reenvio
      // traz o mesmo tempo), contra o limite gravado na abertura. Progresso anterior a esse campo
      // usa o limite das expirações atuais. atalho: a última abertura vale para a pessoa e a fase;
      // duas tentativas abertas em aparelhos diferentes dividem o mesmo limite, e o reenvio tardio de
      // uma repetição com tempo extra, depois de reabrir, pode voltar como tempo esgotado (a primeira
      // conclusão é protegida abaixo). Evoluir com o limite por chave de tentativa se a homologação pedir.
      const estrelas = comTempo
        ? avaliarTentativa({
            tempoBaseSegundos: fase.tempoBaseSegundos!,
            limiteMs: atual.limiteTentativaMs
              ?? limiteDaTentativaMs(fase.tempoBaseSegundos!, atual.expiracoesConsecutivas),
            tempoAtivoMs: tempoAtivoMs as number,
            usouDica: usouDica as boolean,
          })
        : null;
      const reenvioDaPrimeira = atual.concluidaEm != null && atual.chaveConclusao === chave && atual.versaoConclusao === versao;
      if (!reenvioDaPrimeira && (versao !== jogo.versao || atual.versaoUltimaAbertura !== versao)) {
        throw new ConflictException("A fase foi atualizada. Abra a fase novamente para jogar.");
      }
      // Reenvio da primeira conclusão já gravada nunca vira "tempo esgotado": a confirmação tardia
      // devolve o registro, mesmo que uma reabertura tenha trocado o limite gravado.
      if (comTempo && estrelas == null && !reenvioDaPrimeira) {
        throw new ConflictException({
          statusCode: 409,
          message: "O tempo da tentativa acabou. Tente de novo.",
          codigo: "TEMPO_ESGOTADO",
        });
      }

      if (!atual.concluidaEm) {
        // A primeira atualização vence. Inícios e reenvios seguintes preservam este registro.
        await tx.progressoFaseJogo.updateMany({
          where: { ...identidade, concluidaEm: null, versaoUltimaAbertura: versao },
          data: {
            concluidaEm: new Date(),
            versaoConclusao: versao,
            chaveConclusao: chave,
            nomeNaConclusao: jogo.nome,
            categoriaNaConclusao: jogo.categoria,
          },
        });
      }
      if (estrelas != null) {
        // Só sobe: a condição na atualização preserva o maior resultado em reenvio e concorrência.
        await tx.progressoFaseJogo.updateMany({
          where: { ...identidade, OR: [{ melhorEstrelas: null }, { melhorEstrelas: { lt: estrelas } }] },
          data: { melhorEstrelas: estrelas },
        });
        // DIF: a ajuda de tempo vale até o sucesso.
        await tx.progressoFaseJogo.updateMany({
          where: { ...identidade, expiracoesConsecutivas: { gt: 0 } },
          data: { expiracoesConsecutivas: 0 },
        });
      }
      const salvo = await tx.progressoFaseJogo.findUniqueOrThrow({ where });
      if (!salvo.concluidaEm) {
        throw new ConflictException("A fase foi atualizada. Abra a fase novamente para jogar.");
      }
      return { ...this.confirmacao(salvo, chave, versao), estrelas, melhorEstrelas: salvo.melhorEstrelas };
    });
  }

  private async exigirFaseLiberada(
    escopo: { familiaId: string; pessoaId: string },
    jogoId: string,
    numero: number,
  ) {
    const [fases, concluidas] = await Promise.all([
      this.prisma.faseJogoDigital.findMany({ where: { jogoId }, select: { numero: true } }),
      this.prisma.progressoFaseJogo.findMany({
        where: { ...escopo, jogoId, concluidaEm: { not: null } },
        select: { fase: true },
      }),
    ]);
    const numeros = fases.map((f) => f.numero);
    const feitas = new Set(concluidas.map((c) => c.fase));
    if (!faseLiberada(numero, numeros, feitas)) {
      const pendente = [...numeros].sort((a, b) => a - b).find((n) => !feitas.has(n));
      throw new ConflictException({
        statusCode: 409,
        message: `Siga a trilha: conclua a fase ${pendente} antes desta.`,
        codigo: "FASE_BLOQUEADA",
      });
    }
  }

  private confirmacao(registro: ProgressoFaseJogo, chave: string, versao: number) {
    return {
      concluidaEm: registro.concluidaEm,
      versaoConclusao: registro.versaoConclusao,
      primeiraDescoberta: registro.chaveConclusao === chave && registro.versaoConclusao === versao,
    };
  }

  private async exigirFase(
    jogoId: string,
    numero: number,
    opcoes: { exigirAtivo: boolean },
  ) {
    const jogo = await this.prisma.jogoDigital.findFirst({
      where: {
        id: jogoId,
        ...(opcoes.exigirAtivo ? { ativo: true } : {}),
      },
      include: {
        fases: { where: { numero }, take: 1 },
      },
    });
    const fase = jogo?.fases[0];
    if (!jogo || !fase) throw new NotFoundException("Fase não encontrada.");
    obterMotor(jogo.tipoMecanica);
    return { jogo, fase };
  }

  private async exigirDesenvolvimento(pessoaId: string, usuario: UsuarioAutenticado) {
    const familiaId = usuario.pessoa.familiaId;
    const pessoa = await this.prisma.pessoa.findFirst({
      where: { id: pessoaId, familiaId },
      select: { id: true },
    });
    if (!pessoa) throw new NotFoundException("Pessoa não encontrada.");
    const permitido = await this.autorizacoes.podeVerDesenvolvimento(familiaId, pessoa.id, usuario);
    if (!permitido) throw new ForbiddenException("Acesso negado ao desenvolvimento desta pessoa.");
    return { familiaId, pessoaId: pessoa.id };
  }
}
