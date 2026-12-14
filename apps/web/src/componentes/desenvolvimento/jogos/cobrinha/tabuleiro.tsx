"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { ModalPausaPalco } from "../modal-pausa-palco";
import { criarPartida, nomes, nomeDirecao, ponto } from "./partida";
import { montarCena } from "./cena";
import estilos from "./tabuleiro.module.css";

const COMO_JOGAR =
  "Toque em uma cobra para ela sair. Libere primeiro quem está na frente. Toque na cabeça, no corpo ou na cauda. Use as setas para mover o foco e Enter ou Espaço para tentar a saída.";

export function TabuleiroCobrinha({ cobras, aoAgir, aoConcluir, aoMudarPausa, aoReiniciar, aoEscolherFase, registrarObterDica }: ContratoTabuleiro & { cobras: number[][] }) {
  const partida = useMemo(() => criarPartida(cobras), [cobras]);
  const [presentes, atualizar] = useState(partida.restantes);
  const [pausa, pausar] = useState(false);
  const [comoJogar, setComoJogar] = useState(false);
  const [erro, falhar] = useState(false);
  const [tentativa, retentar] = useState(0);
  const [pronta, preparar] = useState(false);
  const [realcesVisiveis, setRealcesVisiveis] = useState<number[]>([]);
  const [avisoBloqueio, setAvisoBloqueio] = useState<string | null>(null);
  const alvo = useRef<HTMLDivElement>(null);
  const grade = useRef<HTMLDivElement>(null);
  const desenho = useRef<Awaited<ReturnType<typeof montarCena>> | null>(null);
  const quadro = useRef(0);
  const dicas = useRef(0);
  const realces = useRef<number[]>([]);
  const reduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const saida = useSaidaDoPalco();
  const aplicarRealces = useCallback((ids: number[]) => {
    realces.current = ids;
    setRealcesVisiveis(ids);
    if (!ids.length) setAvisoBloqueio(null);
  }, []);
  const pintar = useCallback(() => desenho.current?.pintar(partida.restantes(), realces.current), [partida]);
  const interromper = useCallback(() => {
    cancelAnimationFrame(quadro.current);
    partida.interromper();
    aplicarRealces([]);
    pintar();
  }, [partida, pintar, aplicarRealces]);

  useEffect(() => {
    let cancelada = false;
    falhar(false);
    preparar(false);
    atualizar(partida.restantes());
    if (!alvo.current) return;
    void montarCena(alvo.current, cobras).then(cena => {
      if (cancelada) { cena.destruir(); return; }
      desenho.current = cena;
      pintar();
      preparar(true);
    }).catch(() => { if (!cancelada) falhar(true); });
    function visibilidade() { if (document.hidden) interromper(); }
    document.addEventListener("visibilitychange", visibilidade);
    return () => {
      cancelada = true;
      document.removeEventListener("visibilitychange", visibilidade);
      cancelAnimationFrame(quadro.current);
      desenho.current?.destruir();
      desenho.current = null;
    };
  }, [cobras, partida, pintar, interromper, tentativa]);

  useEffect(() => {
    registrarObterDica(() => {
      if (!desenho.current) return null;
      interromper();
      if (++dicas.current === 1) return "Siga a direção da cabeça. Há outra cobra até a borda?";
      const livre = partida.livre();
      if (livre === undefined) return null;
      aplicarRealces([livre]);
      pintar();
      return `A ${nomes[livre].toLowerCase()} tem passagem livre.`;
    });
    return () => registrarObterDica(null);
  }, [partida, pintar, interromper, registrarObterDica, aplicarRealces]);

  function tentar(casa: number) {
    if (!pronta || pausa) return;
    const tentativaAtual = partida.tentar(casa);
    if (!tentativaAtual) return;
    aoAgir?.();
    const { cobra, bloqueador } = tentativaAtual;
    if (bloqueador !== null) {
      // H9: contorno no canvas + mensagem; data-realce permanece para e2e, sem borda por célula.
      aplicarRealces([cobra, bloqueador]);
      setAvisoBloqueio(
        `A ${nomes[cobra].toLowerCase()} encontra a ${nomes[bloqueador].toLowerCase()} no caminho.`,
      );
      pintar();
      return;
    }
    aplicarRealces([]);
    const inicio = performance.now();
    const [x, y] = ponto(cobras[cobra][0]);
    const direcao = nomeDirecao(cobras[cobra]);
    // Recorte visual na grade (overflow); passos até a cauda sumir atrás da borda.
    const borda = { esquerda: x, direita: 7 - x, cima: y, baixo: 7 - y }[direcao];
    const total = borda + cobras[cobra].length;
    function avancar(tempo: number) {
      const passos = reduzido ? total : Math.max(0, (tempo - inicio) / 102);
      if (passos < total) {
        desenho.current?.pintar(partida.restantes(), [], cobra, passos);
        quadro.current = requestAnimationFrame(avancar);
        return;
      }
      if (!tentativaAtual || !partida.finalizar(tentativaAtual)) return;
      atualizar(partida.restantes());
      pintar();
      if (!partida.restantes().length) aoConcluir();
      else if (grade.current?.contains(document.activeElement)) {
        grade.current.querySelector<HTMLButtonElement>(`[data-casa="${cobras[partida.restantes()[0]][0]}"]`)?.focus();
      }
    }
    avancar(inicio);
  }
  function mudarPausa(aberta: boolean) {
    interromper();
    if (!aberta) setComoJogar(false);
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }
  function reiniciar() {
    mudarPausa(false);
    partida.reiniciar();
    aplicarRealces([]);
    dicas.current = 0;
    atualizar(partida.restantes());
    pintar();
    aoReiniciar?.();
  }
  function moverFoco(evento: KeyboardEvent<HTMLButtonElement>, casa: number) {
    const passos: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const passo = passos[evento.key];
    if (!passo) return;
    evento.preventDefault();
    let [x, y] = ponto(casa);
    for (;;) {
      x += passo[0]; y += passo[1];
      if (x < 0 || x >= 8 || y < 0 || y >= 8) return;
      const botao = grade.current?.querySelector<HTMLButtonElement>(`[data-casa="${8*y+x}"]`);
      if (botao) { botao.focus(); return; }
    }
  }

  return <div className={estilos.raiz}>
    {erro ? <PainelPalco alerta>
      <p>Não foi possível carregar a clareira.</p>
      <BotaoHud principal icone="recomecar" onClick={() => retentar(n => n + 1)}>Tentar novamente</BotaoHud>
    </PainelPalco> : null}
    <NoHud lugar="titulo"><span aria-live="polite">{cobras.length - presentes.length} / {cobras.length} cobras saíram</span></NoHud>
    <NoHud lugar="contador"><BotaoHud icone="pausar" somenteIcone onClick={() => mudarPausa(true)}>Pausar</BotaoHud></NoHud>
    {avisoBloqueio ? (
      <p className={estilos.avisoBloqueio} role="status" data-bloqueio="1">{avisoBloqueio}</p>
    ) : null}
    <div className={estilos.grade} ref={grade} role="group" aria-label="Grade de cobras" hidden={erro}>
      <div ref={alvo} className={estilos.arte} aria-hidden="true" data-palco-pixi="" />
      {presentes.flatMap(id => cobras[id].map((casa, i) => {
        const [x, y] = ponto(casa);
        const parte = i === 0 ? "cabeça" : i === cobras[id].length - 1 ? "cauda" : "corpo";
        return <button key={casa} className={estilos.casa} style={{ left: x*12.5+"%", top: y*12.5+"%" }}
          disabled={!pronta || erro} tabIndex={i === 0 ? 0 : -1} data-casa={casa}
          data-realce={realcesVisiveis.includes(id) ? "1" : undefined}
          aria-label={`${nomes[id]}, ${parte}, linha ${y+1}, coluna ${x+1}, saída para ${nomeDirecao(cobras[id])}`}
          onClick={() => tentar(casa)} onKeyDown={evento => moverFoco(evento, casa)} />;
      }))}
    </div>
    <ModalPausaPalco
      aberta={pausa}
      aoContinuar={() => mudarPausa(false)}
      aoRecomecar={reiniciar}
      aoVerTrilha={aoEscolherFase}
      aoComoJogar={() => setComoJogar((aberto) => !aberto)}
      comoJogarAberto={comoJogar}
      textoComoJogar={<p>{COMO_JOGAR}</p>}
      saida={saida}
    />
  </div>;
}
