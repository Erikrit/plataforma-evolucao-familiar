-- FUN-11 / M01 §17.2: sugestões para a plataforma (nome distinto de sugestao_desafio_pessoa).
CREATE TABLE "sugestao_plataforma" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "tela_origem" TEXT NOT NULL,
    "versao_aplicativo" TEXT NOT NULL,
    "contato_permitido" BOOLEAN NOT NULL DEFAULT false,
    "chave_idempotencia" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "criada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sugestao_plataforma_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "sugestao_plataforma_usuario_id_chave_idempotencia_key" ON "sugestao_plataforma"("usuario_id", "chave_idempotencia");

CREATE INDEX "sugestao_plataforma_usuario_id_criada_em_idx" ON "sugestao_plataforma"("usuario_id", "criada_em");

ALTER TABLE "sugestao_plataforma" ADD CONSTRAINT "sugestao_plataforma_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
