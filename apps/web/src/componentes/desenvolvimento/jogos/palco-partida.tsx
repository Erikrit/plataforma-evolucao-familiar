"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@mantine/core";
import { deveEntrarEmTelaCheia } from "@/lib/palco-partida";
import estilos from "./palco.module.css";

/** Lugares do HUD: faixa de cima (título e contador) e faixa de controles (do jogo e da partida). */
type LugarHud = "titulo" | "contador" | "jogo" | "acoes";
type LugaresHud = Partial<Record<LugarHud, HTMLElement>>;

const ContextoPalco = createContext<LugaresHud | null>(null);

/**
 * Leva o conteúdo a um lugar do HUD do palco (PAL-02). Dentro do palco, espera o lugar existir;
 * fora dele, fica onde está.
 */
export function NoHud({ lugar, children }: { lugar: LugarHud; children: ReactNode }) {
  const lugares = useContext(ContextoPalco);
  if (!lugares) return <>{children}</>;
  const alvo = lugares[lugar];
  return alvo ? createPortal(children, alvo) : null;
}

/** Sair mantém categoria e filtros do catálogo (ADR-020, item 1). */
function SaidaComFiltros({ destino }: { destino: string }) {
  const busca = useSearchParams();
  return <BotaoSair href={destino + (busca.size ? "?" + busca.toString() : "")} />;
}

function BotaoSair({ href }: { href: string }) {
  return (
    // Rótulo curto para o título caber em 320 px; o nome acessível contém o texto visível.
    <Button component={Link} href={href} variant="default" className={estilos.sair} aria-label="Sair do jogo">
      Sair
    </Button>
  );
}

/**
 * Palco da partida (V2-PALCO, ticket 01; ADR-020): tela inteira sem a casca do app, com HUD
 * sobre o fundo do jogo, controle de toque e tela cheia por gesto onde o navegador oferece.
 */
export function PalcoPartida({ destino, children }: { destino: string; children: ReactNode }) {
  const palco = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLDivElement>(null);
  const contador = useRef<HTMLDivElement>(null);
  const jogo = useRef<HTMLDivElement>(null);
  const acoes = useRef<HTMLDivElement>(null);
  const [lugares, setLugares] = useState<LugaresHud>({});

  useEffect(() => {
    setLugares({
      titulo: titulo.current ?? undefined,
      contador: contador.current ?? undefined,
      jogo: jogo.current ?? undefined,
      acoes: acoes.current ?? undefined,
    });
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
        // A página inteira, para a dica e a comemoração (em portal no body) continuarem visíveis.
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
    <ContextoPalco.Provider value={lugares}>
      <div
        ref={palco}
        data-palco-partida=""
        className={estilos.palco}
        onContextMenu={(evento) => evento.preventDefault()}
      >
        <header className={estilos.topo}>
          <Suspense fallback={<BotaoSair href={destino} />}>
            <SaidaComFiltros destino={destino} />
          </Suspense>
          <div ref={titulo} className={estilos.titulo} />
          <div ref={contador} className={estilos.contador} />
        </header>
        <main className={estilos.area}>{children}</main>
        <div className={estilos.controles}>
          <div ref={jogo} className={estilos.grupoControles} />
          <div ref={acoes} className={estilos.grupoControles} />
        </div>
      </div>
    </ContextoPalco.Provider>
  );
}
