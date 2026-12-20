"use client";

import { useEffect, useRef, useState } from "react";
import { Stack, Text, UnstyledButton } from "@mantine/core";
import type { FiguraMemoria } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaMemoria } from "./dicas-jogos";
import { Figura } from "./figura";
import { NoHud } from "./palco-partida";
import mesa from "./memoria.module.css";
import estilos from "./jogos.module.css";

export function TabuleiroMemoria({
  cartas,
  mesaDeFiguras,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: {
  cartas: readonly FiguraMemoria[];
  mesaDeFiguras: boolean;
} & ContratoTabuleiro) {
  const [viradas, setViradas] = useState<number[]>([]);
  const [encontradas, setEncontradas] = useState<number[]>([]);
  const [dica, setDica] = useState<number[]>([]);
  const primeiraCarta = useRef<HTMLButtonElement>(null);
  const estado = useRef({ viradas, encontradas });
  // Nível da dica: volta ao 1º sempre que o tabuleiro muda (ticket 09).
  const pedidosDica = useRef({ chave: "", nivel: 0 });
  estado.current = { viradas, encontradas };

  useEffect(() => {
    primeiraCarta.current?.focus();
  }, []);

  useEffect(() => {
    registrarObterDica(() => {
      const { viradas: abertas, encontradas: pares } = estado.current;
      const chave = `${abertas.join(",")}|${pares.length}`;
      const pedidos = pedidosDica.current;
      pedidos.nivel = pedidos.chave === chave ? pedidos.nivel + 1 : 1;
      pedidos.chave = chave;
      if (abertas.length === 2) setViradas([]);
      const dicaAtual = dicaMemoria({
        cartas,
        viradas: abertas.length === 1 ? abertas : [],
        encontradas: pares,
        nivel: pedidos.nivel,
      });
      if (!dicaAtual) return null;
      setDica(dicaAtual.indicar);
      return dicaAtual.texto;
    });
    return () => registrarObterDica(null);
  }, [cartas, registrarObterDica]);

  function virar(indice: number) {
    if (encontradas.includes(indice) || viradas.includes(indice)) return;
    aoAgir?.();

    const anterior = viradas.length === 1 ? viradas[0] : undefined;
    if (anterior === undefined) {
      setViradas([indice]);
      setDica((cartasIndicadas) =>
        cartasIndicadas.includes(indice)
          ? cartasIndicadas.filter((indicada) => indicada !== indice)
          : [],
      );
      return;
    }
    setDica([]);
    if (cartas[anterior].id !== cartas[indice].id) {
      setViradas([anterior, indice]);
      return;
    }
    const pares = [...encontradas, anterior, indice];
    setViradas([]);
    setEncontradas(pares);
    if (pares.length === cartas.length) aoConcluir();
  }

  const progresso = (
    <Text size="sm" fw={600} aria-live="polite">
      {mesaDeFiguras
        ? `${encontradas.length / 2} / ${cartas.length / 2} pares`
        : `Pares encontrados: ${encontradas.length / 2} de ${cartas.length / 2}`}
    </Text>
  );
  const diferentes = viradas.length === 2;
  // 14c (GOV-JOG-19-13): com sombras na mesa, o par é a mesma figura ou a figura e a sombra dela.
  const comSombras = cartas.some((carta) => carta.face === "sombra");
  const aberta = viradas.length === 1 ? cartas[viradas[0]] : undefined;
  // PIL-P03-07: sem instrução fixa no início; o procedimento fica em Como jogar.
  const mensagem = diferentes
    ? comSombras ? "Essas cartas não formam par. Escolha outra carta para continuar."
      : "Essas figuras são diferentes. Escolha outra carta para continuar."
    : aberta ? aberta.face === "sombra" ? "Encontre a figura que tem esta sombra."
      : comSombras ? "Encontre o par: a mesma figura ou a sombra dela." : "Encontre a figura igual."
    : encontradas.length ? "Par encontrado!" : "";

  return (
    <Stack gap="md" className={mesaDeFiguras ? mesa.mesa : undefined}
      align={mesaDeFiguras ? "center" : undefined} justify={mesaDeFiguras ? "center" : undefined}>
      {mesaDeFiguras ? <NoHud lugar="titulo">{progresso}</NoHud> : progresso}
      <div
        className={mesaDeFiguras ? mesa.cartas : estilos.cartas}
        data-colunas={cartas.length <= 4 ? 2 : cartas.length === 6 ? 3 : 4}
        role="group"
        aria-label="Cartas da memória"
      >
        {cartas.map((figura, indice) => {
          const encontrada = encontradas.includes(indice);
          const visivel = encontrada || viradas.includes(indice);
          const numero = indice + 1;
          const face = visivel ? (
            <>
              <span className={estilos.figura} data-face={figura.face ?? "objeto"} aria-hidden="true">
                <Figura simbolo={figura.simbolo} />
              </span>
              {/* 14c: a sombra não mostra nome; o leitor de tela ouve a descrição curada do contorno (aria-label). */}
              {figura.face !== "sombra" && <span className={estilos.nomeFigura}>{figura.nome}</span>}
              {mesaDeFiguras && encontrada && <span className={mesa.marcaPar} aria-hidden="true">✓</span>}
            </>
          ) : (
            <>
              {mesaDeFiguras && <span className={mesa.folha} aria-hidden="true">❧</span>}
              <span className={estilos.numeroCarta}>{numero}</span>
            </>
          );
          return (
            <UnstyledButton
              key={indice}
              ref={indice === 0 ? primeiraCarta : undefined}
              className={mesaDeFiguras ? mesa.carta : estilos.carta}
              onClick={() => virar(indice)}
              aria-disabled={visivel}
              aria-label={`Carta ${numero}, ${visivel ? figura.nome : "virada para baixo"}${encontrada ? ", par encontrado" : ""}`}
              data-estado={encontrada ? "par" : visivel ? "virada" : "fechada"}
              data-dica={dica.includes(indice)}
            >
              {mesaDeFiguras ? <span className={mesa.face} data-aberta={visivel}>{face}</span> : face}
            </UnstyledButton>
          );
        })}
      </div>
      {mesaDeFiguras ? (
        <NoHud lugar="jogo"><p className={mesa.mensagem} role="status">{mensagem}</p></NoHud>
      ) : diferentes && <Text size="sm" role="status">{mensagem}</Text>}
    </Stack>
  );
}
