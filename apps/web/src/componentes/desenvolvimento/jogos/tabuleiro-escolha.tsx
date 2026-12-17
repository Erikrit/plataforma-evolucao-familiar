"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Stack, Text, UnstyledButton, VisuallyHidden } from "@mantine/core";
import type { ConteudoEscolha, FiguraEscolha } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaEscolha } from "./dicas-jogos";
import { Figura } from "./figura";
import { NoHud } from "./palco-partida";
import grafica from "./letra.module.css";
import estilos from "./jogos.module.css";
import { rotuloOpcaoEscolha } from "./rotulos-escolha";

/** Colunas da grade na gráfica: retrato e paisagem (cartaz ao lado), de 2 a 8 figuras. */
function colunas(quantidade: number): CSSProperties {
  const retrato = quantidade <= 3 ? quantidade : quantidade === 4 ? 2 : quantidade <= 6 ? 3 : 4;
  const paisagem = quantidade <= 4 ? quantidade : Math.ceil(quantidade / 2);
  return { "--colunas": retrato, "--colunas-paisagem": paisagem } as CSSProperties;
}

export function TabuleiroEscolha({
  conteudo,
  cartazDeLetra = false,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: {
  conteudo: ConteudoEscolha;
  /** Letra inicial (V2-PALCO 05): gráfica com cartaz da letra e figuras em tipos de madeira. */
  cartazDeLetra?: boolean;
} & ContratoTabuleiro) {
  // PIL-P03-07: sem instrução fixa no palco; a mensagem traz só dica e retorno da escolha.
  const [mensagem, setMensagem] = useState("");
  const [destacada, setDestacada] = useState<string | null>(null);
  const [errada, setErrada] = useState<string | null>(null);
  const [acertou, setAcertou] = useState(false);
  const pedidosDica = useRef(0);
  const foco = useRef<HTMLDivElement>(null);
  // Em Palavra e figura o nome entrega a resposta: só aparece depois do acerto.
  // O leitor de tela continua ouvindo o nome (texto equivalente à figura, E5-ACE-10; ticket 04).
  const mostrarNomes = !conteudo.ocultarNomes || acertou;

  useEffect(() => {
    foco.current?.focus();
  }, []);

  useEffect(() => {
    pedidosDica.current = 0;
    registrarObterDica(() => {
      pedidosDica.current += 1;
      const dica = dicaEscolha(conteudo, pedidosDica.current);
      if (!dica) return null;
      setMensagem(dica.texto);
      setDestacada(dica.destacar ?? null);
      return dica.texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  function escolher(figura: FiguraEscolha) {
    if (acertou) return;
    // DIF: a primeira escolha, certa ou errada, dá a largada no tempo da tentativa.
    aoAgir?.();
    if (figura.id === conteudo.resposta) {
      setAcertou(true);
      setErrada(null);
      if (cartazDeLetra) setMensagem(`${figura.nome}! Você encontrou.`);
      aoConcluir();
      return;
    }
    setErrada(figura.id);
    setMensagem(
      cartazDeLetra
        ? "Tente outra figura."
        : mostrarNomes
          ? `${figura.nome} não é a resposta. Experimente outra figura.`
          : "Essa não é a figura. Experimente outra.",
    );
  }

  const opcoes = conteudo.opcoes.map((figura, indice) => (
    <UnstyledButton
      key={figura.id}
      className={cartazDeLetra ? grafica.tipo : estilos.pecaAcao}
      onClick={() => escolher(figura)}
      aria-label={rotuloOpcaoEscolha(figura.nome, indice, mostrarNomes)}
      aria-pressed={cartazDeLetra ? acertou && figura.id === conteudo.resposta : undefined}
      data-dica={destacada === figura.id}
      data-errada={errada === figura.id}
    >
      <span className={estilos.figura} aria-hidden="true">
        <Figura simbolo={figura.simbolo} />
      </span>
      {mostrarNomes ? <span className={estilos.nomeFigura}>{figura.nome}</span> : null}
    </UnstyledButton>
  ));

  if (cartazDeLetra) {
    return (
      <div className={grafica.mesa} ref={foco} tabIndex={-1}>
        <section className={grafica.bancada}>
          <div className={grafica.cartaz} data-testid="cartaz-letra">
            {conteudo.inicio ? (
              <>
                <VisuallyHidden>{conteudo.enunciado}</VisuallyHidden>
                <strong aria-hidden="true">{conteudo.inicio}</strong>
                <span aria-hidden="true">Qual figura começa assim?</span>
              </>
            ) : (
              <span>{conteudo.enunciado}</span>
            )}
          </div>
          <div className={grafica.opcoes} style={colunas(conteudo.opcoes.length)} role="group" aria-label="Figuras para escolher">
            {opcoes}
          </div>
        </section>
        <NoHud lugar="jogo">
          <p className={grafica.mensagem} role="status">
            {mensagem}
          </p>
        </NoHud>
      </div>
    );
  }

  return (
    <Stack gap="md" ref={foco} tabIndex={-1}>
      <Text fw={600} size="lg">
        {conteudo.enunciado}
      </Text>
      <div className={estilos.gradePecas} role="group" aria-label="Opções para escolher">
        {opcoes}
      </div>
      <Text size="sm" role="status">
        {mensagem}
      </Text>
    </Stack>
  );
}
