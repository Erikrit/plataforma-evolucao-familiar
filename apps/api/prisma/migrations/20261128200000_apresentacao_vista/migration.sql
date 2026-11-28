-- LAN-APR: registro na conta de quando a apresentação do primeiro acesso foi vista.
ALTER TABLE "usuario" ADD COLUMN "apresentacao_vista_em" TIMESTAMP(3);
