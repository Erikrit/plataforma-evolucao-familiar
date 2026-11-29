import { Module } from "@nestjs/common";
import { ModuloAuth } from "./auth/modulo-auth";
import { ModuloAutorizacoes } from "./autorizacoes/modulo-autorizacoes";
import { ModuloAnexos } from "./anexos/modulo-anexos";
import { ModuloConvites } from "./convites/modulo-convites";
import { ModuloCuidados } from "./cuidados/modulo-cuidados";
import { ModuloDesenvolvimento } from "./desenvolvimento/modulo-desenvolvimento";
import { ModuloFamilias } from "./familias/modulo-familias";
import { ModuloPessoas } from "./pessoas/modulo-pessoas";
import { ModuloPrisma } from "./prisma/modulo-prisma";
import { ModuloSaude } from "./saude/modulo-saude";
import { ModuloSugestoesPlataforma } from "./sugestoes-plataforma/modulo-sugestoes-plataforma";
import { ModuloOperacao } from "./operacao/modulo-operacao";

@Module({
  imports: [
    ModuloPrisma,
    ModuloSaude,
    ModuloAuth,
    ModuloFamilias,
    ModuloAutorizacoes,
    ModuloPessoas,
    ModuloConvites,
    ModuloAnexos,
    ModuloCuidados,
    ModuloDesenvolvimento,
    ModuloSugestoesPlataforma,
    ModuloOperacao,
  ],
})
export class ModuloApp {}


