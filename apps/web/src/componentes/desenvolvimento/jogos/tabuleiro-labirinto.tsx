"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { VisuallyHidden } from "@mantine/core";
import type { ConteudoLabirinto, PosicaoLabirinto } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { andar, DIRECOES_GRADE, type DirecaoGrade } from "./direcoes-grade";
import jardim from "./labirinto.module.css";
import { NoHud } from "./palco-partida";
import { palavraPlural, plural } from "@/lib/plural";

function mesmaPosicao(a: PosicaoLabirinto, b: PosicaoLabirinto) {
  return a.linha === b.linha && a.coluna === b.coluna;
}

function chavePosicao(posicao: PosicaoLabirinto) {
  return `${posicao.linha}/${posicao.coluna}`;
}

function podeAndar(mapa: readonly string[], posicao: PosicaoLabirinto) {
  const celula = mapa[posicao.linha]?.[posicao.coluna];
  return Boolean(celula && celula !== "#");
}

function caminhoSugerido(
  conteudo: ConteudoLabirinto,
  origem: PosicaoLabirinto,
  alvo: PosicaoLabirinto,
) {
  const fila: { posicao: PosicaoLabirinto; primeira?: DirecaoGrade }[] = [
    { posicao: origem },
  ];
  const visitadas = new Set([chavePosicao(origem)]);
  for (let i = 0; i < fila.length; i += 1) {
    const { posicao, primeira } = fila[i];
    if (mesmaPosicao(posicao, alvo)) return primeira;
    for (const direcao of DIRECOES_GRADE) {
      const proxima = andar(posicao, direcao);
      const chave = chavePosicao(proxima);
      if (!podeAndar(conteudo.mapa, proxima) || visitadas.has(chave)) continue;
      visitadas.add(chave);
      fila.push({ posicao: proxima, primeira: primeira ?? direcao });
    }
  }
}

/**
 * Motor de Labirinto no jardim do protótipo aprovado (V2-PALCO 05, lote Labirinto): a raposa da
 * Trilha anda entre sebes até o portão (Caminhos e labirintos) ou passa pelas entregas antes da
 * caixa postal (Entrega no jardim, quando o mapa tem pontos). O cenário vem do tema do título.
 */
