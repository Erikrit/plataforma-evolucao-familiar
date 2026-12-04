-- M01 §18: desativar pessoa sem apagar dados; criador da família explícito.
ALTER TABLE "pessoa" ADD COLUMN "desativada_em" TIMESTAMP(3);

ALTER TABLE "familia" ADD COLUMN "criador_pessoa_id" TEXT;

-- Famílias existentes: o criador é quem recebeu primeiro a administração da
-- família no cadastro (desempate pela conta mais antiga).
UPDATE "familia" AS f
SET "criador_pessoa_id" = (
  SELECT u."pessoa_id"
  FROM "autorizacao" AS a
  JOIN "usuario" AS u ON u."id" = a."usuario_id"
  JOIN "pessoa" AS p ON p."id" = u."pessoa_id"
  WHERE a."familia_id" = f."id"
    AND p."familia_id" = f."id"
    AND a."responsabilidade" = 'administrador'
    AND a."pessoa_alvo_id" IS NULL
  ORDER BY a."concedida_em" ASC, u."criado_em" ASC, u."id" ASC
  LIMIT 1
);

-- CreateIndex
CREATE UNIQUE INDEX "familia_criador_pessoa_id_key" ON "familia"("criador_pessoa_id");

-- AddForeignKey
ALTER TABLE "familia" ADD CONSTRAINT "familia_criador_pessoa_id_fkey" FOREIGN KEY ("criador_pessoa_id") REFERENCES "pessoa"("id") ON DELETE SET NULL ON UPDATE CASCADE;
