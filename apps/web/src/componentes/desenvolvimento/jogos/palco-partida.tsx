"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { deveEntrarEmTelaCheia } from "@/lib/palco-partida";
import { guardarPalcoNoAparelho } from "./cache-palco";
import { folgasDoHud } from "./janela-jogo";
import estilos from "./palco.module.css";

/** Lugares do HUD: faixa de cima (título e contador) e faixa de controles (do jogo e da partida). */
type LugarHud = "titulo" | "contador" | "jogo" | "acoes";
type LugaresHud = Partial<Record<LugarHud, HTMLElement>>;

/**
 * Tema já em variáveis CSS (`variaveisDoTema`). O palco não importa os temas: ele entra no layout de
 * todas as telas, e os dados dos temas só baixam com a partida (ADR-018).
 */
export type TemaAplicado = Readonly<{ id: string; variaveis: Readonly<Record<string, string>> }>;

type Palco = {
  lugares: LugaresHud;
  /** Catálogo para onde Sair volta (sem a consulta dos filtros). */
  destino: string;
  /** false no laboratório: a query da URL é a amostra, não filtro de catálogo. */
  preservarConsulta: boolean;
  /** Camada acima do HUD para dica, escolha de fase e comemoração, com as variáveis do tema. */
  camada: HTMLElement | null;
  definirTema: (tema: TemaAplicado | null) => void;
};

const ContextoPalco = createContext<Palco | null>(null);

/**
 * Leva o conteúdo a um lugar do HUD do palco (PAL-02). Dentro do palco, espera o lugar existir;
 * fora dele, fica onde está.
 */
export function NoHud({ lugar, children }: { lugar: LugarHud; children: ReactNode }) {
  const palco = useContext(ContextoPalco);
  if (!palco) return <>{children}</>;
  const alvo = palco.lugares[lugar];
  return alvo ? createPortal(children, alvo) : null;
}

/** Tema do jogo no palco inteiro: cenário, HUD, painéis e comemoração (PAL-IM-01). */
export function useTemaDoPalco(tema: TemaAplicado) {
  const definirTema = useContext(ContextoPalco)?.definirTema;
  useEffect(() => {
    definirTema?.(tema);
    return () => definirTema?.(null);
  }, [definirTema, tema]);
}

/** Alvo dos portais do Mantine (`portalProps`): os painéis herdam o tema e ficam acima do HUD. */
export function useCamadaDoPalco() {
  const camada = useContext(ContextoPalco)?.camada;
  return camada ? { target: camada } : undefined;
}

/**
 * Endereço de Sair com os filtros do catálogo, para um jogo oferecer a saída também no próprio
 * painel (V2-PALCO 04B, DEC-06: a pausa reúne continuar, reiniciar, ajuda e sair). Fora do palco, `null`.
 */
export function useSaidaDoPalco(): string | null {
  const palco = useContext(ContextoPalco);
  const destino = palco?.destino;
  const preservar = palco?.preservarConsulta ?? true;
  const busca = useSearchParams();
  if (!destino) return null;
  return preservar && busca.size ? destino + "?" + busca.toString() : destino;
}

/** Sair mantém categoria e filtros do catálogo (ADR-020, item 1). */
function SaidaComFiltros({ destino, preservarConsulta }: { destino: string; preservarConsulta: boolean }) {
  const busca = useSearchParams();
  return <BotaoSair href={preservarConsulta && busca.size ? destino + "?" + busca.toString() : destino} />;
}

function BotaoSair({ href }: { href: string }) {
  return (
    // Rótulo curto para o título caber em 320 px; o nome acessível contém o texto visível (PAL-IM-04).
    <Link href={href} className={`${estilos.botaoHud} ${estilos.sair}`} aria-label="Sair do jogo">
      {/* Mesmos atributos do Icone de hud-palco.tsx: repetidos porque o palco não importa o HUD (ADR-018). */}
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M10 6 4 12l6 6" />
        <path d="M4 12h11a5 5 0 0 1 5 5v1" />
      </svg>
      <span>Sair</span>
    </Link>
  );
}

/**
 * Palco da partida (V2-PALCO, tickets 01 e 01B; ADR-020): tela inteira sem a casca do app. O
 * cenário cobre a tela toda, inclusive atrás do HUD; o HUD flutua por cima, com o tema do jogo, e
 * o palco publica a janela que o HUD não cobre (`--hud-topo`, `--hud-base`, `[data-janela-jogo]`).
 */
