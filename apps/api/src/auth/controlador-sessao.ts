import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { NOME_COOKIE_SESSAO, ServicoSessao } from "./servico-sessao";
import { extrairToken, GuardaSessao } from "./guarda-sessao";
import type { RequisicaoComUsuario } from "../comum/tipos-requisicao";
import { ehEmailOperador } from "../operacao/emails-operadores";

type CorpoEntrada = {
  email?: string;
  senha?: string;
  familiaSlug?: string;
};

@Controller()
export class ControladorSessao {
  constructor(private readonly sessoes: ServicoSessao) {}

  @Get("familias/contexto/:slug")
  async contextoFamilia(@Param("slug") slug: string) {
    return this.sessoes.obterFamiliaPorSlug(slug);
  }

  @Post("sessoes")
  async entrar(
    @Body() corpo: CorpoEntrada,
    @Res({ passthrough: true }) resposta: Response,
  ) {
    const email = (corpo.email ?? "").trim();
    const senha = corpo.senha ?? "";
    const familiaSlug = (corpo.familiaSlug ?? "").trim();
    if (!familiaSlug) {
      throw new BadRequestException(
        "Informe o endereço da família para entrar.",
      );
    }
    const sessao = await this.sessoes.entrar(email, senha, familiaSlug);
    this.definirCookieSessao(resposta, sessao.token, sessao.expiraEm);
    return sessao;
  }

  @Delete("sessoes")
  async sair(
    @Req() requisicao: Request,
    @Res({ passthrough: true }) resposta: Response,
  ) {
    const resultado = await this.sessoes.sair(extrairToken(requisicao));
    this.limparCookieSessao(resposta);
    return resultado;
  }

  @Get("me")
  @UseGuards(GuardaSessao)
  async eu(@Req() requisicao: Request & RequisicaoComUsuario) {
    const usuario = requisicao.usuario!;
    const [familia, apresentacao] = await Promise.all([
      this.sessoes.obterFamiliaPorId(usuario.pessoa.familiaId),
      this.sessoes.obterApresentacaoDaConta(usuario.id),
    ]);
    return {
      id: usuario.id,
      email: usuario.email,
      pessoa: {
        id: usuario.pessoa.id,
        nome: usuario.pessoa.nome,
        familiaId: usuario.pessoa.familiaId,
      },
      familia: {
        id: familia.id,
        nome: familia.nome,
        slug: familia.slug,
      },
      autenticacao: "sessao_mvp",
      apresentacaoPendente: apresentacao.apresentacaoPendente,
      perfilExperiencia: apresentacao.perfilExperiencia,
      /** Dica de interface (ADR-019); a guarda do servidor decide o acesso. */
      operador: ehEmailOperador(usuario.email),
    };
  }

  @Post("me/apresentacao")
  @UseGuards(GuardaSessao)
  async registrarApresentacao(
    @Req() requisicao: Request & RequisicaoComUsuario,
  ) {
    const usuario = requisicao.usuario!;
    return this.sessoes.registrarApresentacaoVista(usuario.id);
  }

  private opcoesCookieSessao(): {
    httpOnly: true;
    sameSite: "lax";
    secure: boolean;
    path: "/";
  } {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
      path: "/",
    };
  }

  private definirCookieSessao(
    resposta: Response,
    token: string,
    expiraEmIso: string,
  ) {
    resposta.cookie(NOME_COOKIE_SESSAO, token, {
      ...this.opcoesCookieSessao(),
      expires: new Date(expiraEmIso),
    });
  }

  private limparCookieSessao(resposta: Response) {
    resposta.clearCookie(NOME_COOKIE_SESSAO, this.opcoesCookieSessao());
  }
}
