"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Drawer, Modal, Stack, Text, Title, UnstyledButton } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useDesenvolvimento } from "@/componentes/contexto-desenvolvimento";
import { mensagemErroAmigavel } from "@/componentes/feedback";
import {
  concluirJogo,
  ErroApi,
  iniciarJogo,
  type ConteudoPartida,
  type FaseJogoResumo,
  type InicioPartida,
  type JogoResumo,
} from "@/lib/api";
import { novaChaveOperacao } from "@/lib/chave-operacao";
import { consultaCatalogoJogos } from "@/lib/filtros-jogos";
import { agruparPorTrilha } from "@/lib/trilhas-jogos";
import { TabuleiroMemoria } from "./tabuleiro-memoria";
import { TabuleiroSequencia } from "./tabuleiro-sequencia";
import { TabuleiroEscolha } from "./tabuleiro-escolha";
import { TabuleiroOrdenacao } from "./tabuleiro-ordenacao";
import { TabuleiroLabirinto } from "./tabuleiro-labirinto";
import { TabuleiroSudoku } from "./tabuleiro-sudoku";
import { TabuleiroRobo } from "./tabuleiro-robo";
import { TabuleiroCores } from "./tabuleiro-cores";
import { TabuleiroContagem } from "./tabuleiro-contagem";
import { TabuleiroClassificar } from "./tabuleiro-classificar";
import { TabuleiroDiferencas } from "./tabuleiro-diferencas";
import { TabuleiroTracado } from "./tabuleiro-tracado";
import type { ContratoTabuleiro, ObterDica } from "./contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useTemaDoPalco } from "./palco-partida";
import { BotaoHud, CarregandoPalco, PainelPalco, TituloHud } from "./hud-palco";
import { temaDoJogo, variaveisDoTema } from "./temas-palco";
import estilos from "./jogos.module.css";
import { fasesDaTrilhaDe, tipoComemoracao } from "@/lib/comemoracao-jogo";
import { prepararSomComemoracao } from "@/lib/som-comemoracao";
import { ComemoracaoJogo } from "./comemoracao-jogo";
import { tabuleiroSobDemanda } from "./tabuleiro-sob-demanda";

// Ticket 11: o Barquinho (2D) só é baixado quando a partida é dele; os demais jogos não pagam o peso.
const TabuleiroBarquinho = tabuleiroSobDemanda(
  () => import("./barquinho/tabuleiro-barquinho").then((m) => m.TabuleiroBarquinho),
  "Preparando o rio…",
);
// V2-JOGOS-2D, ticket 02: Trilha das Estrelas pela mesma carga sob demanda (J2D-04).
const TabuleiroEstrelas = tabuleiroSobDemanda(
  () => import("./estrelas/tabuleiro-estrelas").then((m) => m.TabuleiroEstrelas),
  "Preparando a floresta…",
);

const ROTULOS_ESTADO_FASE: Record<FaseJogoResumo["estado"], string> = {
  nao_explorada: "Não explorada",
  experimentada: "Experimentada",
  concluida: "Concluída",
};

type Mesa = InicioPartida & { chave: string };
type Etapa =
  | { tipo: "erro"; mensagem: string }
  | { tipo: "abrindo" | "salvando" }
  | { tipo: "jogando"; mesa: Mesa }
  | { tipo: "pendente"; mesa: Mesa; erro: string }
  | { tipo: "salva" }
  | { tipo: "indisponivel" };

