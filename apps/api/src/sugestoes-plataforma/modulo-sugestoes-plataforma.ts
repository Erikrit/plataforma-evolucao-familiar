import { Module } from "@nestjs/common";
import { ModuloAuth } from "../auth/modulo-auth";
import { ModuloPrisma } from "../prisma/modulo-prisma";
import { ControladorSugestoesPlataforma } from "./controlador-sugestoes-plataforma";
import { ServicoSugestoesPlataforma } from "./servico-sugestoes-plataforma";

@Module({
  imports: [ModuloPrisma, ModuloAuth],
  controllers: [ControladorSugestoesPlataforma],
  providers: [ServicoSugestoesPlataforma],
  exports: [ServicoSugestoesPlataforma],
})
export class ModuloSugestoesPlataforma {}
