"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as EventoPonteiro } from "react";
import { Stack, Text, UnstyledButton } from "@mantine/core";
import type { ConteudoClassificar } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaClassificar } from "./dicas-jogos";
import { Figura } from "./figura";
import estilos from "./jogos.module.css";

/**
 * Cores da coleta seletiva (Resolução CONAMA 275/2001). O símbolo repete o do Caminho de cores
 * para azul, verde, amarelo e vermelho: a lixeira se reconhece sem depender da cor (E5-ACE-10).
 */
const LIXEIRAS: Record<string, { nome: string; marcador: string }> = {
  azul: { nome: "azul", marcador: "●" },
  vermelho: { nome: "vermelha", marcador: "♦" },
  verde: { nome: "verde", marcador: "▲" },
  amarelo: { nome: "amarela", marcador: "■" },
  marrom: { nome: "marrom", marcador: "✿" },
  cinza: { nome: "cinza", marcador: "✕" },
};

/** Distância mínima, em pixels, para um toque virar arrasto. */
const LIMIAR_ARRASTO = 8;

type Arrasto = { id: string; x0: number; y0: number; dx: number; dy: number; ativo: boolean };

/**
 * Separar o lixo / Animais por habitat (DEV-CAT-M1-CONTEUDO, ticket 07).
 * Três jeitos de jogar: arrastar a figura até a caixa; tocar a figura e depois a caixa;
 * ou, no teclado, Tab até a figura, Enter, Tab até a caixa e Enter.
 */
