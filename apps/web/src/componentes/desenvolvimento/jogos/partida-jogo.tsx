"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Modal, Stack } from "@mantine/core";
import { useDesenvolvimento } from "@/componentes/contexto-desenvolvimento";
import { mensagemErroAmigavel } from "@/componentes/feedback";
import {
  concluirJogo,
  ErroApi,
  expirarJogo,
  iniciarJogo,
  type ConteudoPartida,
  type FaseJogoResumo,
  type InicioPartida,
  type JogoResumo,
  type NivelJogo,
  type ResultadoTentativa,
} from "@/lib/api";
import { novaChaveOperacao } from "@/lib/chave-operacao";
import { consultaCatalogoJogos } from "@/lib/filtros-jogos";
import { primeiraFasePendente } from "@/lib/catalogo-visual-jogos";
import { rotuloNivel, type NivelMapa } from "@/lib/mapa-fases";
import { TabuleiroMemoria } from "./tabuleiro-memoria";
import { TabuleiroSequencia } from "./tabuleiro-sequencia";
import { TabuleiroEscolha } from "./tabuleiro-escolha";
import { TabuleiroOrdenacao, type VarianteOrdenacao } from "./tabuleiro-ordenacao";
import { TabuleiroLabirinto } from "./tabuleiro-labirinto";
import { TabuleiroSudoku } from "./tabuleiro-sudoku";
import { TabuleiroRobo } from "./tabuleiro-robo";
import { TabuleiroCores } from "./tabuleiro-cores";
import { TabuleiroContagem } from "./tabuleiro-contagem";
import { TabuleiroClassificar } from "./tabuleiro-classificar";
import { TabuleiroDiferencas } from "./tabuleiro-diferencas";
import { TabuleiroTracado } from "./tabuleiro-tracado";
import type { ContratoTabuleiro, ObterDica } from "./contrato-tabuleiro";
import { NoHud, useCamadaDoPalco, useSaidaDoPalco, useTemaDoPalco } from "./palco-partida";
import { BotaoHud, CarregandoPalco, IndicadorTempo, PainelPalco, TituloHud } from "./hud-palco";
import { useTempoDaTentativa } from "./tempo-partida";
import { temaDoJogo, variaveisDoTema } from "./temas-palco";
import estilos from "./jogos.module.css";
import { fasesDaTrilhaDe, tipoComemoracao } from "@/lib/comemoracao-jogo";
import { prepararSomComemoracao } from "@/lib/som-comemoracao";
import { ComemoracaoJogo } from "./comemoracao-jogo";
import { MapaFases } from "./mapa-fases";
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
// V2-JOGOS-2D, ticket 03: Jardim dos Cristais.
const TabuleiroCristais = tabuleiroSobDemanda(
  () => import("./cristais/tabuleiro-cristais").then((m) => m.TabuleiroCristais),
  "Preparando o jardim…",
);

const TabuleiroCobrinha = tabuleiroSobDemanda(
  () => import("./cobrinha/tabuleiro").then(m => m.TabuleiroCobrinha),
  "Preparando a clareira…",
);

const TabuleiroOrquestra = tabuleiroSobDemanda(
  () => import("./orquestra/tabuleiro").then((m) => m.TabuleiroOrquestra),
  "Preparando o bosque…",
);

const TabuleiroFeira = tabuleiroSobDemanda(
  () => import("./feira/tabuleiro").then((m) => m.TabuleiroFeira),
  "Preparando a feira…",
);

// PILOTO-01, ticket 13: Canais do Jardim (revisão v1 aceita), pela mesma carga sob demanda.
const TabuleiroCanais = tabuleiroSobDemanda(
  () => import("./canais/tabuleiro").then((m) => m.TabuleiroCanais),
  "Preparando o jardim…",
);

// PILOTO-01, ticket 14: Quebra-cabeça da Clareira (protótipo aprovado), pela mesma carga sob demanda.
const TabuleiroQuebraCabeca = tabuleiroSobDemanda(
  () => import("./quebra-cabeca/tabuleiro").then((m) => m.TabuleiroQuebraCabeca),
  "Preparando a clareira…",
);