export function PalcoPartida({
  destino,
  children,
  preservarConsulta = true,
}: {
  destino: string;
  children: ReactNode;
  preservarConsulta?: boolean;
}) {
  const palco = useRef<HTMLDivElement>(null);
  const topo = useRef<HTMLElement>(null);
  const controles = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLDivElement>(null);
  const contador = useRef<HTMLDivElement>(null);
  const jogo = useRef<HTMLDivElement>(null);
  const acoes = useRef<HTMLDivElement>(null);
  const camada = useRef<HTMLDivElement>(null);
  const [lugares, setLugares] = useState<LugaresHud>({});
  const [elementoCamada, setElementoCamada] = useState<HTMLElement | null>(null);
  const [tema, setTema] = useState<TemaAplicado | null>(null);
  const contexto = useMemo<Palco>(
    () => ({ lugares, destino, preservarConsulta, camada: elementoCamada, definirTema: setTema }),
    [lugares, destino, preservarConsulta, elementoCamada],
  );

  useEffect(() => {
    setLugares({
      titulo: titulo.current ?? undefined,
      contador: contador.current ?? undefined,
      jogo: jogo.current ?? undefined,
      acoes: acoes.current ?? undefined,
    });
    setElementoCamada(camada.current);
    // PAL-12: depois da primeira abertura, a arte e o palco ficam guardados no aparelho.
    guardarPalcoNoAparelho();
  }, []);

  // PAL-IM-02: a janela jogável acompanha a altura real do HUD (giro, zoom, controles que chegam).
  useEffect(() => {
    const raiz = palco.current;
    if (!raiz) return;
    const medir = () => {
      const faixas = [topo.current, controles.current].flatMap((faixa) => (faixa ? [faixa.getBoundingClientRect()] : []));
      const { topo: alto, base } = folgasDoHud(raiz.getBoundingClientRect(), faixas);
      raiz.style.setProperty("--hud-topo", `${alto}px`);
      raiz.style.setProperty("--hud-base", `${base}px`);
    };
    const observador = new ResizeObserver(medir);
    for (const elemento of [raiz, topo.current, controles.current]) if (elemento) observador.observe(elemento);
    medir();
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    const raiz = document.documentElement;
    const anterior = raiz.style.overscrollBehavior;
    // PAL-03: sem puxar para recarregar nem "elástico" da página durante a partida.
    raiz.style.overscrollBehavior = "none";

    // Contorno de foco só para teclado (PAL-03): o toque apaga, a tecla acende.
    const aoTocar = () => palco.current?.removeAttribute("data-teclado");
    // No toque, a ativação de usuário (exigida pela Fullscreen API) vem no pointerup, não no pointerdown.
    const aoSoltar = () => {
      if (
        deveEntrarEmTelaCheia({
          suportada: document.fullscreenEnabled,
          emTelaCheia: document.fullscreenElement != null,
          instalado: window.matchMedia("(display-mode: standalone)").matches,
          toqueGrosso: window.matchMedia("(pointer: coarse)").matches,
        })
      ) {
        // A página inteira, para a dica e a comemoração continuarem visíveis.
        raiz.requestFullscreen({ navigationUI: "hide" }).catch(() => undefined);
      }
    };
    const aoTeclar = () => palco.current?.setAttribute("data-teclado", "");
    document.addEventListener("pointerdown", aoTocar, true);
    document.addEventListener("pointerup", aoSoltar, true);
    document.addEventListener("keydown", aoTeclar, true);
    return () => {
      document.removeEventListener("pointerdown", aoTocar, true);
      document.removeEventListener("pointerup", aoSoltar, true);
      document.removeEventListener("keydown", aoTeclar, true);
      raiz.style.overscrollBehavior = anterior;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    };
  }, []);

  return (
    <ContextoPalco.Provider value={contexto}>
      <div
        ref={palco}
        data-palco-partida=""
        data-tema={tema?.id}
        className={estilos.palco}
        style={tema?.variaveis as CSSProperties | undefined}
        onContextMenu={(evento) => evento.preventDefault()}
      >
        <main className={estilos.area}>{children}</main>
        <div data-janela-jogo="" className={estilos.janela} aria-hidden="true" />
        <div className={estilos.hud}>
          <header ref={topo} className={estilos.topo}>
            <Suspense fallback={<BotaoSair href={destino} />}>
              <SaidaComFiltros destino={destino} preservarConsulta={preservarConsulta} />
            </Suspense>
            <div ref={titulo} className={estilos.titulo} />
            <div ref={contador} className={estilos.contador} />
          </header>
          <div ref={controles} className={estilos.controles}>
            <div ref={jogo} className={estilos.grupoControles} />
            <div ref={acoes} className={estilos.grupoControles} />
          </div>
        </div>
        <div ref={camada} className={estilos.camada} />
      </div>
    </ContextoPalco.Provider>
  );
}
