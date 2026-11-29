import { Module } from "@nestjs/common";
import { ModuloAuth } from "../auth/modulo-auth";
import { ModuloPrisma } from "../prisma/modulo-prisma";
import { ControladorOperacao } from "./controlador-operacao";
import { GuardaOperador } from "./guarda-operador";
import { ServicoOperacaoSugestoes } from "./servico-operacao-sugestoes";

@Module({
  imports: [ModuloPrisma, ModuloAuth],
  controllers: [ControladorOperacao],
  providers: [ServicoOperacaoSugestoes, GuardaOperador],
})
export class ModuloOperacao {}
