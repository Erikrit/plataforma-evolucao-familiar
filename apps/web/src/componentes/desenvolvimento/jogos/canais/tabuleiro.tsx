"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud } from "../hud-palco";
import { ModalPausaPalco } from "../modal-pausa-palco";
import { DIRS, chave, mascara, type FaseCanais } from "./motor";
import { COMO_JOGAR, criarPartida, gotasNoPasso, objetivoDaFase, textoResultado } from "./partida";
import estilos from "./tabuleiro.module.css";

/** Ritmo do percurso da água, trecho a trecho (revisão v1). */
const PASSO_MS = 170;
const CEL = 80;
const px = (x: number) => 50 + x * CEL;
const py = (y: number) => 50 + y * CEL;
const LADOS: Record<number, string> = { 1: "em cima", 2: "à direita", 4: "embaixo", 8: "à esquerda" };

function forma(m: number) {
  const n = DIRS.filter((d) => d.bit & m).length;
  if (n === 4) return "cruzamento";
  if (n === 3) return "bifurcação";
  return m === 5 || m === 10 ? "reto" : "curvo";
}
const nomeLados = (m: number) => DIRS.filter((d) => d.bit & m).map((d) => LADOS[d.bit]).join(", ");
const caminhoDe = (m: number) => DIRS.filter((d) => d.bit & m).map((d) => `M0 0 L${d.dx * 38} ${d.dy * 38}`).join(" ");

