"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button, Group, Stack, Text, UnstyledButton, VisuallyHidden } from "@mantine/core";
import type { CenaOrdenacao, ConteudoOrdenacao } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { dicaOrdenacao } from "./dicas-jogos";
import { Figura, TextoComFiguras } from "./figura";
import { objetoDaFigura } from "@/lib/objetos-figuras";
import { NoHud } from "./palco-partida";
import cena from "./ordenacao.module.css";
import estilos from "./jogos.module.css";

/** Cenário do motor de Ordenação por título (id do tema do palco). */
export type VarianteOrdenacao = "historias" | "palavra" | "menor";

/** Letra ou número: a peça já mostra o próprio nome (Forme a palavra, Do menor ao maior). */
function autodescritiva(cenaItem: CenaOrdenacao) {
  return cenaItem.nome === cenaItem.simbolo;
}

function mesmaOrdem(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((id, indice) => id === b[indice]);
}

/**
 * Motor de Ordenação (V2-PALCO 05, lotes visuais): Histórias em cenas (cinema), Forme a palavra
 * (oficina) e Do menor ao maior (pista das placas) com cenário próprio e DIF/EST.
 */
export function TabuleiroOrdenacao({
  conteudo,
  varianteOrdenacao,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: {
  conteudo: ConteudoOrdenacao;
  /** `historias` = cinema; `palavra` = oficina de tipos; `menor` = pista das placas; omitido = layout padrão. */
  varianteOrdenacao?: VarianteOrdenacao;
} & ContratoTabuleiro) {
  const [fila, setFila] = useState<CenaOrdenacao[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [focoDisponivel, setFocoDisponivel] = useState(0);
  const [destacada, setDestacada] = useState<string | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const concluiu = useRef(false);
  const imersivo = Boolean(varianteOrdenacao);

  const pecas = conteudo.cenas.every(autodescritiva);
  const rotuloCena = (cenaItem: CenaOrdenacao) =>
    conteudo.ocultarNomes
      ? (objetoDaFigura(cenaItem.simbolo) ?? `Cena ${conteudo.cenas.findIndex((c) => c.id === cenaItem.id) + 1}`)
      : cenaItem.nome;
  const mostrarNome = (cenaItem: CenaOrdenacao) => !conteudo.ocultarNomes && !autodescritiva(cenaItem);

  const disponiveis = useMemo(
    () => conteudo.cenas.filter((cenaItem) => !fila.some((item) => item.id === cenaItem.id)),
    [conteudo.cenas, fila],
  );

  useEffect(() => {
    raiz.current?.focus();
  }, []);

  useEffect(() => {
    if (focoDisponivel >= disponiveis.length) {
      setFocoDisponivel(Math.max(0, disponiveis.length - 1));
    }
  }, [disponiveis.length, focoDisponivel]);

  // Dica em dois níveis (ticket 09): o nível volta ao 1º quando a fila muda.
  const filaAtual = useRef(fila);
  filaAtual.current = fila;
  const pedidosDica = useRef({ chave: "", nivel: 0 });

  useEffect(() => {
    registrarObterDica(() => {
      const colocadas = filaAtual.current.map((cenaItem) => cenaItem.id);
      const chave = colocadas.join(",");
      const pedidos = pedidosDica.current;
      pedidos.nivel = pedidos.chave === chave ? pedidos.nivel + 1 : 1;
      pedidos.chave = chave;
      const texto = dicaOrdenacao(conteudo, colocadas, pedidos.nivel);
      setMensagem(texto);
      let certas = 0;
      while (certas < colocadas.length && colocadas[certas] === conteudo.ordemCorreta[certas]) certas += 1;
      const proxima = conteudo.ordemCorreta[certas];
      setDestacada(proxima && pedidos.nivel >= 2 ? proxima : null);
      return texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  function colocar(cenaItem: CenaOrdenacao) {
    // Com intrusas sobra peça: a fila não passa do número de espaços.
    if (concluiu.current || fila.length >= conteudo.ordemCorreta.length || fila.some((item) => item.id === cenaItem.id)) {
      if (fila.length >= conteudo.ordemCorreta.length) setMensagem("Todos os espaços estão ocupados. Use Desfazer para trocar.");
      return;
    }
    // DIF: a primeira peça colocada dá a largada no tempo da tentativa.
    aoAgir?.();
    const proxima = [...fila, cenaItem];
    setFila(proxima);
    setMensagem("");
    setDestacada(null);
    if (proxima.length !== conteudo.ordemCorreta.length) return;
    if (mesmaOrdem(proxima.map((item) => item.id), conteudo.ordemCorreta)) {
      concluiu.current = true;
      aoConcluir();
      return;
    }
    setMensagem("Ainda não está na ordem. Use Desfazer e tente de novo.");
  }

  function desfazer() {
    if (concluiu.current || fila.length === 0) return;
    setFila((atual) => atual.slice(0, -1));
    setMensagem("");
    setDestacada(null);
  }

  function aoTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Backspace" || evento.key === "Delete") {
      evento.preventDefault();
      desfazer();
      return;
    }
    if (disponiveis.length === 0) return;
    if (evento.key === "ArrowRight" || evento.key === "ArrowDown") {
      evento.preventDefault();
      setFocoDisponivel((atual) => (atual + 1) % disponiveis.length);
      return;
    }
    if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") {
      evento.preventDefault();
      setFocoDisponivel((atual) => (atual - 1 + disponiveis.length) % disponiveis.length);
      return;
    }
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      const cenaItem = disponiveis[focoDisponivel];
      if (cenaItem) colocar(cenaItem);
    }
  }

  const alertaIntrusas = conteudo.intrusas
    ? pecas
      ? conteudo.intrusas === 1
        ? "Atenção: uma peça sobra e fica de fora."
        : `Atenção: ${conteudo.intrusas} peças sobram e ficam de fora.`
      : conteudo.intrusas === 1
        ? "Atenção: uma cena não faz parte da história e fica de fora."
        : `Atenção: ${conteudo.intrusas} cenas não fazem parte da história e ficam de fora.`
    : null;

  if (imersivo) {
    return (
      <div
        className={cena.mesa}
        data-variante={varianteOrdenacao}
        data-testid="mesa-ordenacao"
        ref={raiz}
        tabIndex={0}
        onKeyDown={aoTeclado}
      >
        <div className={cena.bancada}>
          <p className={cena.enunciado}>
            <TextoComFiguras texto={conteudo.enunciado} />
          </p>

          <ol
            className={cena.fila}
            aria-label={pecas ? "Peças na ordem escolhida" : "Cenas na ordem escolhida"}
          >
            {conteudo.ordemCorreta.map((_, indice) => {
              const item = fila[indice];
              return (
                <li
                  key={`slot-${indice}`}
                  className={cena.slot}
                  data-preenchido={Boolean(item)}
                >
                  {item ? (
                    <>
                      <span aria-hidden={!pecas}>
                        <Figura simbolo={item.simbolo} />
                      </span>
                      {mostrarNome(item) ? <VisuallyHidden>{item.nome}</VisuallyHidden> : null}
                      {conteudo.ocultarNomes ? <VisuallyHidden>{rotuloCena(item)}</VisuallyHidden> : null}
                    </>
                  ) : (
                    <span aria-hidden="true">{indice + 1}</span>
                  )}
                </li>
              );
            })}
          </ol>

          {alertaIntrusas ? <p className={cena.alerta}>{alertaIntrusas}</p> : null}

          <div
            className={cena.pecas}
            role="group"
            aria-label={pecas ? "Peças para ordenar" : "Cenas para ordenar"}
          >
            {disponiveis.map((item, indice) => (
              <UnstyledButton
                key={item.id}
                className={cena.peca}
                data-foco={indice === focoDisponivel}
                data-dica={destacada === item.id}
                onClick={() => {
                  setFocoDisponivel(indice);
                  colocar(item);
                }}
                aria-label={`Colocar ${rotuloCena(item)}`}
              >
                <span aria-hidden="true">
                  <Figura simbolo={item.simbolo} />
                </span>
                {mostrarNome(item) ? <span className={cena.nome}>{item.nome}</span> : null}
              </UnstyledButton>
            ))}
          </div>

          <button
            type="button"
            className={cena.desfazer}
            onClick={desfazer}
            disabled={fila.length === 0 || concluiu.current}
          >
            Desfazer
          </button>

          <NoHud lugar="jogo">
            <p className={cena.mensagem} role="status">
              {mensagem}
            </p>
          </NoHud>
        </div>
      </div>
    );
  }

  return (
    <Stack gap="md" ref={raiz} tabIndex={0} onKeyDown={aoTeclado} className={estilos.ordenacao}>
      <Text fw={600} size="lg">
        <TextoComFiguras texto={conteudo.enunciado} />
      </Text>

      <Stack gap="xs">
        <Text size="sm" fw={600}>
          {pecas ? "Sua resposta" : "Sua história"}
        </Text>
        <ol className={estilos.filaOrdenacao} aria-label={pecas ? "Peças na ordem escolhida" : "Cenas na ordem escolhida"}>
          {conteudo.ordemCorreta.map((_, indice) => {
            const item = fila[indice];
            return (
              <li key={`slot-${indice}`} className={estilos.slotOrdenacao} data-preenchido={Boolean(item)}>
                <span className={estilos.numeroCarta}>{indice + 1}</span>
                {item ? (
                  <>
                    <span className={estilos.figura} aria-hidden={!pecas}>
                      <Figura simbolo={item.simbolo} />
                    </span>
                    {mostrarNome(item) ? <span className={estilos.nomeFigura}>{item.nome}</span> : null}
                    {conteudo.ocultarNomes ? <VisuallyHidden>{rotuloCena(item)}</VisuallyHidden> : null}
                  </>
                ) : (
                  <span className={estilos.nomeFigura}>Espaço livre</span>
                )}
              </li>
            );
          })}
        </ol>
      </Stack>

      <Stack gap="xs">
        <Text size="sm" fw={600}>
          {pecas ? "Peças disponíveis" : "Cenas disponíveis"}
        </Text>
        {alertaIntrusas ? (
          <Text size="sm" c="dimmed">
            {alertaIntrusas}
          </Text>
        ) : null}
        <div className={estilos.gradePecas} role="group" aria-label={pecas ? "Peças para ordenar" : "Cenas para ordenar"}>
          {disponiveis.map((item, indice) => (
            <UnstyledButton
              key={item.id}
              className={estilos.pecaAcao}
              data-foco={indice === focoDisponivel}
              onClick={() => {
                setFocoDisponivel(indice);
                colocar(item);
              }}
              aria-label={`Colocar ${rotuloCena(item)}`}
            >
              <span className={estilos.figura} aria-hidden="true">
                <Figura simbolo={item.simbolo} />
              </span>
              {mostrarNome(item) ? <span className={estilos.nomeFigura}>{item.nome}</span> : null}
            </UnstyledButton>
          ))}
          {disponiveis.length === 0 ? (
            <Text size="sm" c="dimmed">
              {pecas ? "Todas as peças já estão na resposta." : "Todas as cenas já estão na história."}
            </Text>
          ) : null}
        </div>
      </Stack>

      <Group>
        <Button variant="light" onClick={desfazer} disabled={fila.length === 0 || concluiu.current}>
          Desfazer
        </Button>
      </Group>

      <Text size="sm" role="status">
        {mensagem}
      </Text>
    </Stack>
  );
}
