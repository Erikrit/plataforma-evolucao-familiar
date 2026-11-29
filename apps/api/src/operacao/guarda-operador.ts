import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Request } from "express";
import type { RequisicaoComUsuario } from "../comum/tipos-requisicao";
import { ehEmailOperador } from "./emails-operadores";

/**
 * Depois da GuardaSessao. Quem não é operador vê 404 (rota inexistente).
 * Lista lida a cada requisição de PEF_OPERADORES_EMAILS (ADR-019).
 */
@Injectable()
export class GuardaOperador implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const requisicao = contexto
      .switchToHttp()
      .getRequest<Request & RequisicaoComUsuario>();
    const email = requisicao.usuario?.email;
    if (!ehEmailOperador(email)) {
      throw new NotFoundException("Não encontrada.");
    }
    return true;
  }
}
