"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Modal, Stack, Text, UnstyledButton } from "@mantine/core";
import { gravarSomLigado, lerSomLigado, type TipoComemoracao } from "@/lib/comemoracao-jogo";
import { acoesAposConcluirFase, type NivelMapa } from "@/lib/mapa-fases";
import { pararSomComemoracao, tocarSomComemoracao } from "@/lib/som-comemoracao";
import { plural } from "@/lib/plural";
import estilos from "./jogos.module.css";

/** Cores do confete: paleta Família Viva (Guia §2). Peças decorativas, fora da árvore acessível. */
const CORES_CONFETE = ["#D6336C", "#FFB627", "#1F6FD1", "#0B7F62", "#7445E0", "#C2540A"];
const PECAS_CONFETE = Array.from({ length: 18 }, (_, indice) => indice);

function armazenamento() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function Estrela({ indice, vazia = false }: { indice: number; vazia?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={estilos.estrelaComemoracao}
      data-vazia={vazia || undefined}
      style={{ animationDelay: `${150 + indice * 180}ms` }}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z"
        fill={vazia ? "none" : "#FFB627"}
        stroke="#9A5B00"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Trofeu() {
  return (
    <span className={estilos.trofeuComemoracao} aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        <path d="M18 10h28v14a14 14 0 0 1-28 0z" fill="#FFB627" stroke="#9A5B00" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 14H9v4a9 9 0 0 0 9 9M46 14h9v4a9 9 0 0 1-9 9" fill="none" stroke="#9A5B00" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M28 38h8v8h-8z" fill="#E09A00" stroke="#9A5B00" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="20" y="46" width="24" height="8" rx="2" fill="#7445E0" stroke="#4B2A9E" strokeWidth="2.5" />
        <path d="M26 16v8" stroke="#FFF1D1" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className={estilos.brilho} style={{ top: "4%", left: "6%" }} />
      <span className={estilos.brilho} style={{ top: "12%", right: "2%", animationDelay: "300ms" }} />
      <span className={estilos.brilho} style={{ bottom: "18%", left: "0%", animationDelay: "600ms" }} />
    </span>
  );
}

function IconeBotao({ caminho }: { caminho: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {caminho}
    </svg>
  );
}

const ICONES = {
  deNovo: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>,
  proxima: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  outroJogo: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  reverFase: <><path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
  verTrilha: <><path d="M4 19c4-8 8-12 16-14" /><circle cx="8" cy="12" r="1.6" /><circle cx="13" cy="8" r="1.6" /><circle cx="18" cy="5" r="1.6" /></>,
};

type Acao = { rotulo: string; icone: keyof typeof ICONES; href?: string; aoTocar?: () => void; principal?: boolean };

function BotaoComemoracao({ rotulo, icone, href, aoTocar, principal }: Acao) {
  const conteudo = (
    <>
      <IconeBotao caminho={ICONES[icone]} />
      <span>{rotulo}</span>
    </>
  );
  const props = {
    className: estilos.botaoComemoracao,
    "data-principal": principal ? "true" : undefined,
  };
  return href ? (
    <UnstyledButton component={Link} href={href} {...props}>
      {conteudo}
    </UnstyledButton>
  ) : (
    <UnstyledButton type="button" onClick={aoTocar} {...props}>
      {conteudo}
    </UnstyledButton>
  );
}

/**
 * Comemoração de fase e de trilha (JOG-V2-03 a 08). Só é aberta depois que o
 * servidor confirmou a conclusão; as estrelas daqui são visuais.
 */
export function ComemoracaoJogo({
  aberta,
  tipo,
  nomeJogo,
  faseNumero,
  fasesNaTrilha,
  aoJogarDeNovo,
  aoVerTrilha,
  hrefProxima,
  hrefJogarNoProximoNivel = null,
  hrefOutroJogo,
  hrefReverFase,
  portalProps,
  avaliacao = null,
}: {
  aberta: boolean;
  tipo: TipoComemoracao;
  nomeJogo: string;
  faseNumero: number;
  fasesNaTrilha: number;
  aoJogarDeNovo: () => void;
  /** V2-PALCO 08: abre o mapa interno; repetir fase é pelo mapa. */
  aoVerTrilha?: () => void;
  hrefProxima: string | null;
  /** PIL-P03-09: convite ao próximo nível só ao concluir a trilha; os níveis já são livres. */
  hrefJogarNoProximoNivel?: { href: string; rotulo: string; nivel: NivelMapa } | null;
  hrefOutroJogo: string;
  hrefReverFase: string;
  /** Camada do palco: a comemoração fica no mundo do jogo, com o tema dele (PAL-IM-05). */
  portalProps?: { target: HTMLElement };
  /**
   * Avaliação visual desta tentativa e a melhor da fase (EST-01 a 05), já confirmadas pelo servidor.
   * Sem tempo no jogo, `null`: a comemoração segue com as estrelas decorativas.
   */
  avaliacao?: { estrelas: number; melhor: number } | null;
}) {
  // Lido na montagem: o diálogo fechado não renderiza nada, então não há diferença de hidratação.
  const [somLigado, setSomLigado] = useState(
    () => typeof window === "undefined" || lerSomLigado(armazenamento()),
  );

  useEffect(() => {
    if (!aberta) return;
    if (lerSomLigado(armazenamento())) tocarSomComemoracao(tipo);
    return () => pararSomComemoracao();
  }, [aberta, tipo]);

  function alternarSom() {
    const ligado = !somLigado;
    setSomLigado(ligado);
    gravarSomLigado(armazenamento(), ligado);
    if (!ligado) pararSomComemoracao();
  }

  const trilha = tipo === "trilha";
  const estrelas = trilha ? Math.max(fasesNaTrilha, 1) : 3;
  // EST: na fase, três lugares com as estrelas ganhas cheias; distintas das estrelas da Trilha.
  const avaliada = !trilha && avaliacao != null;
  const rotuloEstrelas = avaliada
    ? `Avaliação da fase: ${avaliacao.estrelas} de 3 estrelas`
    : plural(estrelas, "estrela", "estrelas");
  // PALCO 08/08A: Ver trilha + Próxima ou Jogar no próximo nível; repetir é no mapa.
  const temProximoNivel = Boolean(hrefJogarNoProximoNivel);
  const mapaAposConcluir = aoVerTrilha
    ? acoesAposConcluirFase({
        temProxima: Boolean(hrefProxima),
        proximoNivel: hrefJogarNoProximoNivel?.nivel ?? null,
      })
    : null;
  const acoes: Acao[] = mapaAposConcluir
    ? [
        {
          rotulo: "Ver trilha",
          icone: "verTrilha",
          aoTocar: aoVerTrilha,
          principal: !mapaAposConcluir.proximaFase && !temProximoNivel,
        },
        ...(mapaAposConcluir.proximaFase && hrefProxima
          ? [{ rotulo: "Próxima fase", icone: "proxima" as const, href: hrefProxima, principal: true }]
          : temProximoNivel && hrefJogarNoProximoNivel
            ? [{
                rotulo: hrefJogarNoProximoNivel.rotulo,
                icone: "proxima" as const,
                href: hrefJogarNoProximoNivel.href,
                principal: true,
              }]
          : trilha
            ? [{ rotulo: "Outro jogo", icone: "outroJogo" as const, href: hrefOutroJogo }]
            : []),
      ]
    : trilha
      ? [
          { rotulo: "Outro jogo", icone: "outroJogo", href: hrefOutroJogo, principal: true },
          { rotulo: "Rever uma fase", icone: "reverFase", href: hrefReverFase },
        ]
      : [
          { rotulo: "De novo", icone: "deNovo", aoTocar: aoJogarDeNovo },
          hrefProxima
            ? { rotulo: "Próxima", icone: "proxima", href: hrefProxima, principal: true }
            : { rotulo: "Outro jogo", icone: "outroJogo", href: hrefOutroJogo, principal: true },
        ];

  return (
    // Modal composto: o Modal.Title dá ao diálogo o nome acessível (aria-labelledby).
    <Modal.Root
      opened={aberta}
      onClose={() => undefined}
      closeOnClickOutside={false}
      closeOnEscape={false}
      centered
      radius="lg"
      size="md"
      transitionProps={{ transition: "fade", duration: 150 }}
      portalProps={portalProps}
    >
      <Modal.Overlay backgroundOpacity={0.45} blur={1} />
      <Modal.Content className={estilos.comemoracao}>
        <Modal.Body p="lg">
          <div className={estilos.confete} aria-hidden="true">
            {PECAS_CONFETE.map((indice) => (
              <span
                key={indice}
                style={{
                  left: `${(indice * 37) % 100}%`,
                  background: CORES_CONFETE[indice % CORES_CONFETE.length],
                  animationDelay: `${(indice % 6) * 90}ms`,
                }}
              />
            ))}
          </div>
          <UnstyledButton
            type="button"
            className={estilos.botaoSom}
            aria-label={somLigado ? "Silenciar som" : "Ligar som"}
            aria-pressed={!somLigado}
            onClick={alternarSom}
          >
            <IconeBotao
              caminho={
                <>
                  <path d="M4 9h4l5-4v14l-5-4H4z" />
                  {somLigado ? (
                    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
                  ) : (
                    <path d="m17 9 5 6M22 9l-5 6" />
                  )}
                </>
              }
            />
          </UnstyledButton>
          <Stack gap="md" align="center" className={estilos.conteudoComemoracao}>
            {trilha ? <Trofeu /> : null}
            <div className={estilos.estrelasComemoracao} role="img" aria-label={rotuloEstrelas}>
              {Array.from({ length: estrelas }, (_, indice) => (
                <Estrela key={indice} indice={indice} vazia={avaliada && indice >= avaliacao.estrelas} />
              ))}
            </div>
            <Modal.Title tabIndex={-1} data-autofocus className={estilos.tituloComemoracao}>
              {trilha ? "Trilha completa!" : "Muito bem!"}
            </Modal.Title>
            <Text role="status" ta="center" fw={700}>
              {trilha
                ? `Você fez ${fasesNaTrilha === 1 ? "a fase" : `as ${fasesNaTrilha} fases`} de ${nomeJogo}.`
                : `${nomeJogo} · Fase ${faseNumero}`}
            </Text>
            {avaliacao && avaliacao.melhor > avaliacao.estrelas ? (
              <Text size="sm" ta="center">Sua melhor avaliação nesta fase: {avaliacao.melhor} de 3.</Text>
            ) : null}
            {trilha && avaliacao ? (
              <Text size="sm" ta="center">Avaliação desta fase: {avaliacao.estrelas} de 3 estrelas.</Text>
            ) : null}
            <div className={estilos.acoesComemoracao}>
              {acoes.map((acao) => (
                <BotaoComemoracao key={acao.rotulo} {...acao} />
              ))}
            </div>
          </Stack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
}