/** Mesa da tentativa; `resultado` congela tempo e dica na conclusão, para o reenvio mandar o mesmo. */
type Mesa = InicioPartida & { chave: string; resultado?: ResultadoTentativa };
type Avaliacao = { estrelas: number; melhor: number };
type Etapa =
  | { tipo: "erro"; mensagem: string }
  | { tipo: "abrindo" | "salvando" }
  | { tipo: "jogando"; mesa: Mesa }
  | { tipo: "pendente"; mesa: Mesa; erro: string }
  | { tipo: "salva"; avaliacao: Avaliacao | null; proximoNivel: NivelJogo | null }
  | { tipo: "esgotada" }
  | { tipo: "indisponivel" };

function fasesParaNivel(jogo: JogoResumo, nivel: NivelJogo): FaseJogoResumo[] {
  return jogo.fasesPorNivel?.[nivel] ?? (nivel === (jogo.nivelContinuar ?? "facil") ? jogo.fases : jogo.fases);
}

function Tabuleiro({
  conteudo,
  mesaDeFiguras,
  cartazDeLetra,
  varianteOrdenacao,
  aoConcluir,
  registrarObterDica,
  aoEscolherFase,
  aoAgir,
  aoMudarPausa,
  aoReiniciar,
}: {
  conteudo: ConteudoPartida;
  mesaDeFiguras: boolean;
  cartazDeLetra: boolean;
  varianteOrdenacao?: VarianteOrdenacao;
} & ContratoTabuleiro) {
  switch (conteudo.tipo) {
    case "memoria":
      return (
        <TabuleiroMemoria
          cartas={conteudo.cartas}
          mesaDeFiguras={mesaDeFiguras}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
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
          cartazDeLetra={cartazDeLetra}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
        />
      );
    case "ordenacao":
      return (
        <TabuleiroOrdenacao
          conteudo={conteudo}
          varianteOrdenacao={varianteOrdenacao}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
        />
      );
    case "labirinto":
      return (
        <TabuleiroLabirinto
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
        />
      );
    case "sudoku":
      return (
        <TabuleiroSudoku
          conteudo={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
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
          aoAgir={aoAgir}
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
          aoAgir={aoAgir}
          aoMudarPausa={aoMudarPausa}
          aoReiniciar={aoReiniciar}
        />
      );
    case "cobrinha":
      return <TabuleiroCobrinha cobras={conteudo.cobras} aoConcluir={aoConcluir}
        registrarObterDica={registrarObterDica} aoAgir={aoAgir} aoMudarPausa={aoMudarPausa}
        aoEscolherFase={aoEscolherFase} aoReiniciar={aoReiniciar} />;
    case "orquestra":
      return (
        <TabuleiroOrquestra
          sequencias={conteudo.sequencias}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
          aoMudarPausa={aoMudarPausa}
          aoEscolherFase={aoEscolherFase}
          aoReiniciar={aoReiniciar}
        />
      );
    case "feira":
      return (
        <TabuleiroFeira
          pedidos={conteudo.pedidos}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
          aoMudarPausa={aoMudarPausa}
          aoEscolherFase={aoEscolherFase}
          aoReiniciar={aoReiniciar}
        />
      );
    case "canais":
      return (
        <TabuleiroCanais
          fase={conteudo.fase}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
          aoMudarPausa={aoMudarPausa}
          aoEscolherFase={aoEscolherFase}
          aoReiniciar={aoReiniciar}
        />
      );
    case "quebra-cabeca":
      return (
        <TabuleiroQuebraCabeca
          fase={conteudo.fase}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoAgir={aoAgir}
          aoMudarPausa={aoMudarPausa}
          aoEscolherFase={aoEscolherFase}
          aoReiniciar={aoReiniciar}
        />
      );
    case "cristais":
      return (
        <TabuleiroCristais
          fase={conteudo}
          aoConcluir={aoConcluir}
          registrarObterDica={registrarObterDica}
          aoEscolherFase={aoEscolherFase}
          aoAgir={aoAgir}
          aoMudarPausa={aoMudarPausa}
          aoReiniciar={aoReiniciar}
        />
      );
  }
}

export function PartidaJogo({
  jogo,
  fase,
  nivel = "facil",
  retorno,
}: {
  jogo: JogoResumo;
  fase: FaseJogoResumo;
  nivel?: NivelJogo;
  retorno: string;
}) {
  const { pessoaId, caminho } = useDesenvolvimento();
  const busca = useSearchParams();
  const router = useRouter();
  const [etapa, setEtapa] = useState<Etapa>({ tipo: "abrindo" });
  const [modalDicaAberto, setModalDicaAberto] = useState(false);
  /** PIL-P03-07: Como jogar abre só as instruções, sem pedir dica nem limitar as estrelas. */
  const [comoJogarAberto, setComoJogarAberto] = useState(false);
  const balaoAberto = modalDicaAberto || comoJogarAberto;
  const [mapaAberto, setMapaAberto] = useState(() => busca.get("mapa") === "1");
  const [nivelMapa, setNivelMapa] = useState<NivelJogo>(nivel);
  const [niveisLiberados, setNiveisLiberados] = useState<NivelJogo[]>(
    () => jogo.niveisLiberados ?? jogo.niveisComConteudo ?? ["facil"],
  );
  const [fasesMapa, setFasesMapa] = useState(() => fasesParaNivel(jogo, nivel));
  useEffect(() => {
    setNivelMapa(nivel);
    setNiveisLiberados(jogo.niveisLiberados ?? jogo.niveisComConteudo ?? ["facil"]);
    setFasesMapa(fasesParaNivel(jogo, nivel));
  }, [jogo, nivel]);
  const [dicaDaPartida, setDicaDaPartida] = useState<string | null>(null);
  const [dicaPronta, setDicaPronta] = useState(false);
  const [pausaAberta, setPausaAberta] = useState(false);
  /** EST: a tentativa que pediu dica fica limitada a uma estrela. */
  const usouDica = useRef(false);
  const saida = useSaidaDoPalco() ?? retorno;
  const requisicao = useRef<AbortController | null>(null);
  const obterDicaRef = useRef<ObterDica | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const focoEstado = useRef<HTMLHeadingElement>(null);
  // PAL-IM-01: cenário, HUD, dica, estados e comemoração com a cara do jogo.
  const tema = useMemo(() => {
    const doJogo = temaDoJogo(jogo.id);
    return { id: doJogo.id, variaveis: variaveisDoTema(doJogo) };
  }, [jogo.id]);
  useTemaDoPalco(tema);
  const mesaDeFiguras = tema.id === "memoria";
  const cartazDeLetra = tema.id === "letra";
  const varianteOrdenacao: VarianteOrdenacao | undefined =
    tema.id === "historias" || tema.id === "palavra" || tema.id === "menor" ? tema.id : undefined;
  const oficinaDeAzulejos = tema.id === "sudoku";
  // Memória, Letra, Labirinto, Ordenação e Sudoku: placa com fase, pausa junto ao relógio,
  // Como jogar e Ver trilha na pausa.
  const placasDeMesa =
    mesaDeFiguras ||
    cartazDeLetra ||
    tema.id === "labirinto" ||
    tema.id === "jardim" ||
    tema.id === "tracado" ||
    Boolean(varianteOrdenacao) ||
    oficinaDeAzulejos;
  const camada = useCamadaDoPalco();

  const consultaCatalogo = consultaCatalogoJogos({
    categoria: busca.get("categoria"),
    fases: busca.get("fases"),
    nivel,
  });
  const proximaFase = useMemo(
    () => fasesMapa.find((item) => item.numero === fase.numero + 1) ?? null,
    [fasesMapa, fase.numero],
  );
  const hrefProximaFase = proximaFase
    ? `${caminho}/biblioteca/jogos/${jogo.id}/fases/${proximaFase.numero}/jogar${consultaCatalogo}`
    : null;
  const hrefJogarNoNivel = (proximo: NivelJogo) =>
    `${caminho}/biblioteca/jogos/${jogo.id}/fases/1/jogar${consultaCatalogoJogos({
      categoria: busca.get("categoria"),
      fases: busca.get("fases"),
      nivel: proximo,
    })}`;
  /** Comemora a trilha só quando todas as fases dela estão confirmadas (E5-ACE-13, JOG-V2-04). */
  const comemoracao = tipoComemoracao(fasesMapa, fase.numero);
  const fasesNaTrilha = fasesDaTrilhaDe(fasesMapa, fase.numero).length;
  // JOG-V2-04 / PALCO 08: "Rever" e jogos concluídos abrem o mapa interno (?mapa=1 / escolher).
  const hrefReverFase = `${retorno}${retorno.includes("?") ? "&" : "?"}escolher=${encodeURIComponent(jogo.id)}`;

  // V2-PALCO 08: a trilha/mapa fica acessível desde a primeira visita.
  const pausaPropria = jogo.tipoMecanica === "estrelas" || jogo.tipoMecanica === "cristais"
    || jogo.tipoMecanica === "cobrinha" || jogo.tipoMecanica === "orquestra"
    || jogo.tipoMecanica === "feira" || jogo.tipoMecanica === "canais"
    || jogo.tipoMecanica === "quebra-cabeca";
  const mapaNaPausa = pausaPropria || placasDeMesa;
  const abrirMapa = useCallback(() => setMapaAberto(true), []);
  const faseAtualNoMapa = primeiraFasePendente(fasesMapa) ?? fase.numero;

  const registrarObterDica = useCallback((obter: ObterDica | null) => {
    obterDicaRef.current = obter;
    setDicaPronta(obter != null);
  }, []);

  // DIF: tempo obrigatório da tentativa, na mesma regra para todos os motores com tempo-base.
  const mesaJogando = etapa.tipo === "jogando" ? etapa.mesa : null;
  const mesaAtual = useRef<Mesa | null>(null);
  mesaAtual.current = mesaJogando;
  const tempo = useTempoDaTentativa(mesaJogando?.tempo?.limiteMs ?? null, mesaJogando?.chave ?? null, () => {
    const mesa = mesaAtual.current;
    if (!mesa) return;
    // Reenvio com a mesma chave conta uma vez no servidor. atalho: sem rede, a expiração não
    // conta para o acréscimo; evoluir com fila de reenvio se a homologação pedir.
    expirarJogo(pessoaId, jogo.id, fase.numero, mesa.chave, undefined, nivel).catch(() => undefined);
    setEtapa({ tipo: "esgotada" });
    setModalDicaAberto(false);
    setComoJogarAberto(false);
    setPausaAberta(false);
  });
  const { alternar: alternarTempo } = tempo;
  const comTempo = tempo.ativo;
  // Pausa, dica e instruções (Como jogar e escolha de fase) suspendem o tempo; sobrepostas, contam uma vez.
  useEffect(() => alternarTempo("dica", balaoAberto), [alternarTempo, balaoAberto, comTempo]);
  useEffect(() => alternarTempo("instrucoes", mapaAberto), [alternarTempo, mapaAberto, comTempo]);
  useEffect(() => alternarTempo("pausa", pausaAberta), [alternarTempo, pausaAberta, comTempo]);
  const mudarPausaDoJogo = useCallback((pausada: boolean) => setPausaAberta(pausada), []);
  const reiniciarTentativa = useCallback(() => {
    usouDica.current = false;
    setPausaAberta(false);
    setEtapa((anterior) =>
      anterior.tipo === "jogando" ? { tipo: "jogando", mesa: { ...anterior.mesa, chave: novaChaveOperacao() } } : anterior,
    );
  }, []);

  useEffect(() => {
    titulo.current?.focus();
    return () => requisicao.current?.abort();
  }, []);

  useEffect(() => {
    if (
      etapa.tipo === "pendente" ||
      etapa.tipo === "indisponivel" ||
      etapa.tipo === "erro" ||
      etapa.tipo === "esgotada"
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
    setComoJogarAberto(false);
    setPausaAberta(false);
    setDicaDaPartida(null);
    setDicaPronta(false);
    usouDica.current = false;
    obterDicaRef.current = null;
    setEtapa({ tipo: "abrindo" });
    try {
      const partida = await iniciarJogo(
        pessoaId,
        jogo.id,
        fase.numero,
        controle.signal,
        nivel,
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
  }, [pessoaId, jogo.id, fase.numero, nivel]);

  const irParaFaseDoMapa = useCallback(
    (numero: number) => {
      setMapaAberto(false);
      const consultaNivel = consultaCatalogoJogos({
        categoria: busca.get("categoria"),
        fases: busca.get("fases"),
        nivel: nivelMapa,
      });
      if (numero === fase.numero && nivelMapa === nivel) {
        void comecar();
        return;
      }
      router.push(
        `${caminho}/biblioteca/jogos/${jogo.id}/fases/${numero}/jogar${consultaNivel}`,
      );
    },
    [busca, caminho, comecar, fase.numero, jogo.id, nivel, nivelMapa, router],
  );

  const escolherNivelDoMapa = useCallback(
    (escolhido: NivelMapa) => {
      if (!niveisLiberados.includes(escolhido)) return;
      setNivelMapa(escolhido);
      setFasesMapa(fasesParaNivel(jogo, escolhido));
    },
    [jogo, niveisLiberados],
  );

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
      const confirmacao = await concluirJogo(
        pessoaId,
        jogo.id,
        fase.numero,
        { versao: mesa.versao, chave: mesa.chave, nivel, ...mesa.resultado },
        controle.signal,
      );
      if (!controle.signal.aborted) {
        // JOG-V2-07: a comemoração só abre depois da confirmação do servidor.
        const { estrelas, melhorEstrelas, niveisLiberados: liberados, proximoNivel } = confirmacao;
        const melhor = melhorEstrelas ?? estrelas ?? null;
        if (liberados) setNiveisLiberados(liberados);
        setFasesMapa((anteriores) => {
          const atualizadas = anteriores.map((item) => {
            if (item.numero !== fase.numero) return item;
            return {
              ...item,
              estado: "concluida" as const,
              liberada: true,
              melhorEstrelas:
                melhor == null
                  ? item.melhorEstrelas
                  : Math.max(item.melhorEstrelas ?? 0, melhor),
            };
          });
          const pendente = atualizadas.find((f) => f.estado !== "concluida");
          return atualizadas.map((item) => ({
            ...item,
            liberada: !pendente || item.estado === "concluida" || item.numero === pendente.numero,
          }));
        });
        setEtapa({
          tipo: "salva",
          avaliacao: estrelas != null ? { estrelas, melhor: melhorEstrelas ?? estrelas } : null,
          proximoNivel: proximoNivel ?? null,
        });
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

  /** Objetivo atingido: congela o tempo; se já tinha esgotado, a tentativa não conclui. */
  function aoAtingirObjetivo(mesa: Mesa) {
    const tempoAtivoMs = tempo.congelarAgora();
    if (tempoAtivoMs == null) return;
    void salvar(mesa.tempo ? { ...mesa, resultado: { tempoAtivoMs, usouDica: usouDica.current } } : mesa);
  }

  function abrirDica() {
    // Recalcula a cada pedido: no labirinto, na entrega e na memória a dica
    // depende da posição atual (E5-F04). Sem dica nova, mantém a anterior.
    if (etapa.tipo === "jogando" && obterDicaRef.current) {
      const gerada = obterDicaRef.current();
      if (gerada) usouDica.current = true;
      if (gerada) setDicaDaPartida(gerada);
      else if (dicaDaPartida == null) return;
    } else if (dicaDaPartida == null) {
      return;
    }
    setModalDicaAberto(true);
  }

  function abrirComoJogar() {
    setComoJogarAberto(true);
  }

  function fecharBalao() {
    setModalDicaAberto(false);
    setComoJogarAberto(false);
  }

  const podeAbrirDica =
    dicaDaPartida != null || (etapa.tipo === "jogando" && dicaPronta);

  return (
    <Stack gap="lg" className={estilos.mesaPartida}>
      {/* PAL-02 e 01B: título curto em placa sobre o cenário; Dica e Ver trilha nos controles. */}
      <TituloHud>
        <h1 ref={titulo} tabIndex={-1}>
          {jogo.nome}{placasDeMesa ? null : ` · Fase ${fase.numero}`}
        </h1>
        <p>{placasDeMesa ? `Fase ${fase.numero}` : fase.titulo}</p>
      </TituloHud>
      {etapa.tipo === "jogando" && comTempo ? (
        <NoHud lugar="contador">
          <IndicadorTempo segundos={tempo.segundos} fracao={tempo.fracao} parado={tempo.parado} />
        </NoHud>
      ) : null}
      {etapa.tipo === "jogando" && comTempo && !pausaPropria ? (
        <NoHud lugar={placasDeMesa ? "contador" : "acoes"}>
          <BotaoHud icone="pausar" somenteIcone={placasDeMesa} onClick={() => setPausaAberta(true)} disabled={pausaAberta}>
            Pausar
          </BotaoHud>
        </NoHud>
      ) : null}
      <NoHud lugar="acoes">
        {!mapaNaPausa ? (
          <BotaoHud icone="fases" onClick={abrirMapa}>
            Ver trilha
          </BotaoHud>
        ) : null}
        <BotaoHud icone="dica" onClick={abrirDica} disabled={!podeAbrirDica}>
          Dica
        </BotaoHud>
      </NoHud>

      <MapaFases
        aberto={mapaAberto}
        titulo={jogo.nome}
        fases={fasesMapa}
        faseAtual={faseAtualNoMapa}
        nivelAtual={nivelMapa}
        niveisLiberados={niveisLiberados}
        aoFechar={() => setMapaAberto(false)}
        aoEscolherFase={irParaFaseDoMapa}
        aoEscolherNivel={escolherNivelDoMapa}
      />

      {/* PAL-IM-03: a dica é um balão do mundo do jogo; o Modal só cuida de foco, Esc e leitor de tela. */}
      <Modal.Root
        opened={balaoAberto}
        onClose={fecharBalao}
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
              {mesaJogando?.conteudo.tipo === "tracado" ? <p>{mesaJogando.conteudo.enunciado}</p> : null}
              {modalDicaAberto ? (
                <>
                  <h3>Dica desta fase</h3>
                  <p role="status">{dicaDaPartida ?? fase.objetivo}</p>
                </>
              ) : null}
            </div>
            <BotaoHud principal onClick={fecharBalao} className={estilos.fecharBalao}>
              Fechar
            </BotaoHud>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>

      {/* Pausa dos jogos DOM com tempo (DIF): o tempo fica parado e o tabuleiro fica coberto. */}
      <Modal.Root
        opened={pausaAberta && !pausaPropria && !balaoAberto && !mapaAberto}
        onClose={() => setPausaAberta(false)}
        centered
        size="sm"
        portalProps={camada}
        transitionProps={{ transition: "pop", duration: 150 }}
      >
        <Modal.Overlay backgroundOpacity={0.6} />
        <Modal.Content className={estilos.balaoDica}>
          <Modal.Body p={0}>
            <Modal.Title className={estilos.tituloBalao}>Pausa</Modal.Title>
            <Stack gap="xs" mt="sm">
              <BotaoHud principal icone="continuar" onClick={() => setPausaAberta(false)}>
                Continuar
              </BotaoHud>
              {placasDeMesa && (
                <BotaoHud icone="dica" onClick={abrirComoJogar}>
                  Como jogar
                </BotaoHud>
              )}
              {placasDeMesa && (
                <BotaoHud
                  icone="fases"
                  onClick={() => {
                    setPausaAberta(false);
                    abrirMapa();
                  }}
                >
                  Ver trilha
                </BotaoHud>
              )}
              {/* Recomeçar abre outra tentativa: não conta como expiração. */}
              <BotaoHud icone="recomecar" onClick={() => void comecar()}>
                Recomeçar
              </BotaoHud>
              <Link href={saida} className={estilos.linkPausa}>
                Sair
              </Link>
            </Stack>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>

      {etapa.tipo === "esgotada" ? (
        // DIF: tempo esgotado encerra a tentativa, sem perder o que já foi confirmado.
        <PainelPalco alerta titulo="O tempo acabou" refTitulo={focoEstado}>
          <p>Esta tentativa terminou. O que você já concluiu continua salvo.</p>
          <BotaoHud principal icone="recomecar" onClick={() => void comecar()}>
            Tentar de novo
          </BotaoHud>
          <Link href={saida} className={estilos.linkPausa}>
            Sair
          </Link>
        </PainelPalco>
      ) : null}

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
          mesaDeFiguras={mesaDeFiguras}
          cartazDeLetra={cartazDeLetra}
          varianteOrdenacao={varianteOrdenacao}
          aoConcluir={() => aoAtingirObjetivo(etapa.mesa)}
          registrarObterDica={registrarObterDica}
          aoEscolherFase={
            mapaNaPausa
              ? () => {
                  setPausaAberta(false);
                  abrirMapa();
                }
              : undefined
          }
          aoAgir={tempo.agir}
          aoMudarPausa={mudarPausaDoJogo}
          aoReiniciar={reiniciarTentativa}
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
        aberta={etapa.tipo === "salva" && !mapaAberto}
        tipo={comemoracao}
        nomeJogo={jogo.nome}
        faseNumero={fase.numero}
        fasesNaTrilha={fasesNaTrilha}
        aoJogarDeNovo={() => void comecar()}
        aoVerTrilha={abrirMapa}
        hrefProxima={hrefProximaFase}
        hrefJogarNoProximoNivel={
          etapa.tipo === "salva" && etapa.proximoNivel
            ? {
                href: hrefJogarNoNivel(etapa.proximoNivel),
                rotulo: `Jogar no ${rotuloNivel(etapa.proximoNivel)}`,
                nivel: etapa.proximoNivel,
              }
            : null
        }
        hrefOutroJogo={retorno}
        hrefReverFase={hrefReverFase}
        portalProps={camada}
        avaliacao={etapa.tipo === "salva" ? etapa.avaliacao : null}
      />

      {etapa.tipo === "indisponivel" ? (
        <PainelPalco titulo="Acesso à fase indisponível" refTitulo={focoEstado} />
      ) : null}
    </Stack>
  );
}
