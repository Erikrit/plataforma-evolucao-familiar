"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  estadoNoMapa,
  mensagemBloqueio,
  NIVEIS_MAPA,
  pontosDoCaminho,
  rotuloNivel,
  type FaseParaMapa,
  type NivelMapa,
} from "@/lib/mapa-fases";
import estilos from "./mapa-fases.module.css";
import { useCamadaDoPalco } from "./palco-partida";

type Props = {
  aberto: boolean;
  titulo: string;
  fases: readonly FaseParaMapa[];
  /** Fase em destaque no caminho (próxima pendente ou a da partida). */
  faseAtual: number | null;
  nivelAtual?: NivelMapa;
  niveisLiberados?: readonly NivelMapa[];
  aoFechar: () => void;
  aoEscolherFase: (numero: number) => void;
  aoEscolherNivel?: (nivel: NivelMapa) => void;
};

function textoEstrelas(melhor: number | null | undefined) {
  if (melhor == null || melhor < 1) return null;
  const cheias = Math.min(3, Math.max(0, melhor));
  return "★".repeat(cheias) + "☆".repeat(3 - cheias);
}

/**
 * Mapa comum de fases (V2-PALCO 08). O seletor de nível apresenta o valor recebido;
 * a progressão real por nível entra no 08A.
 */
export function MapaFases({
  aberto,
  titulo,
  fases,
  faseAtual,
  nivelAtual = "facil",
  niveisLiberados = ["facil"],
  aoFechar,
  aoEscolherFase,
  aoEscolherNivel,
}: Props) {
  const tituloId = useId();
  const rolagemRef = useRef<HTMLDivElement>(null);
  const noAtualRef = useRef<HTMLButtonElement | null>(null);
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [aviso, setAviso] = useState<{ titulo: string; texto: string } | null>(null);
  const pontos = useMemo(() => pontosDoCaminho(fases.length), [fases.length]);
  // Mesmo alvo de dica/pausa/comemoração: acima do HUD (MAP-08C).
  const alvoCamada = useCamadaDoPalco()?.target;

  useEffect(() => {
    if (!aberto) {
      setSeletorAberto(false);
      setAviso(null);
      return;
    }
    const quadro = requestAnimationFrame(() => {
      const alvo = noAtualRef.current;
      const area = rolagemRef.current;
      if (alvo && area) {
        area.scrollTop = Math.max(0, alvo.offsetTop - area.clientHeight * 0.43);
        alvo.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(quadro);
  }, [aberto, faseAtual, fases.length]);

  if (!aberto) return null;
  // Sem camada ainda (primeira pintura do palco): não montar dentro de `.area`.
  if (!alvoCamada) return null;

  const status = aviso ?? {
    titulo: "Escolha uma fase",
    texto: "Toque numa fase liberada para jogar.",
  };

  return createPortal(
    <section
      className={estilos.mapa}
      aria-labelledby={tituloId}
      role="dialog"
      aria-modal="true"
    >
      <header className={estilos.cabecalho}>
        <button type="button" className={estilos.fechar} onClick={aoFechar}>
          Voltar
        </button>
        <h2 id={tituloId} className={estilos.titulo}>
          {titulo}
        </h2>
        <div className={estilos.nivel}>
          <button
            type="button"
            className={estilos.botaoNivel}
            aria-expanded={seletorAberto}
            aria-haspopup="listbox"
            onClick={() => setSeletorAberto((v) => !v)}
          >
            {rotuloNivel(nivelAtual)}
          </button>
          {seletorAberto ? (
            <ul className={estilos.listaNiveis} role="listbox" aria-label="Nível">
              {NIVEIS_MAPA.map((nivel) => {
                const liberado = niveisLiberados.includes(nivel);
                return (
                  <li key={nivel}>
                    <button
                      type="button"
                      role="option"
                      className={estilos.opcaoNivel}
                      aria-selected={nivel === nivelAtual}
                      aria-pressed={nivel === nivelAtual}
                      disabled={!liberado}
                      onClick={() => {
                        if (!liberado) return;
                        aoEscolherNivel?.(nivel);
                        setSeletorAberto(false);
                      }}
                    >
                      {rotuloNivel(nivel)}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </header>

      <div className={estilos.rolagem} ref={rolagemRef}>
        <div
          className={estilos.trilha}
          style={{ height: `${Math.max(320, (pontos[0]?.y ?? 0) + 70)}px` }}
        >
          {pontos.slice(1).map((ponto, indice) => {
            const anterior = pontos[indice];
            const dx = ((ponto.x - anterior.x) / 100) * 550;
            const dy = ponto.y - anterior.y;
            const comprimento = Math.hypot(dx, dy);
            const angulo = (Math.atan2(dy, dx) * 180) / Math.PI;
            return (
              <span
                key={`seg-${indice}`}
                className={estilos.segmento}
                style={{
                  left: `${anterior.x}%`,
                  top: `${anterior.y}px`,
                  width: `${comprimento}px`,
                  transform: `rotate(${angulo}deg)`,
                }}
                aria-hidden="true"
              />
            );
          })}

          {fases.map((fase, indice) => {
            const ponto = pontos[indice];
            if (!ponto) return null;
            const estado = estadoNoMapa(fase, faseAtual);
            const estrelas = textoEstrelas(fase.melhorEstrelas);
            const atual = estado === "atual" || fase.numero === faseAtual;
            const rotulo =
              estado === "concluida"
                ? `Fase ${fase.numero}, concluída${estrelas ? `, ${fase.melhorEstrelas} estrelas` : ""}`
                : estado === "atual"
                  ? `Fase ${fase.numero}, próxima fase`
                  : `Fase ${fase.numero}, bloqueada`;

            return (
              <button
                key={fase.numero}
                type="button"
                ref={atual ? noAtualRef : undefined}
                className={estilos.no}
                data-estado={estado}
                style={{ left: `${ponto.x}%`, top: `${ponto.y}px` }}
                aria-label={rotulo}
                aria-current={fase.numero === faseAtual ? "step" : undefined}
                onClick={() => {
                  if (fase.liberada || fase.estado === "concluida") {
                    setAviso(null);
                    aoEscolherFase(fase.numero);
                    return;
                  }
                  setAviso({
                    titulo: `Fase ${fase.numero} bloqueada`,
                    texto: mensagemBloqueio(fase.numero),
                  });
                }}
              >
                {fase.numero}
                {estrelas || estado === "bloqueada" ? (
                  <span className={estilos.estrelas} aria-hidden="true">
                    {estrelas ?? "🔒"}
                  </span>
                ) : null}
              </button>
            );
          })}

          {(() => {
            const indice =
              fases.findIndex((fase) => fase.numero === faseAtual) >= 0
                ? fases.findIndex((fase) => fase.numero === faseAtual)
                : Math.max(
                    0,
                    fases.findIndex((fase) => estadoNoMapa(fase, faseAtual) === "atual"),
                  );
            const ponto = pontos[indice];
            if (!ponto) return null;
            return (
              <span
                className={estilos.marcador}
                style={{ left: `${ponto.x}%`, top: `${ponto.y}px` }}
                aria-hidden="true"
              />
            );
          })()}
        </div>
      </div>

      <footer className={estilos.rodape}>
        <p role="status">
          <strong>{status.titulo}</strong>
          <span>{status.texto}</span>
        </p>
      </footer>
    </section>,
    alvoCamada,
  );
}
