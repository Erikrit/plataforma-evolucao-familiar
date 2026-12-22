"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "@mantine/hooks";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud, PainelPalco } from "../hud-palco";
import { ModalPausaPalco } from "../modal-pausa-palco";
import { LADO_PADRAO, avisoBloqueio, avisoEspera, criarPartida, identidades, nomeDirecao, ponto, type Tentativa } from "./partida";
import { montarCena } from "./cena";
import estilos from "./tabuleiro.module.css";

/** Saída aceita: `inicio` nulo enquanto espera a cobra que cruza o caminho deixar o tabuleiro. */
type Saida = { tentativa: Tentativa; total: number; inicio: number | null };
const MS_POR_PASSO = 102;

const COMO_JOGAR =
  "Toque em uma cobra para ela sair. Libere primeiro quem está na frente. Toque na cabeça, no corpo ou na cauda. Use as setas para mover o foco e Enter ou Espaço para tentar a saída.";

/** `lado` (14y): grade lado×lado vinda do conteúdo; ausente, 8. */
export function TabuleiroCobrinha({ cobras, lado = LADO_PADRAO, aoAgir, aoConcluir, aoMudarPausa, aoReiniciar, aoEscolherFase, registrarObterDica }: ContratoTabuleiro & { cobras: number[][]; lado?: number }) {
  const partida = useMemo(() => criarPartida(cobras, lado), [cobras, lado]);
  /** 14x: nome numerado quando a cor se repete; o mesmo texto em mensagens, dica e leitor de tela. */
  const rotulos = useMemo(() => identidades(cobras, lado).map(({ nome }) => nome), [cobras, lado]);
  const passo = 100 / lado;
  const [presentes, atualizar] = useState(partida.restantes);
  const [pausa, pausar] = useState(false);
  const [comoJogar, setComoJogar] = useState(false);
  const [erro, falhar] = useState(false);
  const [tentativa, retentar] = useState(0);
  const [pronta, preparar] = useState(false);
  const [realcesVisiveis, setRealcesVisiveis] = useState<number[]>([]);
  /** `n` muda a cada toque bloqueado: o parágrafo é recriado e o leitor de tela anuncia de novo o mesmo texto. */
  const [bloqueio, setBloqueio] = useState<{ texto: string; n: number } | null>(null);
  const [saindoVisiveis, setSaindoVisiveis] = useState<number[]>([]);
  /** Aviso da saída aceita que espera outra cobra sair; some quando ela começa a andar. */
  const [espera, setEspera] = useState<{ cobra: number; texto: string } | null>(null);
  const alvo = useRef<HTMLDivElement>(null);
  const grade = useRef<HTMLDivElement>(null);
  const desenho = useRef<Awaited<ReturnType<typeof montarCena>> | null>(null);
  const quadro = useRef(0);
  const dicas = useRef(0);
  const realces = useRef<number[]>([]);
  const saidas = useRef(new Map<number, Saida>());
  const avancos = useRef(new Map<number, number>());
  const reduzido = useReducedMotion(false, { getInitialValueInEffect: false });
  const saida = useSaidaDoPalco();
  const aplicarRealces = useCallback((ids: number[]) => {
    realces.current = ids;
    setRealcesVisiveis(ids);
    if (!ids.length) setBloqueio(null);
  }, []);
  const pintar = useCallback(() => desenho.current?.pintar(partida.restantes(), realces.current, avancos.current), [partida]);
  /** Para o laço e desfaz as saídas em andamento (as cobras voltam ao lugar). */
  const pararSaidas = useCallback(() => {
    cancelAnimationFrame(quadro.current);
    quadro.current = 0;
    saidas.current.clear();
    avancos.current.clear();
    setSaindoVisiveis([]);
    setEspera(null);
    partida.interromper();
  }, [partida]);
  const interromper = useCallback(() => {
    pararSaidas();
    aplicarRealces([]);
    pintar();
  }, [pararSaidas, pintar, aplicarRealces]);

  useEffect(() => {
    let cancelada = false;
    falhar(false);
    preparar(false);
    atualizar(partida.restantes());
    if (!alvo.current) return;
    void montarCena(alvo.current, cobras, lado).then(cena => {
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
      pararSaidas();
      desenho.current?.destruir();
      desenho.current = null;
    };
  }, [cobras, lado, partida, pintar, interromper, pararSaidas, tentativa]);

  useEffect(() => {
    registrarObterDica(() => {
      if (!desenho.current) return null;
      interromper();
      if (++dicas.current === 1) return "Siga a direção da cabeça. Há outra cobra até a borda?";
      const livre = partida.livre();
      if (livre === undefined) return null;
      aplicarRealces([livre]);
      pintar();
      return `A ${rotulos[livre].toLowerCase()} tem passagem livre.`;
    });
    return () => registrarObterDica(null);
  }, [partida, pintar, interromper, registrarObterDica, aplicarRealces, rotulos]);

  function tentar(casa: number) {
    if (!pronta || pausa) return;
    const tentativaAtual = partida.tentar(casa);
    if (!tentativaAtual) return;
    aoAgir?.();
    const { cobra, bloqueador } = tentativaAtual;
    if (bloqueador !== null) {
      // 14y (decisão do humano, 22/12): contorno e mensagem só na cobra tocada; quem bloqueia não é revelado.
      aplicarRealces([cobra]);
      setBloqueio(atual => ({ texto: avisoBloqueio(cobra, rotulos), n: (atual?.n ?? 0) + 1 }));
      pintar();
      return;
    }
    aplicarRealces([]);
    const [x, y] = ponto(cobras[cobra][0], lado);
    // Recorte visual na grade (overflow); passos até a cauda sumir atrás da borda.
    const borda = { esquerda: x, direita: lado - 1 - x, cima: y, baixo: lado - 1 - y }[nomeDirecao(cobras[cobra], lado)];
    saidas.current.set(cobra, { tentativa: tentativaAtual, total: borda + cobras[cobra].length, inicio: null });
    setSaindoVisiveis(partida.emSaida());
    const texto = avisoEspera(tentativaAtual, rotulos);
    if (texto) setEspera({ cobra, texto });
    // Laço já rodando pega a nova saída no próximo quadro; parado, anda agora (no reduzido, sai já).
    if (!quadro.current) animar(performance.now());
  }
  /** Um quadro para todas as saídas: cada uma anda no próprio tempo; a que espera começa quando liberada. */
  function animar(tempo: number) {
    quadro.current = 0;
    let saiu = false;
    // Ordem de inserção: quem espera vem depois de quem ela espera, então começa no mesmo quadro.
    for (const [cobra, { tentativa: aceita, total, inicio }] of saidas.current) {
      if (inicio === null && !partida.liberada(aceita)) continue;
      if (inicio === null) setEspera(atual => (atual?.cobra === cobra ? null : atual));
      const comeco = inicio ?? tempo;
      saidas.current.set(cobra, { tentativa: aceita, total, inicio: comeco });
      const passos = reduzido ? total : Math.max(0, (tempo - comeco) / MS_POR_PASSO);
      if (passos < total) {
        avancos.current.set(cobra, passos);
        continue;
      }
      saidas.current.delete(cobra);
      avancos.current.delete(cobra);
      if (partida.finalizar(aceita)) saiu = true;
    }
    pintar();
    if (saiu) {
      atualizar(partida.restantes());
      setSaindoVisiveis(partida.emSaida());
      if (!partida.restantes().length) {
        aoConcluir();
        return;
      }
      // Só devolve o foco se ele estava numa cobra que acabou de sair (o botão some).
      const focada = document.activeElement;
      const casaFocada = focada instanceof HTMLElement && grade.current?.contains(focada) ? Number(focada.dataset.casa) : NaN;
      if (!Number.isNaN(casaFocada) && !partida.restantes().some(id => cobras[id].includes(casaFocada))) {
        const parada = partida.restantes().find(id => !saidas.current.has(id)) ?? partida.restantes()[0];
        grade.current?.querySelector<HTMLButtonElement>(`[data-casa="${cobras[parada][0]}"]`)?.focus();
      }
    }
    if (saidas.current.size) quadro.current = requestAnimationFrame(animar);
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
    const passoFoco = passos[evento.key];
    if (!passoFoco) return;
    evento.preventDefault();
    let [x, y] = ponto(casa, lado);
    for (;;) {
      x += passoFoco[0]; y += passoFoco[1];
      if (x < 0 || x >= lado || y < 0 || y >= lado) return;
      const botao = grade.current?.querySelector<HTMLButtonElement>(`[data-casa="${lado*y+x}"]`);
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
    {/* Região de status sempre presente (UX/Inclusão 14y): o leitor de tela anuncia cada aviso, inclusive repetido. */}
    <div className={estilos.faixaAviso} role="status" aria-live="polite">
      {bloqueio ? (
        <p key={bloqueio.n} className={estilos.avisoBloqueio} data-bloqueio="1">{bloqueio.texto}</p>
      ) : espera ? (
        <p className={estilos.avisoBloqueio} data-espera="1">{espera.texto}</p>
      ) : null}
    </div>
    <div className={estilos.grade} ref={grade} role="group" aria-label="Grade de cobras" hidden={erro}>
      <div ref={alvo} className={estilos.arte} aria-hidden="true" data-palco-pixi="" />
      {presentes.flatMap(id => cobras[id].map((casa, i) => {
        const [x, y] = ponto(casa, lado);
        const parte = i === 0 ? "cabeça" : i === cobras[id].length - 1 ? "cauda" : "corpo";
        return <button key={casa} className={estilos.casa} style={{ left: x*passo+"%", top: y*passo+"%", width: passo+"%", height: passo+"%" }}
          disabled={!pronta || erro} tabIndex={i === 0 ? 0 : -1} data-casa={casa}
          data-realce={realcesVisiveis.includes(id) ? "1" : undefined}
          data-saindo={saindoVisiveis.includes(id) ? "1" : undefined}
          aria-label={`${rotulos[id]}, ${parte}, linha ${y+1}, coluna ${x+1}, saída para ${nomeDirecao(cobras[id], lado)}`}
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
