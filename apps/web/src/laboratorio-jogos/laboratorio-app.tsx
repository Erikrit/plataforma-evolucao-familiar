"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { ProvedorDesenvolvimentoLab } from "@/componentes/contexto-desenvolvimento";
import { PartidaJogo } from "@/componentes/desenvolvimento/jogos/partida-jogo";
import { PalcoPartida } from "@/componentes/desenvolvimento/jogos/palco-partida";
import type { NivelJogo } from "@/lib/api";
import { criarClienteMemoria } from "./cliente-memoria";
import type { AmostraLab, PacoteLab } from "./tipos";

const RETORNO = "/laboratorio/jogos";

function chaveAmostra(nivel: string, fase: number, variante: number) {
  return `${nivel}:${fase}:${variante}`;
}

function lerNumero(valor: string | null, padrao: number) {
  if (valor == null || valor === "") return padrao;
  const n = Number(valor);
  return Number.isInteger(n) ? n : padrao;
}

export function LaboratorioJogosApp() {
  const busca = useSearchParams();
  const router = useRouter();
  const [pacote, setPacote] = useState<PacoteLab | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  /** 14u/14x: a barra cobria o canto do tabuleiro e o botão Dica; recolhida, fica só o botão "Lab". */
  const [barraRecolhida, setBarraRecolhida] = useState(false);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const resposta = await fetch("/laboratorio/jogos/amostras", { cache: "no-store" });
        if (!resposta.ok) {
          throw new Error(
            resposta.status === 404
              ? "Laboratório desligado neste build."
              : `Amostras indisponíveis (HTTP ${resposta.status}).`,
          );
        }
        const corpo = (await resposta.json()) as PacoteLab;
        if (!cancelado) setPacote(corpo);
      } catch (e) {
        if (!cancelado) setErro(e instanceof Error ? e.message : "Falha ao carregar amostras.");
      }
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  const jogoId = busca.get("jogo");
  const nivel = (busca.get("nivel") ?? "facil") as NivelJogo;
  const fase = lerNumero(busca.get("fase"), 1);
  const variante = lerNumero(busca.get("variante"), 0);

  const amostra: AmostraLab | null = useMemo(() => {
    if (!pacote || !jogoId) return null;
    const jogo = pacote.jogos.find((item) => item.id === jogoId);
    if (!jogo) return null;
    return jogo.amostras[chaveAmostra(nivel, fase, variante)] ?? null;
  }, [pacote, jogoId, nivel, fase, variante]);

  const cliente = useMemo(
    () => (amostra ? criarClienteMemoria(amostra.inicio) : null),
    [amostra],
  );

  const hrefFase = useCallback(
    (numero: number, nivelAlvo: NivelJogo) => {
      const q = new URLSearchParams({
        jogo: jogoId ?? "",
        nivel: nivelAlvo,
        fase: String(numero),
        variante: String(variante),
      });
      return `${RETORNO}?${q.toString()}`;
    },
    [jogoId, variante],
  );

  const avancarAmostra = useCallback(() => {
    if (!pacote || !jogoId) return;
    const jogo = pacote.jogos.find((item) => item.id === jogoId);
    if (!jogo) return;
    const atual = jogo.indice.findIndex(
      (item) => item.nivel === nivel && item.fase === fase,
    );
    const proxima = jogo.indice[atual + 1] ?? jogo.indice[0];
    if (!proxima) return;
    const q = new URLSearchParams({
      jogo: proxima.jogoId,
      nivel: proxima.nivel,
      fase: String(proxima.fase),
      variante: String(variante),
    });
    router.push(`${RETORNO}?${q.toString()}`);
  }, [pacote, jogoId, nivel, fase, variante, router]);

  const alternarVariante = useCallback(() => {
    if (!jogoId) return;
    const q = new URLSearchParams({
      jogo: jogoId,
      nivel,
      fase: String(fase),
      variante: String(variante === 0 ? 1 : 0),
    });
    router.push(`${RETORNO}?${q.toString()}`);
  }, [jogoId, nivel, fase, variante, router]);

  if (erro) {
    return (
      <Stack p="md" gap="sm" data-lab-jogos="erro">
        <Title order={2}>Laboratório de jogos</Title>
        <Text>{erro}</Text>
        <Text size="sm" c="dimmed">
          Use `npm run lab:jogos -w @pef/web` com o dist isolado.
        </Text>
      </Stack>
    );
  }

  if (!pacote) {
    return (
      <Stack p="md" data-lab-jogos="carregando">
        <Text>Preparando amostras…</Text>
      </Stack>
    );
  }

  if (jogoId && amostra && cliente) {
    return (
      <ProvedorDesenvolvimentoLab caminho={RETORNO}>
        <PalcoPartida destino={RETORNO} preservarConsulta={false}>
          {/* Filho flex da `.area` do palco — sem position:fixed, senão a moldura Pixi colapsa. */}
          <div
            data-lab-jogos="partida"
            data-lab-marca={pacote.marca}
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              minHeight: 0,
              height: "100%",
              width: "100%",
            }}
          >
            <PartidaJogo
              key={`${jogoId}-${nivel}-${fase}-${variante}`}
              jogo={amostra.jogo}
              fase={amostra.fase}
              nivel={nivel}
              retorno={RETORNO}
              clientePartida={cliente}
              hrefFase={hrefFase}
            />
          </div>
        </PalcoPartida>
        <Group
          gap="xs"
          p={4}
          data-lab-barra
          style={{
            position: "fixed",
            zIndex: 50,
            right: 8,
            // Recolhida, sobe para não cobrir o botão Dica (14v).
            bottom: barraRecolhida ? 72 : 8,
            maxWidth: "min(240px, 40vw)",
            flexWrap: "wrap",
            justifyContent: "flex-end",
            pointerEvents: "none",
            background: "color-mix(in srgb, canvas 85%, transparent)",
            borderRadius: 8,
          }}
        >
          <Button
            size="compact-sm"
            variant="subtle"
            onClick={() => setBarraRecolhida((recolhida) => !recolhida)}
            aria-expanded={!barraRecolhida}
            data-lab-recolher
            style={{ pointerEvents: "auto" }}
          >
            {barraRecolhida ? "Lab" : "Recolher"}
          </Button>
          {barraRecolhida ? null : (
            <>
              <Button
                component={Link}
                href={RETORNO}
                size="compact-sm"
                variant="light"
                style={{ pointerEvents: "auto" }}
              >
                Índice
              </Button>
              <Button
                size="compact-sm"
                variant="light"
                onClick={avancarAmostra}
                style={{ pointerEvents: "auto" }}
              >
                Próxima amostra
              </Button>
              <Button
                size="compact-sm"
                variant="light"
                onClick={alternarVariante}
                data-lab-variante
                style={{ pointerEvents: "auto" }}
              >
                Variante {variante === 0 ? "1" : "0"}
              </Button>
              <Text size="xs" c="dimmed">
                {amostra.jogo.nome} · {nivel} · F{fase} · v{variante}
              </Text>
            </>
          )}
        </Group>
      </ProvedorDesenvolvimentoLab>
    );
  }

  if (jogoId && !amostra) {
    return (
      <Stack p="md" gap="sm" data-lab-jogos="amostra-ausente">
        <Title order={2}>Amostra não encontrada</Title>
        <Text>
          {jogoId} / {nivel} / F{fase} / v{variante}
        </Text>
        <Button component={Link} href={RETORNO}>
          Voltar ao índice
        </Button>
      </Stack>
    );
  }

  return (
    <Stack p="md" gap="md" data-lab-jogos="indice" data-lab-marca={pacote.marca}>
      <div>
        <Title order={1}>Laboratório de jogos</Title>
        <Text c="dimmed">
          Fixtures em memória · {pacote.marca} · gerado {pacote.geradoEm}
        </Text>
        <Text size="sm">
          Sem DB, login, API ou PWA. Deep-link: jogo, nível, fase e variante.
        </Text>
      </div>
      {pacote.jogos.map((jogo) => (
        <Stack key={jogo.id} gap="xs">
          <Title order={3}>{jogo.nome}</Title>
          <Group gap="xs">
            {jogo.indice.map((item) => (
              <Button
                key={item.href}
                component={Link}
                href={item.href}
                size="compact-sm"
                variant="default"
              >
                {item.nivel} F{item.fase}
              </Button>
            ))}
          </Group>
        </Stack>
      ))}
    </Stack>
  );
}
