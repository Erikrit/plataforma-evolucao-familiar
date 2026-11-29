"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Group, Stack, Text, UnstyledButton } from "@mantine/core";
import type { ConteudoDiferencas } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaDiferencas } from "./dicas-jogos";
import { Figura } from "./figura";
import estilos from "./jogos.module.css";

type Props = { conteudo: ConteudoDiferencas } & ContratoTabuleiro;

const posicao = (casa: number, colunas: number) =>
  `linha ${Math.floor(casa / colunas) + 1}, coluna ${(casa % colunas) + 1}`;

/**
 * Encontre as diferenças / Ache o objeto escondido (DEV-CAT-M1-CONTEUDO, ticket 08).
 * Cenas em grade com as figuras locais; cada casa é um botão de pelo menos 44 px
 * (toque ou teclado: Tab até a casa e Enter). No celular as cenas ficam uma sobre a outra.
 */
export function TabuleiroDiferencas({ conteudo, aoConcluir, registrarObterDica }: Props) {
  const [achadas, setAchadas] = useState<number[]>([]);
  const [mensagem, setMensagem] = useState("");
  const foco = useRef<HTMLDivElement>(null);
  const concluiu = useRef(false);
  const achadasAtuais = useRef<number[]>([]);
  achadasAtuais.current = achadas;

  useEffect(() => {
    foco.current?.focus();
  }, []);

  const pedidosDica = useRef(0);
  useEffect(() => {
    pedidosDica.current = 0;
    registrarObterDica(() => {
      pedidosDica.current += 1;
      const texto = dicaDiferencas(conteudo, achadasAtuais.current, pedidosDica.current);
      setMensagem(texto);
      return texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  function concluir(texto: string) {
    setMensagem(texto);
    if (!concluiu.current) {
      concluiu.current = true;
      aoConcluir();
    }
  }

  function tocar(casa: number) {
    if (concluiu.current) return;
    if (conteudo.modo === "escondido") {
      if (casa === conteudo.resposta) {
        setAchadas([casa]);
        concluir(`Achou: ${conteudo.nomes[conteudo.alvo]}!`);
        return;
      }
      const simbolo = conteudo.cena[casa];
      setMensagem(`${simbolo ? conteudo.nomes[simbolo] : "Essa casa"} não é. Procure: ${conteudo.nomes[conteudo.alvo]}.`);
      return;
    }
    if (achadas.includes(casa)) {
      setMensagem("Essa diferença você já achou.");
      return;
    }
    if (!conteudo.diferencas.includes(casa)) {
      setMensagem("Aqui as duas cenas estão iguais. Continue procurando.");
      return;
    }
    const proximas = [...achadas, casa];
    setAchadas(proximas);
    const faltam = conteudo.diferencas.length - proximas.length;
    if (faltam === 0) concluir("Você achou todas as diferenças!");
    else setMensagem(`Achou uma! Falta${faltam > 1 ? "m" : ""} ${faltam}.`);
  }

  const grade = { "--colunas": conteudo.colunas } as CSSProperties;

  // Função de renderização, não componente: as casas não remontam e o foco do teclado fica onde estava.
  function cenaEmGrade(cena: (string | null)[], rotulo: string) {
    const somenteFiguras = conteudo.modo === "escondido";
    return (
      <div className={estilos.cenaDiferencas} style={grade} role="group" aria-label={rotulo}>
        {cena.map((simbolo, casa) => {
          const nome = simbolo ? conteudo.nomes[simbolo] : "vazia";
          const achada = achadas.includes(casa);
          if (somenteFiguras && !simbolo) return <span key={casa} className={estilos.casaCena} data-vazia aria-hidden="true" />;
          return (
            <UnstyledButton
              key={casa}
              className={estilos.casaCena}
              data-vazia={!simbolo || undefined}
              data-achada={achada || undefined}
              onClick={() => tocar(casa)}
              aria-label={`${rotulo}, ${posicao(casa, conteudo.colunas)}: ${nome}${achada ? ", achada" : ""}`}
            >
              {simbolo ? <Figura simbolo={simbolo} rotulo="" /> : null}
            </UnstyledButton>
          );
        })}
      </div>
    );
  }

  return (
    <Stack gap="md" ref={foco} tabIndex={-1}>
      <Text fw={600} size="lg">
        {conteudo.enunciado}
      </Text>
      {conteudo.modo === "escondido" ? (
        <>
          <Group gap="xs" className={estilos.alvoEscondido}>
            <span aria-hidden="true">
              <Figura simbolo={conteudo.alvo} rotulo="" />
            </span>
            <Text fw={700}>{conteudo.nomes[conteudo.alvo]}</Text>
          </Group>
          <div className={estilos.cenasDiferencas}>
            {cenaEmGrade(conteudo.cena, "Cena")}
          </div>
        </>
      ) : (
        <>
          <Text size="sm" aria-live="polite">
            Achadas: {achadas.length} de {conteudo.diferencas.length}
          </Text>
          <div className={estilos.cenasDiferencas}>
            {cenaEmGrade(conteudo.cenaA, "Cena 1")}
            {cenaEmGrade(conteudo.cenaB, "Cena 2")}
          </div>
        </>
      )}
      <Text size="sm" role="status">
        {mensagem}
      </Text>
    </Stack>
  );
}
