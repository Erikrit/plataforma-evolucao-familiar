"use client";

import { Component, Suspense, lazy, useState, type ComponentType, type ReactNode } from "react";
import { BotaoHud, CarregandoPalco, PainelPalco } from "./hud-palco";

/**
 * Tabuleiro baixado só ao abrir a partida (ADR-018; V2-JOGOS-2D, ticket 01; J2D-04).
 * Se o pedaço não chega (rede caída, versão nova publicada), a partida continua na tela,
 * com mensagem curta e "Tentar novamente"; a saída fica na barra da partida.
 */
export function tabuleiroSobDemanda<P extends object>(
  importar: () => Promise<ComponentType<P>>,
  rotuloCarregando: string,
) {
  // `lazy` guarda a falha: cada tentativa precisa de um componente novo.
  const carregar = () => lazy(() => importar().then((componente) => ({ default: componente })));

  return function TabuleiroSobDemanda(props: P) {
    const [carga, setCarga] = useState(() => ({ tentativa: 0, Tabuleiro: carregar() }));
    const { Tabuleiro } = carga;
    return (
      <LimiteFalhaCarga
        key={carga.tentativa}
        aoTentarNovamente={() =>
          setCarga((atual) => ({ tentativa: atual.tentativa + 1, Tabuleiro: carregar() }))
        }
      >
        <Suspense fallback={<CarregandoPalco rotulo={rotuloCarregando} />}>
          <Tabuleiro {...props} />
        </Suspense>
      </LimiteFalhaCarga>
    );
  };
}

class LimiteFalhaCarga extends Component<
  { aoTentarNovamente: () => void; children: ReactNode },
  { falhou: boolean }
> {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    if (!this.state.falhou) return this.props.children;
    return (
      // PAL-IM-05: a falha de carga fica no mundo do jogo; a saída continua no HUD.
      <PainelPalco alerta>
        <p>Não foi possível carregar o jogo.</p>
        <BotaoHud principal icone="recomecar" onClick={this.props.aoTentarNovamente}>
          Tentar novamente
        </BotaoHud>
      </PainelPalco>
    );
  }
}
