"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { VisuallyHidden } from "@mantine/core";
import type { ConteudoLabirinto } from "@/lib/api";
import type { ContratoTabuleiro } from "./contrato-tabuleiro";
import { andar, DIRECOES_GRADE, type DirecaoGrade } from "./direcoes-grade";
import jardim from "./labirinto.module.css";
import { NoHud } from "./palco-partida";
import {
  chavePosicao,
  dicaLabirinto,
  entregasPendentes,
  estadoInicialLabirinto,
  passoLabirinto,
  podeAndar,
  type EstadoLabirinto,
} from "./regras-labirinto";
import { palavraPlural, plural } from "@/lib/plural";

/** Giro da seta desenhada (aponta para cima) em cada direção. */
const GIRO_SETA: Record<DirecaoGrade["id"], number> = { cima: 0, direita: 90, baixo: 180, esquerda: 270 };

/** Seta no traço dos ícones do HUD (hud-palco.tsx): mesma família visual dos controles do jogo. */
function SetaGrade({ direcao }: { direcao: DirecaoGrade["id"] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ transform: `rotate(${GIRO_SETA[direcao]}deg)` }}
    >
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </svg>
  );
}

function faltamEntregas(faltam: number) {
  if (faltam === 0) return "Nenhuma entrega pendente.";
  return `${palavraPlural(faltam, "Falta", "Faltam")} ${plural(faltam, "entrega", "entregas")}.`;
}

/**
 * Motor de Labirinto no jardim do protótipo aprovado (V2-PALCO 05, lote Labirinto): a raposa da
 * Trilha anda entre sebes até o portão (Caminhos e labirintos) ou passa pelas entregas antes da
 * caixa postal (Entrega no jardim, quando o mapa tem pontos). O cenário vem do tema do título.
 * O objetivo e o procedimento ficam em Como jogar (PIL-P03-07); no palco, só estado e feedback.
 */
