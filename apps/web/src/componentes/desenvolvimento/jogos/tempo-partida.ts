"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  agir,
  ativoMs,
  congelar,
  criarCronometro,
  esgotou,
  retomar,
  segundosRestantes,
  restanteMs,
  suspender,
  type Cronometro,
  type MotivoSuspensao,
} from "@/lib/cronometro-jogo";

const agora = () => performance.now();
/** Atualiza o indicador quatro vezes por segundo: os segundos mudam no tempo certo sem custo. */
const PASSO_MS = 250;

/**
 * Tempo da tentativa na partida (V2-PALCO 05, DIF): liga o cronômetro puro ao relógio do aparelho,
 * ao segundo plano e ao esgotamento. `limiteMs` nulo (jogo ainda sem tempo) desliga tudo.
 * `chaveTentativa` muda a cada nova tentativa e zera o cronômetro.
 */
export function useTempoDaTentativa(limiteMs: number | null, chaveTentativa: string | null, aoEsgotar: () => void) {
  const [cronometro, setCronometro] = useState<Cronometro | null>(null);
  const atual = useRef<Cronometro | null>(null);
  const [, setPulso] = useState(0);
  const esgotar = useRef(aoEsgotar);
  esgotar.current = aoEsgotar;

  const mudar = useCallback((transformar: (c: Cronometro) => Cronometro) => {
    if (!atual.current) return;
    atual.current = transformar(atual.current);
    setCronometro(atual.current);
  }, []);

  useEffect(() => {
    atual.current = limiteMs != null && chaveTentativa ? criarCronometro(limiteMs) : null;
    // Aba já escondida ao abrir: começa suspenso.
    if (atual.current && document.hidden) atual.current = suspender(atual.current, "segundo-plano", agora());
    setCronometro(atual.current);
  }, [limiteMs, chaveTentativa]);

  // Segundo plano suspende; a volta retoma (as demais suspensões continuam valendo).
  useEffect(() => {
    const aoMudar = () =>
      mudar((c) => (document.hidden ? suspender(c, "segundo-plano", agora()) : retomar(c, "segundo-plano", agora())));
    document.addEventListener("visibilitychange", aoMudar);
    return () => document.removeEventListener("visibilitychange", aoMudar);
  }, [mudar]);

  const rodando = cronometro?.rodandoDesde != null;
  useEffect(() => {
    if (!rodando) return;
    const passo = window.setInterval(() => {
      const c = atual.current;
      if (!c) return;
      if (esgotou(c, agora())) {
        atual.current = congelar(c, agora());
        setCronometro(atual.current);
        esgotar.current();
        return;
      }
      setPulso((n) => n + 1);
    }, PASSO_MS);
    return () => window.clearInterval(passo);
  }, [rodando]);

  const agirAgora = useCallback(() => mudar((c) => agir(c, agora())), [mudar]);
  const alternar = useCallback(
    (motivo: MotivoSuspensao, ativo: boolean) =>
      mudar((c) => (ativo ? suspender(c, motivo, agora()) : retomar(c, motivo, agora()))),
    [mudar],
  );

  /**
   * Objetivo atingido: congela e devolve o tempo ativo inteiro em ms, ou `null` se o limite já
   * passou (a tentativa expirou). Sem tempo no jogo, devolve 0 e nada muda.
   */
  const congelarAgora = useCallback((): number | null => {
    const c = atual.current;
    if (!c) return 0;
    const instante = agora();
    if (esgotou(c, instante)) return null;
    atual.current = congelar(c, instante);
    setCronometro(atual.current);
    // Arredonda para baixo: nunca passa do limite que o servidor confere.
    return Math.floor(ativoMs(atual.current, instante));
  }, []);

  const instante = agora();
  return {
    ativo: cronometro != null,
    segundos: cronometro ? segundosRestantes(cronometro, instante) : 0,
    fracao: cronometro ? restanteMs(cronometro, instante) / cronometro.limiteMs : 0,
    parado: cronometro != null && cronometro.rodandoDesde == null,
    agir: agirAgora,
    alternar,
    congelarAgora,
  };
}