function Tabuleiro({
  conteudo,
  aoConcluir,
  registrarObterDica,
  aoEscolherFase,
}: {
  conteudo: ConteudoPartida;
} & ContratoTabuleiro) {
  switch (conteudo.tipo) {
    case "memoria":
      return (
        <TabuleiroMemoria
          cartas={conteudo.cartas}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "sequencia":
      return (
        <TabuleiroSequencia
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "escolha":
      return (
        <TabuleiroEscolha
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "ordenacao":
      return (
        <TabuleiroOrdenacao
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "labirinto":
      return (
        <TabuleiroLabirinto
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "sudoku":
      return (
        <TabuleiroSudoku
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "robo":
      return (
        <TabuleiroRobo
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "cores":
      return (
        <TabuleiroCores
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "contagem":
      return (
        <TabuleiroContagem
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "classificar":
      return (
        <TabuleiroClassificar
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "diferencas":
      return (
        <TabuleiroDiferencas
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "tracado":
      return (
        <TabuleiroTracado
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "barquinho":
      return (
        <TabuleiroBarquinho
          fase={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
        />
      );
    case "estrelas":
      return (
        <TabuleiroEstrelas
          fase={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoEscolherFase={aoEscolherFase}
        />
      );
  }
}

export function PartidaJogo({
  jogo,
  fase,
  retorno,
}: {
  jogo: JogoResumo;
  fase: FaseJogoResumo;
  retorno: string;
}) {
  const { pessoaId, caminho } = useDesenvolvimento();
  const busca = useSearchParams();
  const ehCelular = useMediaQuery("(max-width: 47.99em)", true);
  const [etapa, setEtapa] = useState<Etapa>({ tipo: "abrindo" });
  const [modalDicaAberto, setModalDicaAberto] = useState(false);
  const [escolhaFaseAberta, setEscolhaFaseAberta] = useState(false);
  const [dicaDaPartida, setDicaDaPartida] = useState<string | null>(null);
  const [dicaPronta, setDicaPronta] = useState(false);
  const requisicao = useRef<AbortController | null>(null);
  const obterDicaRef = useRef<ObterDica | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const focoEstado = useRef<HTMLHeadingElement>(null);
  // PAL-IM-01: cenário, HUD, dica, estados e comemoração com a cara do jogo.
  const tema = useMemo(() => {
    const doJogo = temaDoJogo(jogo.tipoMecanica);
    return { id: doJogo.id, variaveis: variaveisDoTema(doJogo) };
  }, [jogo.tipoMecanica]);
  useTemaDoPalco(tema);
  const camada = useCamadaDoPalco();

  const consultaCatalogo = consultaCatalogoJogos({
    categoria: busca.get("categoria"),
    fases: busca.get("fases"),
  });
  const proximaFase = useMemo(
    () => jogo.fases.find((item) => item.numero === fase.numero + 1) ?? null,
    [jogo.fases, fase.numero],
  );
  const hrefProximaFase = proximaFase
    ? `${caminho}/biblioteca/jogos/${jogo.id}/fases/${proximaFase.numero}/jogar${consultaCatalogo}`
    : null;
  /** Comemora a trilha só quando todas as fases dela estão confirmadas (E5-ACE-13, JOG-V2-04). */
  const comemoracao = tipoComemoracao(jogo.fases, fase.numero);
  const fasesNaTrilha = fasesDaTrilhaDe(jogo.fases, fase.numero).length;
  // JOG-V2-04: Rever uma fase abre a escolha de fase do catálogo, que recarrega o progresso confirmado.
  const hrefReverFase = `${retorno}${retorno.includes("?") ? "&" : "?"}escolher=${encodeURIComponent(jogo.id)}`;

  // Ticket 15: Escolher fase só depois de concluir a trilha inteira. Na Trilha das Estrelas, fica
  // dentro da pausa (V2-PALCO 04B, DEC-06); nos demais jogos, no HUD.
  const escolhaLiberada = jogo.fases.length > 0 && jogo.fases.every((item) => item.estado === "concluida");
  const escolhaNaPausa = jogo.tipoMecanica === "estrelas";
  const abrirEscolhaFase = useCallback(() => setEscolhaFaseAberta(true), []);

  const registrarObterDica = useCallback((obter: ObterDica | null) => {
    obterDicaRef.current = obter;
    setDicaPronta(obter != null);
  }, []);

  useEffect(() => {
    titulo.current?.focus();
    return () => requisicao.current?.abort();
  }, []);

  useEffect(() => {
    if (
      etapa.tipo === "pendente" ||
      etapa.tipo === "indisponivel" ||
      etapa.tipo === "erro"
    ) {
      focoEstado.current?.focus();
    }
  }, [etapa.tipo]);

  function acessoIndisponivel(erro: unknown) {
    return erro instanceof ErroApi && [401, 403, 404].includes(erro.status ?? 0);
  }

  const comecar = useCallback(async () => {
    if (requisicao.current) return;
    const controle = new AbortController();
    requisicao.current = controle;
    setModalDicaAberto(false);
    setDicaDaPartida(null);
    setDicaPronta(false);
    obterDicaRef.current = null;
    setEtapa({ tipo: "abrindo" });
    try {
      const partida = await iniciarJogo(
        pessoaId,
        jogo.id,
        fase.numero,
        controle.signal,
      );
      if (!controle.signal.aborted) {
        setEtapa({
          tipo: "jogando",
          mesa: { ...partida, chave: novaChaveOperacao() },
        });
      }
    } catch (erro) {
      if (controle.signal.aborted) return;
      setEtapa(
        acessoIndisponivel(erro)
          ? { tipo: "indisponivel" }
          : {
              tipo: "erro",
              mensagem: mensagemErroAmigavel(
                erro,
                "Não foi possível abrir a fase.",
              ),
            },
      );
    } finally {
      if (requisicao.current === controle) requisicao.current = null;
    }
  }, [pessoaId, jogo.id, fase.numero]);

  useEffect(() => {
    const inicio = window.setTimeout(() => void comecar(), 0);
    return () => {
      window.clearTimeout(inicio);
      requisicao.current?.abort();
      requisicao.current = null;
    };
  }, [comecar]);

  async function salvar(mesa: Mesa) {
    if (requisicao.current) return;
    const controle = new AbortController();
    requisicao.current = controle;
    // Ainda no toque que concluiu: libera o áudio sem tocar nada (JOG-V2-05).
    prepararSomComemoracao();
    setEtapa({ tipo: "salvando" });
    try {
      await concluirJogo(
        pessoaId,
        jogo.id,
        fase.numero,
        { versao: mesa.versao, chave: mesa.chave },
        controle.signal,
      );
      if (!controle.signal.aborted) {
        // JOG-V2-07: a comemoração só abre depois da confirmação do servidor.
        setEtapa({ tipo: "salva" });
      }
    } catch (erro) {
      if (controle.signal.aborted) return;
      if (acessoIndisponivel(erro)) {
        setEtapa({ tipo: "indisponivel" });
      } else if (erro instanceof ErroApi && erro.status === 409) {
        setEtapa({ tipo: "erro", mensagem: erro.message });
      } else {
        setEtapa({
          tipo: "pendente",
          mesa,
          erro: mensagemErroAmigavel(
            erro,
            "Tente confirmar o registro desta fase novamente.",
          ),
        });
      }
    } finally {
      if (requisicao.current === controle) requisicao.current = null;
    }
  }

  function abrirDica() {
    // Recalcula a cada pedido: no labirinto, na entrega e na memória a dica
    // depende da posição atual (E5-F04). Sem dica nova, mantém a anterior.
    if (etapa.tipo === "jogando" && obterDicaRef.current) {
      const gerada = obterDicaRef.current();
      if (gerada) setDicaDaPartida(gerada);
      else if (dicaDaPartida == null) return;
    } else if (dicaDaPartida == null) {
      return;
    }
    setModalDicaAberto(true);
  }

  const podeAbrirDica =
    dicaDaPartida != null || (etapa.tipo === "jogando" && dicaPronta);

  return (
    <Stack gap="lg" className={estilos.mesaPartida}>
      {/* PAL-02 e 01B: título curto em placa sobre o cenário; Dica e Escolher fase nos controles. */}
      <TituloHud>
        <h1 ref={titulo} tabIndex={-1}>
          {jogo.nome} · Fase {fase.numero}
        </h1>
        <p>{fase.titulo}</p>
      </TituloHud>
      <NoHud lugar="acoes">
        {escolhaLiberada && !escolhaNaPausa ? (
          <BotaoHud icone="fases" onClick={() => setEscolhaFaseAberta(true)}>
            Escolher fase
          </BotaoHud>
        ) : null}
        <BotaoHud icone="dica" onClick={abrirDica} disabled={!podeAbrirDica}>
          Dica
        </BotaoHud>
      </NoHud>

      <Drawer
        opened={escolhaFaseAberta}
        onClose={() => setEscolhaFaseAberta(false)}
        position={ehCelular ? "bottom" : "right"}
        title="Escolher fase"
        padding="md"
        size={ehCelular ? "auto" : "md"}
        portalProps={camada}
        classNames={{ content: estilos.painelTema, header: estilos.painelTema }}
      >
        <Stack gap="md">
          {agruparPorTrilha(jogo.fases).map((grupo, _indice, grupos) => (
            <Stack key={grupo.trilha} gap="xs">
              {grupos.length > 1 ? (
                <Title order={3} size="sm">
                  {grupo.nome}
                </Title>
              ) : null}
              {grupo.fases.map((item) => {
                const atual = item.numero === fase.numero;
                const href = `${caminho}/biblioteca/jogos/${jogo.id}/fases/${item.numero}/jogar${consultaCatalogo}`;
                const conteudo = (
                  <>
                    <Text fw={600} size="sm">
                      Fase {item.numero} · {item.titulo}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {ROTULOS_ESTADO_FASE[item.estado]}
                      {atual ? " · atual" : ""}
                    </Text>
                  </>
                );
                const estilo = {
                  display: "block" as const,
                  minHeight: 44,
                  padding: "0.65rem 0.75rem",
                  borderRadius: 8,
                  border: "1px solid #C9D8F2",
                  opacity: atual ? 0.7 : 1,
                };
                if (!atual && !item.liberada) {
                  return (
                    <div
                      key={item.numero}
                      aria-disabled="true"
                      aria-label={`Fase ${item.numero}, ${item.titulo}, bloqueada até concluir as anteriores`}
                      style={{ ...estilo, opacity: 0.5 }}
                    >
                      {conteudo}
                      <Text size="xs" c="dimmed">
                        Bloqueada: siga a trilha
                      </Text>
                    </div>
                  );
                }
                if (atual) {
                  return (
                    <div
                      key={item.numero}
                      aria-current="page"
                      aria-label={`Fase ${item.numero}, ${item.titulo}, ${ROTULOS_ESTADO_FASE[item.estado]}`}
                      style={estilo}
                    >
                      {conteudo}
                    </div>
                  );
                }
                return (
                  <UnstyledButton
                    key={item.numero}
                    type="button"
                    component={Link}
                    href={href}
                    aria-label={`Fase ${item.numero}, ${item.titulo}, ${ROTULOS_ESTADO_FASE[item.estado]}`}
                    onClick={() => setEscolhaFaseAberta(false)}
                    style={estilo}
                  >
                    {conteudo}
                  </UnstyledButton>
                );
              })}
            </Stack>
          ))}
        </Stack>
      </Drawer>

      {/* PAL-IM-03: a dica é um balão do mundo do jogo; o Modal só cuida de foco, Esc e leitor de tela. */}
      <Modal.Root
        opened={modalDicaAberto}
        onClose={() => setModalDicaAberto(false)}
        centered
        size="md"
        portalProps={camada}
        transitionProps={{ transition: "pop", duration: 150 }}
        aria-describedby="conteudo-dica-partida"
      >
        <Modal.Overlay backgroundOpacity={0.35} />
        <Modal.Content className={estilos.balaoDica}>
          <Modal.Body p={0}>
            <div className={estilos.cabecaBalao}>
              <span className={estilos.emblemaBalao} aria-hidden="true" />
              <Modal.Title className={estilos.tituloBalao}>{jogo.nome}</Modal.Title>
            </div>
            <div id="conteudo-dica-partida" className={estilos.textoBalao}>
              <h3>Como jogar</h3>
              <p>{jogo.instrucoes}</p>
              <h3>Dica desta fase</h3>
              <p role="status">{dicaDaPartida ?? fase.objetivo}</p>
            </div>
            <BotaoHud principal onClick={() => setModalDicaAberto(false)} className={estilos.fecharBalao}>
              Fechar
            </BotaoHud>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>

      {etapa.tipo === "erro" ? (
        <PainelPalco alerta titulo="Não foi possível continuar" refTitulo={focoEstado}>
          <p>{etapa.mensagem}</p>
          <BotaoHud principal icone="recomecar" onClick={() => void comecar()}>
            Tentar novamente
          </BotaoHud>
        </PainelPalco>
      ) : null}

      {etapa.tipo === "abrindo" ? <CarregandoPalco rotulo="Preparando a fase…" /> : null}

      {etapa.tipo === "jogando" ? (
        <Tabuleiro
          conteudo={etapa.mesa.conteudo}
          aoConcluir={() => void salvar(etapa.mesa)}
          registrarObterDica={registrarObterDica}
          aoEscolherFase={escolhaLiberada && escolhaNaPausa ? abrirEscolhaFase : undefined}
        />
      ) : null}

      {etapa.tipo === "salvando" ? <CarregandoPalco rotulo="Confirmando a conclusão…" /> : null}

      {etapa.tipo === "pendente" ? (
        // PAL-IM-04 e 10: sem sucesso falso; a fase só conta depois da confirmação do servidor.
        <PainelPalco alerta titulo="Salvamento pendente" refTitulo={focoEstado}>
          <p>Você terminou a fase. O registro ainda precisa ser confirmado.</p>
          <p>{etapa.erro}</p>
          <BotaoHud principal icone="recomecar" onClick={() => void salvar(etapa.mesa)}>
            Tentar salvar novamente
          </BotaoHud>
        </PainelPalco>
      ) : null}

      <ComemoracaoJogo
        aberta={etapa.tipo === "salva"}
        tipo={comemoracao}
        nomeJogo={jogo.nome}
        faseNumero={fase.numero}
        fasesNaTrilha={fasesNaTrilha}
        aoJogarDeNovo={() => void comecar()}
        hrefProxima={hrefProximaFase}
        hrefOutroJogo={retorno}
        hrefReverFase={hrefReverFase}
        portalProps={camada}
      />

      {etapa.tipo === "indisponivel" ? (
        <PainelPalco titulo="Acesso à fase indisponível" refTitulo={focoEstado} />
      ) : null}
    </Stack>
  );
}