export function TabuleiroClassificar({
  conteudo,
  aoConcluir,
  registrarObterDica,
}: {
  conteudo: ConteudoClassificar;
} & ContratoTabuleiro) {
  const [colocados, setColocados] = useState<Record<string, string>>({});
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);
  const [mensagem, setMensagem] = useState("");
  const foco = useRef<HTMLDivElement>(null);
  const botoesItens = useRef(new Map<string, HTMLButtonElement>());
  const ignorarClique = useRef(false);
  const concluiu = useRef(false);

  const soltos = conteudo.itens.filter((item) => !(item.id in colocados));
  const idsSoltos = useRef<string[]>([]);
  idsSoltos.current = soltos.map((item) => item.id);

  useEffect(() => {
    foco.current?.focus();
  }, []);

  const pedidosDica = useRef(0);
  useEffect(() => {
    pedidosDica.current = 0;
    registrarObterDica(() => {
      pedidosDica.current += 1;
      const texto = dicaClassificar(conteudo, idsSoltos.current, pedidosDica.current);
      setMensagem(texto);
      return texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  // Quem joga pelo teclado não perde o foco quando a figura sai da bandeja.
  const quantosColocados = Object.keys(colocados).length;
  useEffect(() => {
    if (quantosColocados === 0) return;
    const ativo = document.activeElement;
    if (!ativo || ativo === document.body) {
      const proximo = idsSoltos.current[0];
      (proximo ? botoesItens.current.get(proximo) : foco.current)?.focus();
    }
  }, [quantosColocados]);

  function nomeCaixa(id: string) {
    return conteudo.caixas.find((caixa) => caixa.id === id)?.nome ?? "";
  }

  function tentar(itemId: string, caixaId: string) {
    const item = conteudo.itens.find((i) => i.id === itemId);
    if (!item || item.id in colocados) return;
    if (item.caixa !== caixaId) {
      setSelecionado(item.id);
      setMensagem(`${item.nome} não vai em ${nomeCaixa(caixaId)}. Experimente outra caixa.`);
      return;
    }
    const proximos = { ...colocados, [item.id]: caixaId };
    setColocados(proximos);
    setSelecionado(null);
    setMensagem(`${item.nome} foi para ${nomeCaixa(caixaId)}.`);
    if (!concluiu.current && conteudo.itens.every((i) => i.id in proximos)) {
      concluiu.current = true;
      aoConcluir();
    }
  }

  function tocarItem(id: string) {
    if (ignorarClique.current) {
      ignorarClique.current = false;
      return;
    }
    setSelecionado((atual) => (atual === id ? null : id));
    setMensagem("");
  }

  function tocarCaixa(id: string) {
    if (!selecionado) {
      setMensagem("Escolha primeiro uma figura e depois a caixa.");
      return;
    }
    tentar(selecionado, id);
  }

  // Arrasto por ponteiro (dedo ou mouse): os ouvintes ficam na janela enquanto a figura se move.
  const arrastoAtual = useRef<Arrasto | null>(null);
  arrastoAtual.current = arrasto;
  const tentarRef = useRef(tentar);
  tentarRef.current = tentar;
  const emArrasto = arrasto !== null;

  useEffect(() => {
    if (!emArrasto) return;
    function mover(evento: PointerEvent) {
      const atual = arrastoAtual.current;
      if (!atual) return;
      const dx = evento.clientX - atual.x0;
      const dy = evento.clientY - atual.y0;
      const ativo = atual.ativo || Math.hypot(dx, dy) > LIMIAR_ARRASTO;
      setArrasto({ ...atual, dx, dy, ativo });
    }
    function soltar(evento: PointerEvent) {
      const atual = arrastoAtual.current;
      setArrasto(null);
      if (!atual?.ativo) return;
      ignorarClique.current = true;
      // O clique que segue o arrasto não deve desfazer a seleção; se não vier, a próxima ação libera.
      window.setTimeout(() => {
        ignorarClique.current = false;
      }, 0);
      const alvo = document.elementFromPoint(evento.clientX, evento.clientY)?.closest<HTMLElement>("[data-caixa]");
      if (alvo?.dataset.caixa) tentarRef.current(atual.id, alvo.dataset.caixa);
    }
    function cancelar() {
      setArrasto(null);
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", cancelar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", cancelar);
    };
  }, [emArrasto]);

  function iniciarArrasto(id: string, evento: EventoPonteiro<HTMLButtonElement>) {
    if (evento.pointerType === "mouse" && evento.button !== 0) return;
    setArrasto({ id, x0: evento.clientX, y0: evento.clientY, dx: 0, dy: 0, ativo: false });
  }

  return (
    <Stack gap="md" ref={foco} tabIndex={-1}>
      <Text fw={600} size="lg">
        {conteudo.enunciado}
      </Text>
      <div className={estilos.gradePecas} role="group" aria-label="Figuras para separar">
        {soltos.map((item) => {
          const marcado = selecionado === item.id;
          const movendo = arrasto?.ativo && arrasto.id === item.id;
          return (
            <UnstyledButton
              key={item.id}
              ref={(no: HTMLButtonElement | null) => {
                if (no) botoesItens.current.set(item.id, no);
                else botoesItens.current.delete(item.id);
              }}
              className={`${estilos.pecaAcao} ${estilos.itemClassificar}`}
              data-marcada={marcado || undefined}
              data-arrastando={movendo || undefined}
              style={movendo ? { transform: `translate(${arrasto.dx}px, ${arrasto.dy}px)` } : undefined}
              onPointerDown={(evento) => iniciarArrasto(item.id, evento)}
              onClick={() => tocarItem(item.id)}
              aria-pressed={marcado}
              aria-label={`${item.nome}${marcado ? ", escolhida" : ""}`}
            >
              <span className={estilos.figura} aria-hidden="true">
                <Figura simbolo={item.simbolo} />
              </span>
              <span className={estilos.nomeFigura}>{item.nome}</span>
            </UnstyledButton>
          );
        })}
      </div>
      <div className={estilos.caixasClassificar} role="group" aria-label="Caixas">
        {conteudo.caixas.map((caixa) => {
          const lixeira = caixa.cor ? LIXEIRAS[caixa.cor] : undefined;
          const dentro = conteudo.itens.filter((item) => colocados[item.id] === caixa.id);
          return (
            <UnstyledButton
              key={caixa.id}
              data-caixa={caixa.id}
              data-cor={caixa.cor}
              className={estilos.caixaClassificar}
              onClick={() => tocarCaixa(caixa.id)}
              aria-label={`${lixeira ? `Lixeira ${lixeira.nome}, ` : ""}${caixa.nome}${dentro.length ? `, ${dentro.length} dentro` : ""}`}
            >
              <span className={estilos.tampaCaixa} aria-hidden="true">
                {lixeira ? lixeira.marcador : caixa.simbolo ? <Figura simbolo={caixa.simbolo} /> : null}
              </span>
              <span className={estilos.nomeCaixa}>{caixa.nome}</span>
              <span className={estilos.dentroCaixa} aria-hidden="true">
                {dentro.map((item) => (
                  <Figura key={item.id} simbolo={item.simbolo} />
                ))}
              </span>
            </UnstyledButton>
          );
        })}
      </div>
      <Text size="sm" role="status">
        {mensagem}
      </Text>
    </Stack>
  );
}