export function TabuleiroLabirinto({
  conteudo,
  aoConcluir,
  registrarObterDica,
  aoAgir,
}: {
  conteudo: ConteudoLabirinto;
} & ContratoTabuleiro) {
  const pontos = conteudo.pontos ?? [];
  const comEntregas = pontos.length > 0;
  // O visual postal segue o conteúdo (só Entrega no jardim tem entregas); o cenário segue o tema do título.
  const final = comEntregas
    ? { nome: "caixa postal", icone: "📬", testid: "caixa-postal" }
    : { nome: "portão", icone: "⚑", testid: "portao" };
  const [estado, setEstado] = useState<EstadoLabirinto>(() => estadoInicialLabirinto(conteudo));
  const [direcao, setDirecao] = useState<"direita" | "esquerda">("direita");
  /** Mensagem de repouso: só a contagem de entregas (vazia no Labirinto). */
  const contagem = (faltam: number) => (comEntregas ? faltamEntregas(faltam) : "");
  const [mensagem, setMensagem] = useState(() => contagem(pontos.length));
  const [dica, setDica] = useState<DirecaoGrade["id"] | null>(null);
  const foco = useRef<HTMLDivElement>(null);
  // PIL-P03-08: cada passo parte do último passo aceito, mesmo antes de a tela redesenhar.
  const atual = useRef(estado);
  const pedidosDica = useRef({ chave: "", nivel: 0 });

  useEffect(() => {
    foco.current?.focus();
  }, []);

  useEffect(() => {
    registrarObterDica(() => {
      const agora = atual.current;
      // Dica gradual no mesmo lugar (regra vigente); andar ou entregar volta ao 1º nível.
      const chave = `${chavePosicao(agora.posicao)}|${agora.coletados.join(",")}`;
      const pedidos = pedidosDica.current;
      pedidos.nivel = pedidos.chave === chave ? pedidos.nivel + 1 : 1;
      pedidos.chave = chave;
      const gerada = dicaLabirinto(conteudo, agora, pedidos.nivel);
      if (!gerada) return null;
      setDica(gerada.direcao);
      setMensagem(gerada.texto);
      return gerada.texto;
    });
    return () => registrarObterDica(null);
  }, [conteudo, registrarObterDica]);

  function mover(passo: DirecaoGrade) {
    const { estado: proximo, evento } = passoLabirinto(conteudo, atual.current, passo.id);
    if (evento === "ignorado") return;
    setDica(null);
    if (evento === "parede") {
      setMensagem("Há uma sebe nesse lado.");
      return;
    }
    atual.current = proximo;
    setEstado(proximo);
    // DIF: o primeiro passo dá a largada no tempo da tentativa; esbarrar na sebe não conta.
    aoAgir?.();
    if (passo.coluna !== 0) setDirecao(passo.coluna > 0 ? "direita" : "esquerda");
    const faltam = entregasPendentes(conteudo, proximo).length;
    if (evento === "cedo") {
      setMensagem(`Ainda ${faltamEntregas(faltam).toLowerCase()}`);
    } else if (evento === "concluiu") {
      setMensagem(comEntregas ? "Entregas concluídas!" : `Você encontrou o ${final.nome}!`);
      aoConcluir();
    } else if (evento === "entregou") {
      setMensagem(`Entrega feita. ${faltamEntregas(faltam)}`);
    } else {
      // Andou: some o aviso da sebe ou a dica do passo anterior; fica só a contagem.
      setMensagem(contagem(faltam));
    }
  }

  function peloTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const passo = DIRECOES_GRADE.find((item) => item.tecla === evento.key);
    if (!passo) return;
    evento.preventDefault();
    mover(passo);
  }

  const { posicao, coletados } = estado;
  const abertas = DIRECOES_GRADE.filter((item) =>
    podeAndar(conteudo.mapa, andar(posicao, item)),
  );
  const casaDaDica = dica
    ? chavePosicao(andar(posicao, DIRECOES_GRADE.find((item) => item.id === dica)!))
    : null;
  const faltam = entregasPendentes(conteudo, estado).length;
  const medidas = {
    "--colunas": conteudo.mapa[0].length,
    "--linhas": conteudo.mapa.length,
  } as CSSProperties;

  return (
    <div
      className={jardim.campo}
      ref={foco}
      tabIndex={0}
      role="group"
      aria-label="Labirinto. Use as setas para mover a raposa."
      onKeyDown={peloTeclado}
    >
      <div
        className={jardim.mapa}
        style={medidas}
        data-entregas={comEntregas}
        data-testid="mapa-labirinto"
        aria-hidden="true"
      >
        {conteudo.mapa.flatMap((linha, i) =>
          [...linha].map((celula, j) => {
            const chave = `${i}/${j}`;
            const aqui = posicao.linha === i && posicao.coluna === j;
            const entrega =
              pontos.some((item) => item.linha === i && item.coluna === j) &&
              !coletados.includes(chave);
            const saida = celula === "F";
            return (
              <span
                className={jardim.casa}
                key={chave}
                data-casa={chave}
                data-tipo={celula === "#" ? "sebe" : saida ? "saida" : "caminho"}
                data-raposa={aqui || undefined}
                data-dica={casaDaDica === chave || undefined}
              >
                {aqui ? (
                  <span className={jardim.raposa} data-testid="raposa" data-direcao={direcao} />
                ) : saida ? (
                  <span data-testid={final.testid}>{final.icone}</span>
                ) : entrega ? (
                  <span data-testid="entrega">✉️</span>
                ) : null}
              </span>
            );
          }),
        )}
      </div>
      <div className={jardim.setas} role="group" aria-label="Mover a raposa">
        {DIRECOES_GRADE.map((item) => (
          <button
            key={item.id}
            type="button"
            className={jardim.seta}
            style={{ gridArea: item.id }}
            data-dica={dica === item.id || undefined}
            aria-label={`Mover para ${item.nome}`}
            onClick={() => mover(item)}
          >
            <SetaGrade direcao={item.id} />
          </button>
        ))}
      </div>
      <NoHud lugar="jogo">
        <p className={mensagem ? jardim.mensagem : jardim.status} role="status">
          {mensagem}
          <VisuallyHidden>
            {` Linha ${posicao.linha + 1}, coluna ${posicao.coluna + 1}.`}
            {` ${final.nome[0].toUpperCase()}${final.nome.slice(1)} na linha ${conteudo.chegada.linha + 1}, coluna ${conteudo.chegada.coluna + 1}.`}
            {comEntregas ? ` ${faltamEntregas(faltam)}` : ""}
            {` Passagens: ${abertas.map((item) => item.nome).join(", ")}.`}
          </VisuallyHidden>
        </p>
      </NoHud>
    </div>
  );
}
