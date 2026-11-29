import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { GuardaSessao } from "../auth/guarda-sessao";
import type { RequisicaoComUsuario } from "../comum/tipos-requisicao";
import {
  ServicoSugestoesPlataforma,
  type EntradaSugestaoPlataforma,
} from "./servico-sugestoes-plataforma";

@Controller("sugestoes-plataforma")
export class ControladorSugestoesPlataforma {
  constructor(private readonly servico: ServicoSugestoesPlataforma) {}

  @Post()
  @UseGuards(GuardaSessao)
  async enviar(
    @Req() requisicao: Request & RequisicaoComUsuario,
    @Body() corpo: EntradaSugestaoPlataforma,
  ) {
    return this.servico.enviar(requisicao.usuario!, corpo);
  }
}
