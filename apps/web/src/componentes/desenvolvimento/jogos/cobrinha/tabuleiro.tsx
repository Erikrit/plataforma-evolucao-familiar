"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Modal } from "@mantine/core";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { criarPartida, nomes, nomeDirecao, ponto } from "./partida";
import { montarCena } from "./cena";
import estilos from "./tabuleiro.module.css";

const instrucao = "Toque em uma cobra para ela sair. Libere primeiro quem está na frente.";
export function TabuleiroCobrinha({ cobras, aoAgir, aoConcluir, aoMudarPausa, aoReiniciar, aoEscolherFase, registrarObterDica }: ContratoTabuleiro & { cobras: number[][] }) {
  const partida = useMemo(() => criarPartida(cobras), [cobras]);
  const [presentes, atualizar] = useState(partida.restantes);
  const [aviso, informar] = useState(instrucao);
  const [pausa, pausar] = useState(false);
  const [erro, falhar] = useState(false);
  const [tentativa, retentar] = useState(0);
  const [pronta, preparar] = useState(false);
  const alvo = useRef<HTMLDivElement>(null);
  const grade = useRef<HTMLDivElement>(null);
  const desenho = useRef<Awaited<ReturnType<typeof montarCena>> | null>(null);
  const quadro = useRef(0);
  const dicas = useRef(0);
  const realces = useRef<number[]>([]);
  const reduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const camada = useCamadaDoPalco();
  const saida = useSaidaDoPalco();
  const pintar = useCallback(() => desenho.current?.pintar(partida.restantes(), realces.current), [partida]);
  const interromper = useCallback(() => {
    cancelAnimationFrame(quadro.current);
    partida.interromper();
    pintar();
  }, [partida, pintar]);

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
      realces.current = [livre];
      pintar();
      return `A ${nomes[livre].toLowerCase()} tem passagem livre.`;
    });
    return () => registrarObterDica(null);
  }, [partida, pintar, interromper, registrarObterDica]);

  function tentar(casa: number) {
    if (!pronta || pausa) return;
    const tentativa = partida.tentar(casa);
    if (!tentativa) return;
    aoAgir?.();
    const { cobra, bloqueador } = tentativa;
    if (bloqueador !== null) {
      realces.current = [cobra, bloqueador];
      informar(`A ${nomes[bloqueador].toLowerCase()} está na frente da ${nomes[cobra].toLowerCase()}.`);
      pintar();
      return;
    }
    realces.current = [];
    const inicio = performance.now();
    const [x, y] = ponto(cobras[cobra][0]);
    const direcao = nomeDirecao(cobras[cobra]);
    const borda = { esquerda: x, direita: 7 - x, cima: y, baixo: 7 - y }[direcao];
    const total = borda + cobras[cobra].length;
    function avancar(tempo: number) {
      const passos = reduzido ? total : Math.max(0, (tempo - inicio) / 102);
      if (passos < total) {
        desenho.current?.pintar(partida.restantes(), [], cobra, passos);
        quadro.current = requestAnimationFrame(avancar);
        return;
      }
      if (!tentativa || !partida.finalizar(tentativa)) return;
      atualizar(partida.restantes());
      pintar();
      informar(`A ${nomes[cobra].toLowerCase()} encontrou a saída!`);
      if (!partida.restantes().length) aoConcluir();
      else if (grade.current?.contains(document.activeElement)) {
        grade.current.querySelector<HTMLButtonElement>(`[data-casa="${cobras[partida.restantes()[0]][0]}"]`)?.focus();
      }
    }
    avancar(inicio);
  }
  function mudarPausa(aberta: boolean) {
    interromper();
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }
  function reiniciar() {
    mudarPausa(false);
    partida.reiniciar();
    realces.current = [];
    dicas.current = 0;
    atualizar(partida.restantes());
    informar(instrucao);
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
    <div className={estilos.grade} ref={grade} role="group" aria-label="Grade de cobras" hidden={erro}>
      <div ref={alvo} className={estilos.arte} aria-hidden="true" data-palco-pixi="" />
      {presentes.flatMap(id => cobras[id].map((casa, i) => {
        const [x, y] = ponto(casa);
        const parte = i === 0 ? "cabeça" : i === cobras[id].length - 1 ? "cauda" : "corpo";
        return <button key={casa} className={estilos.casa} style={{ left: x*12.5+"%", top: y*12.5+"%" }}
          disabled={!pronta || erro} tabIndex={i === 0 ? 0 : -1} data-casa={casa}
          aria-label={`${nomes[id]}, ${parte}, linha ${y+1}, coluna ${x+1}, saída para ${nomeDirecao(cobras[id])}`}
          onClick={() => tentar(casa)} onKeyDown={evento => moverFoco(evento, casa)} />;
      }))}
    </div>
    {!erro && <p className={estilos.aviso} role="status">{aviso}</p>}
    {!erro && <div className={estilos.alternativas}>{presentes.map(id => <button key={id} disabled={!pronta} onClick={() => tentar(cobras[id][0])}>
      {nomes[id]} · {nomeDirecao(cobras[id])}
    </button>)}</div>}
    <Modal opened={pausa} onClose={() => mudarPausa(false)} title="Pausa" centered portalProps={camada}>
      <details><summary>Como jogar</summary>
        <p>{instrucao} Toque na cabeça, no corpo ou na cauda. Use as setas para mover o foco e Enter ou Espaço para tentar a saída.</p>
      </details>
      <BotaoHud icone="continuar" onClick={() => mudarPausa(false)}>Continuar</BotaoHud>
      <BotaoHud icone="recomecar" onClick={reiniciar}>Recomeçar</BotaoHud>
      {saida && <Link href={saida}>Sair</Link>}
      {aoEscolherFase && <BotaoHud icone="fases" onClick={aoEscolherFase}>Escolher fase</BotaoHud>}
    </Modal>
  </div>;
}
