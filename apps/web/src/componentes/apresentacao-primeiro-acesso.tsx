"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { CartaoSecao, IconeGrande } from "@/componentes/familia-viva";
import {
  telasDaApresentacao,
  type IconeApresentacao,
  type PerfilExperienciaUi,
} from "@/lib/conteudo-apresentacao";

/** Desenho do ícone grande de cada tela (traço do vocabulário Família Viva). */
const DESENHO_ICONE: Record<IconeApresentacao, ReactNode> = {
  familia: (
    <>
      <path d="M3 11 12 4l9 7" />
      <path d="M5 10v10h14V10" />
      <path d="M12 17s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4Z" />
    </>
  ),
  pessoas: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.5 14.2A5 5 0 0 1 21 19" />
    </>
  ),
  convite: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  areas: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  cuidar: <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z" />,
  historico: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  combinado: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
};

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

      <CartaoSecao
        padding="lg"
        onPointerDown={aoPointerDown}
        onPointerUp={aoPointerUp}
        style={{ touchAction: "pan-y" }}
      >
        <Stack gap="sm">
          <IconeGrande>{DESENHO_ICONE[tela.icone]}</IconeGrande>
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
      </CartaoSecao>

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
