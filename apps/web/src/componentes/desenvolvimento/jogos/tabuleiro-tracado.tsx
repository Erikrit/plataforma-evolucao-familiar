"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Group, Stack, Text, VisuallyHidden } from "@mantine/core";
import type { ConteudoTracado } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaTracado } from "./dicas-jogos";
import { Figura } from "./figura";
import { NoHud } from "./palco-partida";
import estilos from "./jogos.module.css";
import { plural } from "@/lib/plural";

type Props = { conteudo: ConteudoTracado } & ContratoTabuleiro;

/** Quadro de 100 × 100 com margem para os números que ficam do lado de fora do contorno. */
const MARGEM = 8;
const VISTA = `${-MARGEM} ${-MARGEM} ${100 + 2 * MARGEM} ${100 + 2 * MARGEM}`;
/** Alvo de toque de 44 px de diâmetro em volta do ponto esperado. */
const RAIO_TOQUE_PX = 22;

/** Pontos e números maiores quando há poucos pontos (Pequenos), menores com 30. */
function tamanhos(total: number) {
  if (total <= 10) return { raio: 3.2, fonte: 6.5, afastamento: 6.5 };
  if (total <= 20) return { raio: 2.6, fonte: 5.2, afastamento: 5.5 };
  return { raio: 2.2, fonte: 4.4, afastamento: 4.8 };
}

/**
 * Ligue os pontos (DEV-CAT-M1-CONTEUDO, ticket 09). Toque em cada ponto, em ordem; não precisa
 * arrastar. O toque perto do ponto esperado vale (alvo de 44 px). No teclado, Tab percorre os pontos
 * por posição (de cima para baixo, da esquerda para a direita), e Enter liga o ponto em foco.
 * Ao ligar o último ponto, o contorno fecha e a figura aparece.
 */
