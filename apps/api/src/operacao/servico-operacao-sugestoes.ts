import { BadRequestException, Injectable } from "@nestjs/common";
import { ServicoPrisma } from "../prisma/servico-prisma";
import {
  TIPOS_SUGESTAO_PLATAFORMA,
  type TipoSugestaoPlataforma,
} from "../sugestoes-plataforma/constantes-sugestoes-plataforma";
import { POR_PAGINA_MAX, POR_PAGINA_PADRAO } from "./constantes-operacao";

export type ItemSugestaoOperacao = {
  id: string;
  tipo: string;
  texto: string;
  telaOrigem: string;
  versaoAplicativo: string;
  criadaEm: string;
  email?: string;
};

@Injectable()
export class ServicoOperacaoSugestoes {
  constructor(private readonly prisma: ServicoPrisma) {}

  async listar(consulta: {
    tipo?: string;
    pagina?: string;
    porPagina?: string;
  }) {
    const tipo = this.validarTipoOpcional(consulta.tipo);
    const pagina = this.validarInteiroPositivo(consulta.pagina, 1, "pagina");
    const porPagina = this.validarInteiroPositivo(
      consulta.porPagina,
      POR_PAGINA_PADRAO,
      "porPagina",
      POR_PAGINA_MAX,
    );

    const where = tipo ? { tipo } : {};
    const [total, registros] = await Promise.all([
      this.prisma.sugestaoPlataforma.count({ where }),
      this.prisma.sugestaoPlataforma.findMany({
        where,
        orderBy: { criadaEm: "desc" },
        skip: (pagina - 1) * porPagina,
        take: porPagina,
        select: {
          id: true,
          tipo: true,
          texto: true,
          telaOrigem: true,
          versaoAplicativo: true,
          criadaEm: true,
          contatoPermitido: true,
          usuario: { select: { email: true } },
        },
      }),
    ]);

    const itens: ItemSugestaoOperacao[] = registros.map((registro) => {
      const item: ItemSugestaoOperacao = {
        id: registro.id,
        tipo: registro.tipo,
        texto: registro.texto,
        telaOrigem: registro.telaOrigem,
        versaoAplicativo: registro.versaoAplicativo,
        criadaEm: registro.criadaEm.toISOString(),
      };
      if (registro.contatoPermitido) {
        item.email = registro.usuario.email;
      }
      return item;
    });

    return { itens, pagina, porPagina, total };
  }

  private validarTipoOpcional(
    valor: string | undefined,
  ): TipoSugestaoPlataforma | undefined {
    if (valor == null || valor === "") return undefined;
    if (!(TIPOS_SUGESTAO_PLATAFORMA as readonly string[]).includes(valor)) {
      throw new BadRequestException("Tipo inválido.");
    }
    return valor as TipoSugestaoPlataforma;
  }

  private validarInteiroPositivo(
    valor: string | undefined,
    padrao: number,
    campo: string,
    maximo?: number,
  ): number {
    if (valor == null || valor === "") return padrao;
    const n = Number(valor);
    if (!Number.isInteger(n) || n < 1 || (maximo != null && n > maximo)) {
      throw new BadRequestException(`${campo} inválido.`);
    }
    return n;
  }
}
