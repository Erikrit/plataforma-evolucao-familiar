-- V2-PALCO 05, fatia 1 (DIF-01 a 10, EST-01 a 05): tempo-base editorial por fase,
-- melhor avaliação visual e expirações consecutivas por pessoa e fase.
-- Só acrescenta colunas: fases concluídas antes desta migração ficam sem avaliação
-- (melhor_estrelas nulo) até a próxima conclusão, que preserva a data da primeira.
ALTER TABLE "fase_jogo_digital" ADD COLUMN "tempo_base_segundos" INTEGER;

ALTER TABLE "progresso_fase_jogo" ADD COLUMN "melhor_estrelas" INTEGER;
ALTER TABLE "progresso_fase_jogo" ADD COLUMN "expiracoes_consecutivas" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "progresso_fase_jogo" ADD COLUMN "chave_ultima_expiracao" TEXT;
-- Limite da tentativa aberta: zerar a ajuda no sucesso não encurta o reenvio da mesma conclusão.
ALTER TABLE "progresso_fase_jogo" ADD COLUMN "limite_tentativa_ms" INTEGER;
