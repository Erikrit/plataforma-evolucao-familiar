"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Button, Group, Stack, Text, Title } from "@mantine/core";
import {
  telasDaApresentacao,
  type PerfilExperienciaUi,
} from "@/lib/conteudo-apresentacao";

type Props = {
  perfil: PerfilExperienciaUi | string;
  /** Se true, chama onConcluir (gravação); se false, só navega (reabrir). */
  deveRegistrar: boolean;
  onConcluir: () => Promise<void> | void;
  onSairSemRegistrar: () => void;
};

export function ApresentacaoPrimeiroAcesso({
  perfil,
  deveRegistrar,
  onConcluir,
  onSairSemRegistrar,
}: Props) {
  const telas = telasDaApresentacao(perfil);
  const total = telas.length;
  const [indice, setIndice] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const toqueInicioX = useRef<number | null>(null);

  const tela = telas[indice] ?? telas[0];
  const ultima = indice >= total - 1;
  const posicao = `${indice + 1} de ${total}`;

  useEffect(() => {
    tituloRef.current?.focus();
  }, [indice]);

  async function finalizar() {
    if (enviando) return;
    setEnviando(true);
    try {
      if (deveRegistrar) {
        try {
          await onConcluir();
        } catch {
          // LAN-APR-03: falha ao gravar não bloqueia a entrada.
        }
      }
      onSairSemRegistrar();
    } finally {
      setEnviando(false);
    }
  }

  function anterior() {
    setIndice((i) => Math.max(0, i - 1));
  }

  function proximo() {
    if (ultima) {
      void finalizar();
      return;
    }
    setIndice((i) => Math.min(total - 1, i + 1));
  }

  function aoTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      anterior();
    } else if (evento.key === "ArrowRight") {
      evento.preventDefault();
      proximo();
    }
  }

  function aoPointerDown(evento: ReactPointerEvent<HTMLDivElement>) {
    toqueInicioX.current = evento.clientX;
  }

  function aoPointerUp(evento: ReactPointerEvent<HTMLDivElement>) {
    const inicio = toqueInicioX.current;
    toqueInicioX.current = null;
    if (inicio == null) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const delta = evento.clientX - inicio;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) proximo();
    else anterior();
  }

  return (
    <Stack
      gap="lg"
      maw={420}
      mx="auto"
      w="100%"
      px="md"
      py="xl"
      style={{ overflowX: "hidden", maxWidth: "100%" }}
      onKeyDown={aoTeclado}
      tabIndex={-1}
    >
      <Text size="sm" c="dimmed" aria-live="polite">
        {posicao}
      </Text>

      <div
        onPointerDown={aoPointerDown}
        onPointerUp={aoPointerUp}
        style={{ touchAction: "pan-y" }}
      >
        <Stack gap="sm">
          <Title
            order={1}
            ref={tituloRef}
            tabIndex={-1}
            style={{ outline: "none" }}
          >
            {tela.titulo}
          </Title>
          <Text size="md" component="p">
            {tela.texto}
          </Text>
        </Stack>
      </div>

      <Group grow preventGrowOverflow={false} wrap="wrap">
        <Button
          variant="default"
          onClick={anterior}
          disabled={indice === 0 || enviando}
        >
          Anterior
        </Button>
        <Button onClick={proximo} loading={enviando}>
          {ultima ? "Começar" : "Próximo"}
        </Button>
        <Button
          variant="subtle"
          onClick={() => void finalizar()}
          disabled={enviando}
        >
          Pular
        </Button>
      </Group>
    </Stack>
  );
}
