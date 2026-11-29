import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { GuardaSessao } from "../auth/guarda-sessao";
import { GuardaOperador } from "./guarda-operador";
import { ServicoOperacaoSugestoes } from "./servico-operacao-sugestoes";

@Controller("operacao")
export class ControladorOperacao {
  constructor(private readonly servico: ServicoOperacaoSugestoes) {}

  @Get("sugestoes-plataforma")
  @UseGuards(GuardaSessao, GuardaOperador)
  async listarSugestoes(
    @Query("tipo") tipo?: string,
    @Query("pagina") pagina?: string,
    @Query("porPagina") porPagina?: string,
  ) {
    return this.servico.listar({ tipo, pagina, porPagina });
  }
}
