import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { ServicoPrisma } from "../prisma/servico-prisma";
import type { UsuarioAutenticado } from "../comum/tipos-requisicao";
import {
  CODIGO_LIMITE_SUGESTOES_DIA,
  LIMITE_SUGESTOES_POR_DIA,
  MENSAGEM_CHAVE_OBRIGATORIA,
  MENSAGEM_LIMITE_DIA,
  MENSAGEM_TELA_ORIGEM_INVALIDA,
  MENSAGEM_TEXTO_INVALIDO,
  MENSAGEM_TIPO_INVALIDO,
  MENSAGEM_VERSAO_OBRIGATORIA,
  TEXTO_MAX,
  TEXTO_MIN,
  TIPOS_SUGESTAO_PLATAFORMA,
  type TipoSugestaoPlataforma,
} from "./constantes-sugestoes-plataforma";
import { ehTelaOrigemValida } from "./telas-origem";

export type EntradaSugestaoPlataforma = {
  tipo?: unknown;
  texto?: unknown;
  telaOrigem?: unknown;
  versaoAplicativo?: unknown;
  contatoPermitido?: unknown;
  chaveIdempotencia?: unknown;
};

type SugestaoGravada = {
  id: string;
  tipo: string;
  texto: string;
  telaOrigem: string;
  versaoAplicativo: string;
  contatoPermitido: boolean;
  criadaEm: Date;
};

@Injectable()
export class ServicoSugestoesPlataforma {
  constructor(private readonly prisma: ServicoPrisma) {}

  async enviar(usuario: UsuarioAutenticado, entrada: EntradaSugestaoPlataforma) {
    const tipo = this.validarTipo(entrada.tipo);
    const texto = this.validarTexto(entrada.texto);
    const telaOrigem = this.validarTelaOrigem(entrada.telaOrigem);
    const versaoAplicativo = this.validarVersao(entrada.versaoAplicativo);
    const chaveIdempotencia = this.validarChave(entrada.chaveIdempotencia);
    const contatoPermitido = entrada.contatoPermitido === true;

    const existente = await this.prisma.sugestaoPlataforma.findUnique({
      where: {
        usuarioId_chaveIdempotencia: {
          usuarioId: usuario.id,
          chaveIdempotencia,
        },
      },
    });
    if (existente) {
      return this.projetar(existente, true);
    }

    const inicioDia = inicioDoDiaUtc();
    const enviadasHoje = await this.prisma.sugestaoPlataforma.count({
      where: {
        usuarioId: usuario.id,
        criadaEm: { gte: inicioDia },
      },
    });
    if (enviadasHoje >= LIMITE_SUGESTOES_POR_DIA) {
      throw new ConflictException({
        codigo: CODIGO_LIMITE_SUGESTOES_DIA,
        mensagem: MENSAGEM_LIMITE_DIA,
        message: MENSAGEM_LIMITE_DIA,
      });
    }

    try {
      const criada = await this.prisma.sugestaoPlataforma.create({
        data: {
          tipo,
          texto,
          telaOrigem,
          versaoAplicativo,
          contatoPermitido,
          chaveIdempotencia,
          usuarioId: usuario.id,
        },
      });
      return this.projetar(criada, false);
    } catch (erro) {
      if (
        erro instanceof Prisma.PrismaClientKnownRequestError &&
        erro.code === "P2002"
      ) {
        const repetida = await this.prisma.sugestaoPlataforma.findUnique({
          where: {
            usuarioId_chaveIdempotencia: {
              usuarioId: usuario.id,
              chaveIdempotencia,
            },
          },
        });
        if (repetida) return this.projetar(repetida, true);
      }
      throw erro;
    }
  }

  private projetar(registro: SugestaoGravada, idempotente: boolean) {
    return {
      id: registro.id,
      tipo: registro.tipo,
      texto: registro.texto,
      telaOrigem: registro.telaOrigem,
      versaoAplicativo: registro.versaoAplicativo,
      contatoPermitido: registro.contatoPermitido,
      criadaEm: registro.criadaEm.toISOString(),
      idempotente,
      mensagem: "Obrigado! Sua sugestão foi enviada.",
    };
  }

  private validarTipo(valor: unknown): TipoSugestaoPlataforma {
    if (
      typeof valor !== "string" ||
      !(TIPOS_SUGESTAO_PLATAFORMA as readonly string[]).includes(valor)
    ) {
      throw new BadRequestException({
        campo: "tipo",
        mensagem: MENSAGEM_TIPO_INVALIDO,
        message: MENSAGEM_TIPO_INVALIDO,
      });
    }
    return valor as TipoSugestaoPlataforma;
  }

  private validarTexto(valor: unknown): string {
    if (typeof valor !== "string") {
      throw new BadRequestException({
        campo: "texto",
        mensagem: MENSAGEM_TEXTO_INVALIDO,
        message: MENSAGEM_TEXTO_INVALIDO,
      });
    }
    const texto = valor.trim();
    if (texto.length < TEXTO_MIN || texto.length > TEXTO_MAX) {
      throw new BadRequestException({
        campo: "texto",
        mensagem: MENSAGEM_TEXTO_INVALIDO,
        message: MENSAGEM_TEXTO_INVALIDO,
      });
    }
    return texto;
  }

  private validarTelaOrigem(valor: unknown): string {
    if (typeof valor !== "string" || !ehTelaOrigemValida(valor)) {
      throw new BadRequestException({
        campo: "telaOrigem",
        mensagem: MENSAGEM_TELA_ORIGEM_INVALIDA,
        message: MENSAGEM_TELA_ORIGEM_INVALIDA,
      });
    }
    return valor;
  }

  private validarVersao(valor: unknown): string {
    if (typeof valor !== "string" || !valor.trim()) {
      throw new BadRequestException({
        campo: "versaoAplicativo",
        mensagem: MENSAGEM_VERSAO_OBRIGATORIA,
        message: MENSAGEM_VERSAO_OBRIGATORIA,
      });
    }
    return valor.trim().slice(0, 64);
  }

  private validarChave(valor: unknown): string {
    if (typeof valor !== "string" || !valor.trim()) {
      throw new BadRequestException({
        campo: "chaveIdempotencia",
        mensagem: MENSAGEM_CHAVE_OBRIGATORIA,
        message: MENSAGEM_CHAVE_OBRIGATORIA,
      });
    }
    return valor.trim().slice(0, 128);
  }
}

function inicioDoDiaUtc(ref = new Date()): Date {
  return new Date(
    Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate()),
  );
}
