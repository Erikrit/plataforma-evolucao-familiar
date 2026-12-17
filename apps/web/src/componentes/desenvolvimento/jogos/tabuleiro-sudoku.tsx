"use client";

import { useEffect, useRef, useState } from "react";
import type { ConteudoSudoku } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaSudoku } from "./dicas-jogos";
import { Figura } from "./figura";
import { NoHud } from "./palco-partida";
import cena from "./sudoku.module.css";

type Casa = readonly [number, number];

/** Primeira casa vazia, para a criança já poder tocar numa figura (como no protótipo aprovado). */
function primeiraVazia(grade: readonly (readonly number[])[]): Casa | null {
  for (let l = 0; l < grade.length; l += 1) {
    const c = grade[l].indexOf(0);
    if (c >= 0) return [l, c];
  }
  return null;
}

/**
 * Sudoku de figuras (DEV-CAT-M1, ticket 12; V2-PALCO 05, oficina de azulejos): cada figura aparece
 * uma vez em cada linha, coluna e bloco. Toque numa casa vazia e depois na figura.
 */
export function TabuleiroSudoku({
  conteudo,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: {
  conteudo: ConteudoSudoku;
} & ContratoTabuleiro) {
  const n = conteudo.tamanho;
  const [grade, setGrade] = useState(() => conteudo.inicial.map((linha) => [...linha]));
  const [selecionada, setSelecionada] = useState<Casa | null>(() => primeiraVazia(conteudo.inicial));
  const [destacada, setDestacada] = useState<string | null>(null);
  // PIL-P03-07: a regra do mosaico mora em Como jogar; no palco, só retorno e dica.
  const [mensagem, setMensagem] = useState("");
  const concluiu = useRef(false);
  const gradeAtual = useRef(grade);
  gradeAtual.current = grade;
  const pedidosDica = useRef({ chave: "", nivel: 0 });
  const foco = useRef<HTMLDivElement>(null);
  const dada = (l: number, c: number) => conteudo.inicial[l][c] !== 0;

  useEffect(() => {
    foco.current?.focus();
  }, []);

  useEffect(() => {
    registrarObterDica(() => {
      const chave = JSON.stringify(gradeAtual.current);
      const pedidos = pedidosDica.current;
      pedidos.nivel = pedidos.chave === chave ? pedidos.nivel + 1 : 1;
      pedidos.chave = chave;
      const dica = dicaSudoku(conteudo, gradeAtual.current, pedidos.nivel);
      if (!dica) return null;
      setMensagem(dica.texto);
      setDestacada(dica.celula ? `${dica.celula[0]}/${dica.celula[1]}` : null);
      if (dica.celula) setSelecionada([dica.celula[0], dica.celula[1]]);
      return dica.texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  function colocar(valor: number) {
    if (concluiu.current || !selecionada) {
      if (!selecionada) setMensagem("Escolha primeiro uma casa vazia.");
      return;
    }
    const [l, c] = selecionada;
    if (dada(l, c) || grade[l][c] === valor) return;
    // DIF: colocar ou apagar uma figura é a ação válida que dá a largada no tempo da tentativa.
    aoAgir?.();
    const nova = grade.map((linha) => [...linha]);
    nova[l][c] = valor;
    setGrade(nova);
    setDestacada(null);
    if (nova.some((linha) => linha.some((v) => v === 0))) {
      setMensagem(valor ? "Escolha outra casa." : "Casa apagada.");
      return;
    }
    if (nova.every((linha, i) => linha.every((v, j) => v === conteudo.solucao[i][j]))) {
      concluiu.current = true;
      aoConcluir();
      return;
    }
    setMensagem("Alguma figura se repete numa linha, coluna ou bloco. Troque e tente de novo.");
  }

  const nomeCasa = (l: number, c: number) => {
    const v = grade[l][c];
    return `Linha ${l + 1}, coluna ${c + 1}: ${v ? conteudo.simbolos[v - 1].nome : "vazia"}${dada(l, c) ? ", fixa" : ""}`;
  };

  const ocupada = selecionada ? grade[selecionada[0]][selecionada[1]] !== 0 : false;

  return (
    <div className={cena.mesa} data-testid="mesa-sudoku" ref={foco} tabIndex={-1}>
      <div className={cena.bancada}>
        <div
          className={cena.mosaico}
          style={{ ["--n" as string]: n }}
          role="grid"
          aria-label={`Mosaico de figuras ${n} por ${n}`}
        >
          {grade.map((linha, l) => (
            <div key={l} role="row" className={cena.linha}>
              {linha.map((v, c) => (
                <button
                  type="button"
                  key={`${l}/${c}`}
                  className={cena.azulejo}
                  role="gridcell"
                  aria-label={nomeCasa(l, c)}
                  aria-selected={selecionada?.[0] === l && selecionada?.[1] === c}
                  aria-disabled={dada(l, c) || undefined}
                  data-dada={dada(l, c)}
                  data-dica={destacada === `${l}/${c}`}
                  data-borda-direita={(c + 1) % conteudo.caixa.colunas === 0 && c + 1 < n}
                  data-borda-baixo={(l + 1) % conteudo.caixa.linhas === 0 && l + 1 < n}
                  onClick={() => !dada(l, c) && !concluiu.current && setSelecionada([l, c])}
                >
                  <span aria-hidden="true">{v ? <Figura simbolo={conteudo.simbolos[v - 1].simbolo} /> : ""}</span>
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className={cena.bandeja} role="group" aria-label="Figuras para colocar">
          {conteudo.simbolos.map((figura, i) => (
            <button
              type="button"
              key={figura.id}
              className={cena.figura}
              aria-label={`Colocar ${figura.nome}`}
              onClick={() => colocar(i + 1)}
            >
              <span aria-hidden="true">
                <Figura simbolo={figura.simbolo} />
              </span>
            </button>
          ))}
        </div>

        {/* Apagar casa na faixa de controles, ao lado da Dica, como no rodapé do protótipo. */}
        <NoHud lugar="jogo">
          <button type="button" className={cena.apagar} onClick={() => colocar(0)} disabled={!ocupada}>
            Apagar casa
          </button>
          <p className={cena.mensagem} role="status">
            {mensagem}
          </p>
        </NoHud>
      </div>
    </div>
  );
}
