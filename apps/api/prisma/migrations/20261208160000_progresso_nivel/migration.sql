-- REJ-03 A: progresso e melhor avaliação por pessoa, jogo, fase e nível.
-- Progresso existente permanece como Fácil, sem duplicar linhas.

ALTER TABLE "progresso_fase_jogo" ADD COLUMN "nivel" TEXT NOT NULL DEFAULT 'facil';
ALTER TABLE "progresso_fase_jogo" ADD COLUMN "ultima_variante_indice" INTEGER;

ALTER TABLE "progresso_fase_jogo" DROP CONSTRAINT "progresso_fase_jogo_pkey";
ALTER TABLE "progresso_fase_jogo" ADD CONSTRAINT "progresso_fase_jogo_pkey"
  PRIMARY KEY ("familia_id", "pessoa_id", "jogo_id", "fase", "nivel");
