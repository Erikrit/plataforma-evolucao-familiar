"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Modal } from "@mantine/core";
import type { ContratoTabuleiro } from "../contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useSaidaDoPalco } from "../palco-partida";
import { BotaoHud } from "../hud-palco";
import {
  INSTRUCAO,
  NOMES,
  PRODUTOS,
  criarPartida,
  type CodigoProduto,
  type Pedido,
} from "./partida";
import estilos from "./tabuleiro.module.css";

const MIME_PRODUTO = "application/x-feira-quintal";

function textoPedido(pedido: Pedido) {
  return PRODUTOS
    .map((tipo) => {
      const n = pedido[tipo];
      if (!n) return "";
      return `${NOMES[tipo][2]} ${n} ${NOMES[tipo][n === 1 ? 0 : 1]}`;
    })
    .filter(Boolean)
    .join(" · ");
}

export function TabuleiroFeira({
  pedidos,
  aoAgir,
  aoConcluir,
  aoMudarPausa,
  aoReiniciar,
  aoEscolherFase,
  registrarObterDica,
}: ContratoTabuleiro & { pedidos: Pedido[] }) {
  const partida = useMemo(() => criarPartida(pedidos), [pedidos]);
  const [, forcar] = useState(0);
  const [aviso, informar] = useState(INSTRUCAO);
  const [pausa, pausar] = useState(false);
  const [sobreCesta, setSobreCesta] = useState(false);
  const arraste = useRef<number | null>(null);
  const ignorarClique = useRef(false);
  const cestaRef = useRef<HTMLDivElement>(null);
  const bancaRef = useRef<HTMLDivElement>(null);
  const camada = useCamadaDoPalco();
  const saida = useSaidaDoPalco();

  const sincronizar = useCallback(() => forcar((n) => n + 1), []);

  useEffect(() => {
    partida.reiniciar();
    informar(INSTRUCAO);
    sincronizar();
  }, [partida, sincronizar]);

  useEffect(() => {
    registrarObterDica(() => partida.dica());
    return () => registrarObterDica(null);
  }, [partida, registrarObterDica]);

  function acrescentar(tipo: CodigoProduto) {
    if (pausa) return;
    const msg = partida.acrescentar(tipo);
    if (msg == null) return;
    aoAgir?.();
    informar(msg);
    sincronizar();
  }

  function remover(indice: number, tipo: CodigoProduto) {
    if (pausa) return;
    const msg = partida.remover(indice);
    if (msg == null) return;
    aoAgir?.();
    informar(msg);
    sincronizar();
    queueMicrotask(() => {
      const naCesta = cestaRef.current?.children[indice] as HTMLElement | undefined
        ?? cestaRef.current?.children[indice - 1] as HTMLElement | undefined;
      const naBanca = bancaRef.current?.querySelector<HTMLElement>(`[data-produto="${tipo}"]`);
      (naCesta ?? naBanca)?.focus();
    });
  }

  function conferir() {
    if (pausa) return;
    const resultado = partida.conferir();
    if (resultado == null) return;
    aoAgir?.();
    if (resultado === "erro") {
      informar(partida.diferenca() ?? "Ajuste a cesta.");
      sincronizar();
      return;
    }
    if (resultado === "proximo") {
      informar("Novo pedido.");
      sincronizar();
      return;
    }
    if (resultado === "ok") {
      informar("Pedido certo!");
      sincronizar();
      return;
    }
    informar("Feira concluída!");
    sincronizar();
    aoConcluir();
  }

  function mudarPausa(aberta: boolean) {
    pausar(aberta);
    aoMudarPausa?.(aberta);
  }

  function reiniciar() {
    mudarPausa(false);
    partida.reiniciar();
    informar(INSTRUCAO);
    sincronizar();
    aoReiniciar?.();
  }

  const estado = partida.estado();
  const cesta = partida.cesta();
  const pedido = partida.pedido();
  const editando = estado === "editando" && !pausa;
  const concluida = estado === "concluida";

  return (
    <div className={estilos.raiz}>
      <NoHud lugar="titulo">
        <span aria-live="polite">Pedido {partida.rodada() + 1} / 3</span>
      </NoHud>
      <NoHud lugar="contador">
        <BotaoHud icone="pausar" somenteIcone onClick={() => mudarPausa(true)}>
          Pausar
        </BotaoHud>
      </NoHud>

      <div className={estilos.painel}>
        <div className={estilos.superficie}>
          <h2>Pedido</h2>
          <div className={estilos.pedido} aria-live="polite">{textoPedido(pedido)}</div>
        </div>

        <div className={estilos.superficie} aria-label="Banca">
          <div className={estilos.banca} ref={bancaRef} role="group" aria-label="Produtos da banca">
            {PRODUTOS.map((tipo) => (
              <button
                key={tipo}
                type="button"
                data-produto={tipo}
                disabled={!editando}
                draggable={editando}
                aria-label={`Acrescentar ${NOMES[tipo][0]}`}
                onClick={() => {
                  if (ignorarClique.current) {
                    ignorarClique.current = false;
                    return;
                  }
                  acrescentar(tipo);
                }}
                onDragStart={(e) => {
                  if (!editando) {
                    e.preventDefault();
                    return;
                  }
                  arraste.current = tipo;
                  ignorarClique.current = true;
                  e.dataTransfer.setData(MIME_PRODUTO, String(tipo));
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onDragEnd={() => {
                  arraste.current = null;
                  setSobreCesta(false);
                  // Clique fantasma após o arraste: consumir uma vez.
                  window.setTimeout(() => {
                    ignorarClique.current = false;
                  }, 0);
                }}
              >
                {NOMES[tipo][2]}
                <small>{NOMES[tipo][0]}</small>
              </button>
            ))}
          </div>
        </div>

        <div
          className={estilos.cestaShell}
          data-sobre={sobreCesta ? "1" : undefined}
          onDragOver={(e) => {
            if (!editando) return;
            if (![...e.dataTransfer.types].includes(MIME_PRODUTO)) return;
            e.preventDefault();
            setSobreCesta(true);
          }}
          onDragLeave={() => setSobreCesta(false)}
          onDrop={(e) => {
            e.preventDefault();
            setSobreCesta(false);
            if (!editando) return;
            const bruto = e.dataTransfer.getData(MIME_PRODUTO);
            if (!/^[012]$/.test(bruto)) return;
            // Contagem única: o drop acrescenta; o clique pós-arraste é ignorado.
            ignorarClique.current = true;
            acrescentar(Number(bruto) as CodigoProduto);
          }}
        >
          <h2>Cesta</h2>
          <div className={estilos.cesta} ref={cestaRef} role="list" aria-label="Itens na cesta">
            {cesta.length === 0 ? (
              <span className={estilos.vazia}>Cesta vazia</span>
            ) : (
              cesta.map((tipo, indice) => (
                <button
                  key={`${indice}-${tipo}`}
                  type="button"
                  disabled={!editando}
                  aria-label={`Retirar ${NOMES[tipo as CodigoProduto][0]}`}
                  onClick={() => remover(indice, tipo as CodigoProduto)}
                >
                  {NOMES[tipo as CodigoProduto][2]}
                </button>
              ))
            )}
          </div>
        </div>

        <button
          type="button"
          className={estilos.conferir}
          disabled={concluida || pausa}
          onClick={conferir}
        >
          {estado === "pedido_ok" ? "Próximo pedido" : "Conferir pedido"}
        </button>
        <p className={estilos.aviso} role="status">{aviso}</p>
      </div>

      <Modal opened={pausa} onClose={() => mudarPausa(false)} title="Pausa" centered portalProps={camada}>
        <details>
          <summary>Como jogar</summary>
          <p>
            {INSTRUCAO} Toque ou arraste da banca para a cesta. Toque num item da cesta para
            retirar. Conferir pedido compara cada tipo.
          </p>
        </details>
        <BotaoHud icone="continuar" onClick={() => mudarPausa(false)}>
          Continuar
        </BotaoHud>
        <BotaoHud icone="recomecar" onClick={reiniciar}>
          Recomeçar
        </BotaoHud>
        {saida && <Link href={saida}>Sair</Link>}
        {aoEscolherFase && (
          <BotaoHud icone="fases" onClick={aoEscolherFase}>
            Escolher fase
          </BotaoHud>
        )}
      </Modal>
    </div>
  );
}