export function TabuleiroLabirinto({
  conteudo,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: {
  conteudo: ConteudoLabirinto;
} & ContratoTabuleiro) {
  const pontos = conteudo.pontos ?? [];
  const comEntregas = pontos.length > 0;
  // O visual postal segue o conteúdo (só Entrega no jardim tem entregas); o cenário segue o tema do título.
  const final = comEntregas
    ? { nome: "caixa postal", icone: "📬", testid: "caixa-postal" }
    : { nome: "portão", icone: "⚑", testid: "portao" };
  const [posicao, setPosicao] = useState(conteudo.inicio);
  const [coletados, setColetados] = useState<string[]>([]);
  const [direcao, setDirecao] = useState<"direita" | "esquerda">("direita");
  const [concluiu, setConcluiu] = useState(false);
  const [mensagem, setMensagem] = useState(
    comEntregas ? `Passe pelas entregas e chegue à ${final.nome}.` : `Encontre o ${final.nome}.`,
  );
  const [dica, setDica] = useState<DirecaoGrade["id"] | null>(null);
  const foco = useRef<HTMLDivElement>(null);
  const estado = useRef({ posicao, coletados });
  estado.current = { posicao, coletados };

  useEffect(() => {
    foco.current?.focus();
  }, []);

  useEffect(() => {
    registrarObterDica(() => {
      const atual = estado.current;
      const pendente = pontos.find(
        (ponto) => !atual.coletados.includes(chavePosicao(ponto)),
      );
      const alvo = pendente ?? conteudo.chegada;
      const proxima = caminhoSugerido(conteudo, atual.posicao, alvo);
      if (!proxima) return null;
      setDica(proxima.id);
      const texto = pendente
        ? `Vá para ${proxima.nome} até a próxima entrega.`
        : `Tente ir para ${proxima.nome} até ${comEntregas ? "a" : "o"} ${final.nome}.`;
      setMensagem(texto);
      return texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, pontos, comEntregas, final.nome, registrarObterDica]);

  function mover(passo: DirecaoGrade) {
    if (concluiu) return;
    const destino = andar(posicao, passo);
    setDica(null);
    if (!podeAndar(conteudo.mapa, destino)) {
      setMensagem("Há uma sebe nesse lado.");
      return;
    }
    // DIF: o primeiro passo dá a largada no tempo da tentativa; esbarrar na sebe não conta.
    aoAgir?.();
    if (passo.coluna !== 0) setDirecao(passo.coluna > 0 ? "direita" : "esquerda");
    const chave = chavePosicao(destino);
    const entregou =
      pontos.some((ponto) => mesmaPosicao(ponto, destino)) && !coletados.includes(chave);
    const novosColetados = entregou ? [...coletados, chave] : coletados;
    setColetados(novosColetados);
    setPosicao(destino);
    const faltam = pontos.length - novosColetados.length;
    if (mesmaPosicao(destino, conteudo.chegada)) {
      if (faltam > 0) {
        setMensagem(`Passe pelas entregas antes de voltar à ${final.nome}.`);
        return;
      }
      setConcluiu(true);
      setMensagem(comEntregas ? "Entregas concluídas!" : `Você encontrou o ${final.nome}!`);
      aoConcluir();
      return;
    }
    if (entregou) setMensagem(`Entrega feita. Faltam ${faltam}.`);
  }

  function peloTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const passo = DIRECOES_GRADE.find((item) => item.tecla === evento.key);
    if (!passo) return;
    evento.preventDefault();
    mover(passo);
  }

  const abertas = DIRECOES_GRADE.filter((item) =>
    podeAndar(conteudo.mapa, andar(posicao, item)),
  );
  const casaDaDica = dica
    ? chavePosicao(andar(posicao, DIRECOES_GRADE.find((item) => item.id === dica)!))
    : null;
  const faltam = pontos.length - coletados.length;
  const medidas = {
    "--colunas": conteudo.mapa[0].length,
    "--linhas": conteudo.mapa.length,
  } as CSSProperties;

  return (
    <div
      className={jardim.campo}
      ref={foco}
      tabIndex={0}
      role="group"
      aria-label="Labirinto. Use as setas para mover a raposa."
      onKeyDown={peloTeclado}
    >
      <div
        className={jardim.mapa}
        style={medidas}
        data-entregas={comEntregas}
        data-testid="mapa-labirinto"
        aria-hidden="true"
      >
        {conteudo.mapa.flatMap((linha, i) =>
          [...linha].map((celula, j) => {
            const chave = `${i}/${j}`;
            const aqui = posicao.linha === i && posicao.coluna === j;
            const entrega =
              pontos.some((item) => item.linha === i && item.coluna === j) &&
              !coletados.includes(chave);
            const saida = celula === "F";
            return (
              <span
                className={jardim.casa}
                key={chave}
                data-casa={chave}
                data-tipo={celula === "#" ? "sebe" : saida ? "saida" : "caminho"}
                data-raposa={aqui || undefined}
                data-dica={casaDaDica === chave || undefined}
              >
                {aqui ? (
                  <span className={jardim.raposa} data-testid="raposa" data-direcao={direcao} />
                ) : saida ? (
                  <span data-testid={final.testid}>{final.icone}</span>
                ) : entrega ? (
                  <span data-testid="entrega">✉️</span>
                ) : null}
              </span>
            );
          }),
        )}
      </div>
      <div className={jardim.setas} role="group" aria-label="Mover a raposa">
        {DIRECOES_GRADE.map((item) => (
          <button
            key={item.id}
            type="button"
            className={jardim.seta}
            style={{ gridArea: item.id }}
            data-dica={dica === item.id || undefined}
            aria-label={`Mover para ${item.nome}`}
            onClick={() => mover(item)}
          >
            <span aria-hidden="true">{item.icone}</span>
          </button>
        ))}
      </div>
      <NoHud lugar="jogo">
        <p className={jardim.mensagem} role="status">
          {mensagem}
          <VisuallyHidden>
            {` Linha ${posicao.linha + 1}, coluna ${posicao.coluna + 1}.`}
            {` ${final.nome[0].toUpperCase()}${final.nome.slice(1)} na linha ${conteudo.chegada.linha + 1}, coluna ${conteudo.chegada.coluna + 1}.`}
            {comEntregas
              ? ` ${palavraPlural(faltam, "Falta", "Faltam")} ${plural(faltam, "entrega", "entregas")}.`
              : ""}
            {` Passagens: ${abertas.map((item) => item.nome).join(", ")}.`}
          </VisuallyHidden>
        </p>
      </NoHud>
    </div>
  );
}