export function TabuleiroTracado({ conteudo, aoConcluir, registrarObterDica, aoAgir }: Props) {
  const [ligados, setLigados] = useState(0);
  const [mensagem, setMensagem] = useState("");
  const [destaque, setDestaque] = useState<number | null>(null);
  const foco = useRef<HTMLDivElement>(null);
  const quadro = useRef<SVGSVGElement>(null);
  const concluiu = useRef(false);
  const ligadosAtuais = useRef(0);
  ligadosAtuais.current = ligados;

  const { pontos, inicio, passo } = conteudo;
  const total = pontos.length;
  const numero = (i: number) => inicio + i * passo;
  const medida = tamanhos(total);
  const completa = ligados === total;

  // Números do lado de fora: afastados do centro da figura.
  const rotulos = useMemo(() => {
    const cx = pontos.reduce((t, p) => t + p[0], 0) / pontos.length;
    const cy = pontos.reduce((t, p) => t + p[1], 0) / pontos.length;
    return pontos.map(([x, y]) => {
      const [dx, dy] = [x - cx, y - cy];
      const d = Math.hypot(dx, dy) || 1;
      return [x + (dx / d) * medida.afastamento, y + (dy / d) * medida.afastamento] as const;
    });
  }, [pontos, medida.afastamento]);

  // Ordem do teclado por posição, para o Tab não entregar a sequência.
  const ordemTeclado = useMemo(
    () => pontos.map((_, i) => i).sort((a, b) => Math.round(pontos[a][1] / 10) - Math.round(pontos[b][1] / 10) || pontos[a][0] - pontos[b][0]),
    [pontos],
  );

  useEffect(() => {
    foco.current?.focus();
  }, []);

  const pedidosDica = useRef(0);
  useEffect(() => {
    pedidosDica.current = 0;
    registrarObterDica(() => {
      pedidosDica.current += 1;
      const atual = ligadosAtuais.current;
      const texto = dicaTracado(conteudo, atual, pedidosDica.current);
      // No 2º nível, o próximo ponto também ganha um anel em volta.
      if (pedidosDica.current >= 2 && atual < conteudo.pontos.length) setDestaque(atual);
      setMensagem(texto);
      return texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  function tocarPonto(indice: number) {
    if (concluiu.current) return;
    // Tocar um ponto é a ação válida, certo ou não: o tempo começa aqui (DIF).
    aoAgir?.();
    if (indice !== ligados) {
      setMensagem(indice < ligados
        ? `O ${numero(indice)} já está ligado. Procure o ${numero(ligados)}.`
        : `Esse é o ${numero(indice)}. Procure o ${numero(ligados)}.`);
      return;
    }
    const agora = ligados + 1;
    setLigados(agora);
    setDestaque(null);
    pedidosDica.current = 0;
    if (agora < total) {
      setMensagem("");
      return;
    }
    concluiu.current = true;
    setMensagem(`A figura apareceu: ${conteudo.nome}!`);
    aoConcluir();
  }

  /**
   * Toque ou clique, já no `pointerdown` (PAL-03): vale o ponto esperado se estiver no alcance;
   * senão, o ponto mais perto.
   */
  function tocarQuadro(evento: PointerEvent<SVGSVGElement>) {
    const svg = quadro.current;
    const matriz = svg?.getScreenCTM();
    if (!svg || !matriz || !evento.isPrimary || evento.button !== 0) return;
    const local = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(matriz.inverse());
    const unidadesPorPx = (100 + 2 * MARGEM) / svg.getBoundingClientRect().width;
    const alcance = RAIO_TOQUE_PX * unidadesPorPx;
    const distancia = (i: number) => Math.hypot(pontos[i][0] - local.x, pontos[i][1] - local.y);
    if (ligados < total && distancia(ligados) <= alcance) {
      tocarPonto(ligados);
      return;
    }
    const maisPerto = pontos.map((_, i) => i).sort((a, b) => distancia(a) - distancia(b))[0];
    if (maisPerto !== undefined && distancia(maisPerto) <= alcance) tocarPonto(maisPerto);
  }

  function teclar(evento: KeyboardEvent<SVGGElement>, indice: number) {
    if (evento.key !== "Enter" && evento.key !== " ") return;
    evento.preventDefault();
    tocarPonto(indice);
  }

  const traco = pontos.slice(0, ligados).map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <Stack gap="sm" ref={foco} tabIndex={-1} className={estilos.mesaTracado}>
      <NoHud lugar="titulo">
        <Text fw={700} size="sm" className={estilos.enunciadoTracado}>
          {conteudo.enunciado}
        </Text>
      </NoHud>
      <NoHud lugar="contador">
        {/* Curto à vista para caber ao lado do tempo em 320 px (V2-PALCO 05); completo no leitor. */}
        <Text size="sm" fw={700} aria-live="polite">
          <VisuallyHidden>Ligados: </VisuallyHidden>
          {ligados} de {total}
        </Text>
      </NoHud>
      <div className={estilos.quadroTracado}>
        <svg
          ref={quadro}
          viewBox={VISTA}
          role="group"
          aria-label={`Quadro com ${plural(total, "ponto numerado", "pontos numerados")}`}
          onPointerDown={tocarQuadro}
        >
          {completa ? (
            <polygon points={pontos.map(([x, y]) => `${x},${y}`).join(" ")} className={estilos.figuraTracado} />
          ) : (
            ligados > 1 && <polyline points={traco} className={estilos.tracoTracado} />
          )}
          {ordemTeclado.map((i) => {
            const [x, y] = pontos[i];
            const [rx, ry] = rotulos[i];
            const ligado = i < ligados;
            return (
              <g
                key={i}
                role="button"
                tabIndex={completa ? -1 : 0}
                aria-label={`Ponto ${numero(i)}${ligado ? ", ligado" : ""}`}
                className={estilos.pontoTracado}
                data-ligado={ligado || undefined}
                data-dica={destaque === i || undefined}
                onKeyDown={(evento) => teclar(evento, i)}
                onClick={(evento) => {
                  // Clique sem ponteiro (leitor de tela): liga este ponto. O toque é tratado pelo quadro.
                  if (evento.detail === 0) {
                    evento.stopPropagation();
                    tocarPonto(i);
                  }
                }}
              >
                {destaque === i && <circle cx={x} cy={y} r={medida.raio * 2.4} className={estilos.anelDicaTracado} />}
                <circle cx={x} cy={y} r={medida.raio} />
                <text x={rx} y={ry} fontSize={medida.fonte} textAnchor="middle" dominantBaseline="central" aria-hidden="true">
                  {numero(i)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {completa && (
        <Group gap="xs" className={estilos.reveladoTracado}>
          <span aria-hidden="true">
            <Figura simbolo={conteudo.simbolo} rotulo="" />
          </span>
          <Text fw={700}>{conteudo.nome}</Text>
        </Group>
      )}
      <Text size="sm" role="status">
        {mensagem}
      </Text>
    </Stack>
  );
}
