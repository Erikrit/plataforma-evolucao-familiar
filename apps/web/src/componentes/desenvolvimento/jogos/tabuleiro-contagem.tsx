"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Stack, Text, UnstyledButton } from "@mantine/core";
import type { ConteudoContagem } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaContagem } from "./dicas-jogos";
import { Figura } from "./figura";
import estilos from "./jogos.module.css";
import { plural } from "@/lib/plural";

/**
 * Conte e toque / Qual tem mais? (DEV-CAT-M1-CONTEUDO, ticket 06).
 * tocar: marca figuras e confirma a quantidade certa; comparar: escolhe o grupo.
 */
export function TabuleiroContagem({
  conteudo,
  aoConcluir,
  registrarObterDica,
}: {
  conteudo: ConteudoContagem;
} & ContratoTabuleiro) {
  const [mensagem, setMensagem] = useState("");
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const foco = useRef<HTMLDivElement>(null);

  useEffect(() => {
    foco.current?.focus();
  }, []);

  const pedidosDica = useRef(0);

  useEffect(() => {
    pedidosDica.current = 0;
    registrarObterDica(() => {
      pedidosDica.current += 1;
      const texto = dicaContagem(conteudo, pedidosDica.current);
      setMensagem(texto);
      return texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  if (conteudo.modo === "comparar") {
    const resposta = conteudo.resposta;
    const grupos = conteudo.grupos;
    const enunciado = conteudo.enunciado;
    function escolher(id: string) {
      if (id === resposta) {
        aoConcluir();
        return;
      }
      setMensagem("Esse não é o grupo pedido. Conte de novo e experimente outro.");
    }
    return (
      <Stack gap="md" ref={foco} tabIndex={-1}>
        <Text fw={600} size="lg">
          {enunciado}
        </Text>
        <div className={estilos.gradePecas} role="group" aria-label="Grupos para comparar">
          {grupos.map((grupo) => (
            <UnstyledButton
              key={grupo.id}
              className={estilos.pecaAcao}
              onClick={() => escolher(grupo.id)}
              aria-label={`${grupo.nome}, ${plural(grupo.quantidade, "figura", "figuras")}`}
            >
              <span className={estilos.grupoContagem} aria-hidden="true">
                {Array.from({ length: grupo.quantidade }, (_, i) => (
                  <Figura key={`${grupo.id}-${i}`} simbolo={grupo.simbolo} />
                ))}
              </span>
              <span className={estilos.nomeFigura}>{grupo.nome}</span>
            </UnstyledButton>
          ))}
        </div>
        <Text size="sm" role="status">
          {mensagem}
        </Text>
      </Stack>
    );
  }

  const alvo = conteudo.alvo;
  const corretas = conteudo.corretas;
  const figuras = conteudo.figuras;
  const enunciadoTocar = conteudo.enunciado;

  function alternar(id: string) {
    setMarcadas((atual) => (atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]));
    setMensagem("");
  }

  function confirmar() {
    // `corretas` traz todas as figuras do tipo pedido, que são mais que o alvo: vale qualquer escolha de `alvo` delas.
    const certas = new Set(corretas);
    const ok = marcadas.length === alvo && marcadas.every((id) => certas.has(id));
    if (ok) {
      aoConcluir();
      return;
    }
    // Homologação de 2026-11-27: a mensagem não diz quantas estão marcadas nem se a quantidade
    // acertou, para a criança contar sozinha.
    setMensagem(
      marcadas.every((id) => certas.has(id))
        ? "Ainda não é a quantidade pedida. Conte de novo e ajuste."
        : "Alguma figura marcada não é a pedida. Ajuste e confirme de novo.",
    );
  }

  return (
    <Stack gap="md" ref={foco} tabIndex={-1}>
      <Text fw={600} size="lg">
        {enunciadoTocar}
      </Text>
      <div className={estilos.gradePecas} role="group" aria-label="Figuras para contar">
        {figuras.map((figura) => {
          const marcada = marcadas.includes(figura.id);
          return (
            <UnstyledButton
              key={figura.id}
              className={estilos.pecaAcao}
              data-marcada={marcada || undefined}
              onClick={() => alternar(figura.id)}
              aria-pressed={marcada}
              aria-label={`${figura.nome}${marcada ? ", marcada" : ""}`}
            >
              <span className={estilos.figura} aria-hidden="true">
                <Figura simbolo={figura.simbolo} />
              </span>
              <span className={estilos.nomeFigura}>{figura.nome}</span>
            </UnstyledButton>
          );
        })}
      </div>
      <Button onClick={confirmar}>Confirmar</Button>
      <Text size="sm" role="status">
        {mensagem}
      </Text>
    </Stack>
  );
}