/** Cano de cobre com encaixes; com água, faixa azul e brilho correndo. */
function Tubo({ m, viva }: { m: number; viva: boolean }) {
  const d = caminhoDe(m);
  return (
    <>
      {([[24, "#503e31"], [19, "url(#canais-cobre)"], [10, "#624534"]] as const).map(([w, s]) => (
        <path key={w} d={d} fill="none" stroke={s} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {viva ? (
        <>
          <path d={d} fill="none" stroke="#34c8df" strokeWidth={8} strokeLinecap="round" />
          <path d={d} className={estilos.agua} fill="none" stroke="#c8fbf4" strokeWidth={3} />
        </>
      ) : null}
      {DIRS.filter((dd) => m & dd.bit).map((dd) => (
        <path
          key={dd.bit}
          d={`M${dd.dx * 36 + dd.dy * 10} ${dd.dy * 36 - dd.dx * 10} l${-dd.dy * 20} ${dd.dx * 20}`}
          stroke="#edbd8b"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
    </>
  );
}

function Folha({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 14 Q-20 0 -15 -14 Q0 -12 0 7 Q7 -10 20 -10 Q22 3 0 14" fill="#315d39" stroke="#a2be69" strokeWidth={1.5} />
    </g>
  );
}

const FOLHAGEM = [[16, 18, 1.1], [480, 24, 1.25], [12, 402, 1.1], [484, 402, 1.2], [85, 397, 0.7], [412, 401, 0.68], [460, 380, 0.6], [17, 110, 0.55], [480, 117, 0.55], [10, 320, 0.65]] as const;

/** Tábua da comporta: aberta, erguida com seta; fechada, atravessada com X (a forma diferencia, não só a cor). */
function Comporta({ m, aberta }: { m: number; aberta: boolean }) {
  const vertical = (m & 5) === 5;
  return (
    <g transform={vertical ? undefined : "rotate(90)"}>
      <rect x={-26} y={-30} width={6} height={60} rx={2} fill="#5b3b22" />
      <rect x={20} y={-30} width={6} height={60} rx={2} fill="#5b3b22" />
      {aberta ? (
        <>
          <rect x={-22} y={-34} width={44} height={11} rx={3} fill="#d9b36b" stroke="#5b3b22" strokeWidth={2} />
          <path d="M0 -26 l-6 6 M0 -26 l6 6" stroke="#5b3b22" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <rect x={-22} y={-8} width={44} height={16} rx={3} fill="#a5552e" stroke="#3b1d0e" strokeWidth={2} />
          <path d="M-14 -5 L14 5 M-14 5 L14 -5" stroke="#fbe1a2" strokeWidth={2.4} strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

export function TabuleiroCanais({
  fase,
  aoAgir,
  aoConcluir,
  aoMudarPausa,
  aoReiniciar,
  aoEscolherFase,
  registrarObterDica,
}: ContratoTabuleiro & { fase: FaseCanais }) {
  const partida = useMemo(() => criarPartida(fase), [fase]);
  const [, forcar] = useState(0);
  const [passo, setPasso] = useState(0);
  const [status, setStatus] = useState("");
  const [pausa, pausar] = useState(false);
  const [comoJogar, setComoJogar] = useState(false);
  /** Quartos de volta acumulados por cano: o giro anima sempre no mesmo sentido. */
  const [voltas, setVoltas] = useState(() => fase.pecas.map((p) => p.giro ?? 0));
  const temporizador = useRef<number | null>(null);
  const concluiu = useRef(false);
  const rede = useRef<SVGGElement>(null);
  const reduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const saida = useSaidaDoPalco();
  const sincronizar = useCallback(() => forcar((n) => n + 1), []);

  const pararAgua = useCallback(() => {
    if (temporizador.current != null) window.clearInterval(temporizador.current);
    temporizador.current = null;
  }, []);

  const concluirTeste = useCallback(() => {
    pararAgua();
    const r = partida.concluirTeste();
    if (!r) return;
    setPasso(r.ultimoPasso);
    setStatus(textoResultado(r));
    sincronizar();
    if (r.vitoria && !concluiu.current) {
      concluiu.current = true;
      aoConcluir();
    }
  }, [partida, pararAgua, sincronizar, aoConcluir]);
  /** Volta a montagem ao início: giros, água, resultado e conclusão. */
  const zerar = useCallback(() => {
    partida.reiniciar();
    concluiu.current = false;
    setVoltas(fase.pecas.map((p) => p.giro ?? 0));
    setPasso(0);
    setStatus("");
    sincronizar();
  }, [partida, fase, sincronizar]);
  /** Última versão, para o ouvinte da aba não depender da identidade de `aoConcluir` (que não reinicia a fase). */
  const concluirTesteRef = useRef(concluirTeste);
  useEffect(() => {
    concluirTesteRef.current = concluirTeste;
  }, [concluirTeste]);

  useEffect(() => {
    zerar();
    // Aba oculta durante o percurso: o teste termina na hora, sem perder o resultado.
    const visibilidade = () => {
      if (document.hidden && partida.modo() === "correndo") concluirTesteRef.current();
    };
    document.addEventListener("visibilitychange", visibilidade);
    return () => {
      document.removeEventListener("visibilitychange", visibilidade);
      pararAgua();
    };
  }, [zerar, pararAgua]);

  useEffect(() => {
    registrarObterDica(() => {
      const texto = partida.dica();
      sincronizar();
      return texto;
    });
    return () => registrarObterDica(null);
  }, [partida, registrarObterDica, sincronizar]);

  function mexer(i: number) {
    if (pausa) return;
    const eraCorrendo = partida.modo() === "correndo";
    if (!partida.mexer(i)) return;
    if (eraCorrendo) pararAgua();
    aoAgir?.();
    if (fase.pecas[i].tipo === "cano") setVoltas((v) => v.map((n, j) => (j === i ? n + 1 : n)));
    setPasso(0);
    setStatus("");
    sincronizar();
  }

  function soltar() {
    if (pausa) return;
    const r = partida.soltar();
    if (!r) return;
    aoAgir?.();
    setStatus("A água está correndo…");
    sincronizar();
    if (reduzido) {
      concluirTeste();
      return;
    }
    let atual = 0;
    setPasso(0);
    temporizador.current = window.setInterval(() => {
      atual += 1;
      if (atual >= r.ultimoPasso) concluirTeste();
      else setPasso(atual);
    }, PASSO_MS);
  }

  function mudarPausa(aberta: boolean) {
    // Abrir a pausa durante o percurso conclui o teste na hora, sem perder o resultado.
    if (aberta && partida.modo() === "correndo") concluirTeste();
    if (!aberta) setComoJogar(false);
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }

  function reiniciar() {
    pararAgua();
    mudarPausa(false);
    zerar();
    aoReiniciar?.();
  }

  /** Setas movem o foco para a peça mais próxima na direção pedida. */
  function navegar(evento: KeyboardEvent<SVGGElement>, x: number, y: number) {
    const dir = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[evento.key];
    if (!dir) return;
    evento.preventDefault();
    const [dx, dy] = dir;
    let melhor: SVGGElement | null = null;
    let dist = Infinity;
    rede.current?.querySelectorAll<SVGGElement>("[data-x]").forEach((g) => {
      const ax = Number(g.dataset.x) - x;
      const ay = Number(g.dataset.y) - y;
      const avanco = ax * dx + ay * dy;
      if (avanco <= 0) return;
      const d = avanco + Math.abs(dx ? ay : ax) * 2;
      if (d < dist) {
        dist = d;
        melhor = g;
      }
    });
    (melhor as SVGGElement | null)?.focus();
  }

  function teclas(evento: KeyboardEvent<SVGGElement>, agir: () => void, x: number, y: number) {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      agir();
    } else navegar(evento, x, y);
  }

  const modo = partida.modo();
  const resultado = partida.resultado();
  const est = partida.estado();
  const destaque = partida.destaque();
  const vencida = modo === "vencida";
  const passoVisivel = modo === "correndo" ? passo : resultado ? resultado.ultimoPasso : 0;
  const molhada = (x: number, y: number) => Boolean(resultado && (resultado.molhadas.get(chave(x, y)) ?? Infinity) <= passoVisivel);
  const gotas = gotasNoPasso(fase, resultado, passoVisivel);
  const [fx, fy, fm] = fase.fonte;

  const pecas: ReactNode[] = fase.pecas.map((p, i) => {
    const m = mascara(fase, est, i);
    const viva = molhada(p.x, p.y);
    const interativa = p.tipo !== "fixo";
    const posicao = `linha ${p.y + 1}, coluna ${p.x + 1}`;
    const rotulo = p.tipo === "cano"
      ? `Cano ${forma(m)}, liga ${nomeLados(m)}, ${posicao}${viva ? ", com água" : ""}. Girar.`
      : `Comporta ${est.abertas[i] ? "aberta" : "fechada"}, ${posicao}${viva ? ", com água" : ""}. ${est.abertas[i] ? "Fechar" : "Abrir"}.`;
    const arte = (
      <g filter="url(#canais-sombra)">
        {p.tipo === "cano" ? (
          <g className={estilos.giro} style={{ transform: `rotate(${voltas[i] * 90}deg)` }}>
            <Tubo m={p.m} viva={viva} />
          </g>
        ) : (
          <>
            <Tubo m={m} viva={viva} />
            {p.tipo === "fixo"
              ? [[-8, -8], [8, 8]].map(([cx, cy]) => (
                <circle key={cx} cx={cx} cy={cy} r={3.2} fill="#3a2c22" stroke="#edbd8b" strokeWidth={1.2} />
              ))
              : <Comporta m={m} aberta={est.abertas[i]} />}
          </>
        )}
      </g>
    );
    if (!interativa) {
      return <g key={i} transform={`translate(${px(p.x)} ${py(p.y)})`} aria-hidden="true">{arte}</g>;
    }
    return (
      <g
        key={i}
        transform={`translate(${px(p.x)} ${py(p.y)})`}
        role="button"
        tabIndex={0}
        className={destaque === i ? estilos.destaque : undefined}
        data-peca={i}
        data-x={p.x}
        data-y={p.y}
        aria-disabled={vencida || pausa}
        aria-label={rotulo}
        onClick={() => mexer(i)}
        onKeyDown={(e) => teclas(e, () => mexer(i), p.x, p.y)}
      >
        <rect x={-40} y={-40} width={80} height={80} fill="transparent" />
        <rect x={-38} y={-38} width={76} height={76} rx={14} className={estilos.anel} />
        <rect x={-37} y={-37} width={74} height={74} rx={14} className={estilos.alvoDica} />
        {arte}
      </g>
    );
  });

  return (
    <div className={estilos.raiz}>
      <NoHud lugar="titulo">
        <span>{objetivoDaFase(fase)}</span>
      </NoHud>
      <NoHud lugar="contador">
        <BotaoHud icone="pausar" somenteIcone onClick={() => mudarPausa(true)}>
          Pausar
        </BotaoHud>
      </NoHud>

      <div className={estilos.painel}>
        <div className={estilos.meta}>
          <div className={estilos.gotas} role="img" aria-label={`Reservatório: ${gotas} de ${fase.reservatorio} gotas`}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12z" fill="#58d0e0" stroke="#c8fbf4" strokeWidth={1.5} />
            </svg>
            <div className={estilos.barra} aria-hidden="true">
              <div className={estilos.nivel} style={{ width: `${(100 * gotas) / fase.reservatorio}%` }} />
            </div>
            <span aria-hidden="true">{gotas} de {fase.reservatorio}</span>
          </div>
        </div>

        <div className={estilos.cena}>
          <svg viewBox="0 0 500 420" role="group" aria-label={`Jardim com a nascente à esquerda e ${fase.canteiros.length} ${fase.canteiros.length === 1 ? "canteiro" : "canteiros"} à direita`}>
            <defs>
              {/* Gramado ao luar (J2D-VIS-01): mais escuro que a revisão v1, para casar com o cenário e destacar canos e água. */}
              <radialGradient id="canais-chao" cx="45%" cy="32%" r="72%"><stop stopColor="#5d8a5c" /><stop offset="1" stopColor="#264a3c" /></radialGradient>
              <radialGradient id="canais-luar" cx="88%" cy="0%" r="60%"><stop stopColor="#e6f3ff" stopOpacity=".22" /><stop offset="1" stopColor="#e6f3ff" stopOpacity="0" /></radialGradient>
              <radialGradient id="canais-borda" r="75%"><stop offset=".7" stopColor="#0b1f2e" stopOpacity="0" /><stop offset="1" stopColor="#0b1f2e" stopOpacity=".45" /></radialGradient>
              <linearGradient id="canais-cobre" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#e6b187" /><stop offset=".55" stopColor="#b87853" /><stop offset="1" stopColor="#764833" /></linearGradient>
              <pattern id="canais-grama" width="35" height="34" patternUnits="userSpaceOnUse"><path d="M8 22l2 3 3-5m10-11 2 3 3-4" stroke="#cedb8b" opacity=".28" fill="none" strokeWidth={1.6} /><circle cx="28" cy="24" r="1.4" fill="#233f28" opacity=".35" /></pattern>
              <filter id="canais-sombra" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#203c24" floodOpacity=".5" /></filter>
            </defs>
            <rect width="500" height="420" fill="url(#canais-chao)" />
            <path d="M-25 158C103 74 278 162 520 83M-30 329C134 248 352 345 531 267" fill="none" stroke="#c4aa67" strokeWidth={45} opacity=".21" />
            <rect width="500" height="420" fill="url(#canais-grama)" />
            <rect width="500" height="420" fill="url(#canais-luar)" />
            <rect width="500" height="420" fill="url(#canais-borda)" />
            <g aria-hidden="true">{FOLHAGEM.map(([x, y, s]) => <Folha key={`${x}-${y}`} x={x} y={y} s={s} />)}</g>
            <g ref={rede}>
              {/* Nascente: o volante solta a água. */}
              <g
                transform={`translate(${px(fx)} ${py(fy)})`}
                role="button"
                tabIndex={0}
                data-nascente="1"
                data-x={fx}
                data-y={fy}
                aria-disabled={vencida || pausa}
                aria-label={`Nascente: soltar a água. Reservatório com ${fase.reservatorio} gotas.`}
                onClick={soltar}
                onKeyDown={(e) => teclas(e, soltar, fx, fy)}
              >
                <rect x={-40} y={-40} width={80} height={80} fill="transparent" />
                <rect x={-38} y={-38} width={76} height={76} rx={14} className={estilos.anel} />
                <g filter="url(#canais-sombra)">
                  <Tubo m={fm} viva={molhada(fx, fy)} />
                  <circle r={27} fill="#594936" stroke="#eec88d" strokeWidth={4} />
                  <circle r={19} fill="#287a87" stroke="#76e1e3" strokeWidth={3} />
                  <path d="M0 -12C-4 -4 -10 1 -8 7A9 9 0 0 0 8 7C10 1 4 -4 0 -12Z" fill="#c9f9f4" />
                  <circle cx={0} cy={-31} r={7} fill="#f8d281" stroke="#5b3b22" strokeWidth={2} />
                </g>
              </g>

              {fase.canteiros.map(([x, y, m]) => {
                const viva = molhada(x, y);
                return (
                  <g key={`c${x}-${y}`} transform={`translate(${px(x)} ${py(y)})`} filter="url(#canais-sombra)" aria-hidden="true">
                    <Tubo m={m} viva={viva} />
                    <ellipse rx={27} ry={24} fill="#735039" stroke="#e3bd75" strokeWidth={3} />
                    <Folha x={-9} y={1} s={0.6} />
                    <Folha x={8} y={1} s={0.6} />
                    {viva
                      ? [[-11, -9, 4], [5, -12, 4], [12, 0, 3.5], [-1, 5, 3.7]].map(([cx, cy, r]) => (
                        <circle key={`${cx}`} cx={cx} cy={cy} r={r} fill="#ffe399" stroke="#b5651d" strokeWidth={1} />
                      ))
                      : null}
                  </g>
                );
              })}

              {pecas}

              {resultado?.vazamentos.filter((v) => v.passo <= passoVisivel).map((v) => {
                const xx = px(v.x) + v.dx * 41;
                const yy = py(v.y) + v.dy * 41;
                return (
                  <path
                    key={`v${v.x}-${v.y}-${v.dx}-${v.dy}`}
                    d={`M${xx} ${yy} l${v.dx * 14 - v.dy * 7} ${v.dy * 14 + v.dx * 7} M${xx} ${yy} l${v.dx * 14 + v.dy * 7} ${v.dy * 14 - v.dx * 7} M${xx} ${yy} l${v.dx * 18} ${v.dy * 18}`}
                    stroke="#d9fbf8"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeDasharray="3 4"
                    className={estilos.jato}
                    pointerEvents="none"
                    aria-hidden="true"
                    data-vazamento=""
                  />
                );
              })}
              {resultado?.secas.filter((s) => s.passo <= passoVisivel).map((s) => (
                <g key={`s${s.x}-${s.y}`} transform={`translate(${px(s.x)} ${py(s.y) - 30})`} pointerEvents="none" aria-hidden="true" data-seca="">
                  <path d="M0 -11C-3 -5 -8 -1 -8 4a8 8 0 0 0 16 0c0-5-5-9-8-15z" fill="#163b33" stroke="#c8fbf4" strokeWidth={2.2} strokeDasharray="3 2" />
                </g>
              ))}
            </g>
          </svg>
        </div>

        <button type="button" className={estilos.soltar} disabled={vencida || modo === "correndo" || pausa} onClick={soltar}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12z" fill="currentColor" /></svg>
          Soltar água
        </button>
        <p className={estilos.status} role="status" aria-live="polite">{status}</p>
      </div>

      <ModalPausaPalco
        aberta={pausa}
        aoContinuar={() => mudarPausa(false)}
        aoRecomecar={reiniciar}
        aoVerTrilha={aoEscolherFase}
        aoComoJogar={() => setComoJogar((aberto) => !aberto)}
        comoJogarAberto={comoJogar}
        textoComoJogar={<ul>{COMO_JOGAR.map((linha) => <li key={linha}>{linha}</li>)}</ul>}
        saida={saida}
      />
    </div>
  );
}
