"use client";

import { useEffect, useId, useRef } from "react";
import { Button, Drawer, Modal, Stack, Text, Title } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import type { ErroValidacaoCuidados } from "@/lib/erro-validacao-cuidados";

type Props = {
  erro: ErroValidacaoCuidados | null;
  onFechar: () => void;
};

function focarCampo(campoId?: string) {
  if (!campoId || typeof document === "undefined") return;
  const alvo = document.getElementById(campoId);
  if (!alvo) return;
  alvo.focus();
  if (typeof alvo.scrollIntoView === "function") {
    alvo.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

/**
 * Pop-up de validação (Guia §5 / CUI-V2-01, CUI-V2-ACE-05):
 * Drawer no celular, Modal no desktop; alertdialog com foco preso.
 */
export function ErroValidacaoPopup({ erro, onFechar }: Props) {
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);
  const tituloId = useId();
  const descricaoId = useId();
  const botaoRef = useRef<HTMLButtonElement>(null);
  const origemRef = useRef<HTMLElement | null>(null);
  const aberto = Boolean(erro);

  useEffect(() => {
    if (!aberto) return;
    // Quem abriu o pop-up recebe o foco de volta quando o erro não aponta um campo.
    if (document.activeElement instanceof HTMLElement && document.activeElement !== botaoRef.current) {
      origemRef.current = document.activeElement;
    }
    const timer = window.setTimeout(() => botaoRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [aberto, erro?.titulo, erro?.texto]);

  function fechar() {
    const campo = erro?.campo;
    onFechar();
    window.setTimeout(() => {
      if (campo) focarCampo(campo);
      else origemRef.current?.focus();
    }, 0);
  }

  const corpo = erro ? (
    <Stack gap="sm">
      <Title order={2} id={tituloId} size="h3">
        {erro.titulo}
      </Title>
      <Text id={descricaoId} size="sm">
        {erro.texto}
      </Text>
      {erro.dica ? (
        <Text size="sm" c="dimmed">
          {erro.dica}
        </Text>
      ) : null}
      <Button ref={botaoRef} onClick={fechar}>
        Entendi
      </Button>
    </Stack>
  ) : null;

  const propsA11y = {
    // O foco vai ao campo a corrigir (focarCampo), não ao botão que abriu o pop-up (ticket 16, R2).
    returnFocus: false,
    role: "alertdialog" as const,
    "aria-modal": true,
    "aria-labelledby": tituloId,
    "aria-describedby": descricaoId,
  };

  if (ehCelular) {
    return (
      <Drawer
        opened={aberto}
        onClose={fechar}
        position="bottom"
        withCloseButton={false}
        padding="md"
        size="auto"
        {...propsA11y}
      >
        {corpo}
      </Drawer>
    );
  }

  return (
    <Modal
      opened={aberto}
      onClose={fechar}
      withCloseButton={false}
      centered
      padding="md"
      {...propsA11y}
    >
      {corpo}
    </Modal>
  );
}
