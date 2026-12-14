"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Modal, Stack } from "@mantine/core";
import { BotaoHud } from "./hud-palco";
import { useCamadaDoPalco } from "./palco-partida";
import estilos from "./jogos.module.css";

type Props = {
  aberta: boolean;
  aoContinuar: () => void;
  aoRecomecar?: () => void;
  aoVerTrilha?: () => void;
  aoComoJogar?: () => void;
  comoJogarAberto?: boolean;
  textoComoJogar?: ReactNode;
  saida?: string | null;
};

/**
 * Pausa no padrão Sudoku/partida (HOM-08E-01/02): overlay escuro na camada do palco,
 * botões empilhados; Ver trilha fecha o painel antes de abrir o mapa.
 */
export function ModalPausaPalco({
  aberta,
  aoContinuar,
  aoRecomecar,
  aoVerTrilha,
  aoComoJogar,
  comoJogarAberto,
  textoComoJogar,
  saida,
}: Props) {
  const camada = useCamadaDoPalco();

  function verTrilha() {
    aoContinuar();
    aoVerTrilha?.();
  }

  return (
    <Modal.Root
      opened={aberta}
      onClose={aoContinuar}
      centered
      size="sm"
      portalProps={camada}
      transitionProps={{ transition: "pop", duration: 150 }}
    >
      <Modal.Overlay backgroundOpacity={0.6} />
      <Modal.Content className={estilos.balaoDica}>
        <Modal.Body p={0}>
          <Modal.Title className={estilos.tituloBalao}>Pausa</Modal.Title>
          {comoJogarAberto && textoComoJogar ? (
            <div className={estilos.textoBalao}>{textoComoJogar}</div>
          ) : null}
          <Stack gap="xs" mt="sm">
            <BotaoHud principal icone="continuar" onClick={aoContinuar}>
              Continuar
            </BotaoHud>
            {aoComoJogar ? (
              <BotaoHud icone="dica" onClick={aoComoJogar}>
                Como jogar
              </BotaoHud>
            ) : null}
            {aoVerTrilha ? (
              <BotaoHud icone="fases" onClick={verTrilha}>
                Ver trilha
              </BotaoHud>
            ) : null}
            {aoRecomecar ? (
              <BotaoHud icone="recomecar" onClick={aoRecomecar}>
                Recomeçar
              </BotaoHud>
            ) : null}
            {saida ? (
              <Link href={saida} className={estilos.linkPausa}>
                Sair
              </Link>
            ) : null}
          </Stack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
}
