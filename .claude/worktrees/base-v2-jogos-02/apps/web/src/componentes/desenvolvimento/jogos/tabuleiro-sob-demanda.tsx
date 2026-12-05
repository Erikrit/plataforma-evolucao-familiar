"use client";

import { Component, Suspense, lazy, useState, type ComponentType, type ReactNode } from "react";
import { Alert, Button, Stack, Text } from "@mantine/core";
import { EstadoCarregando } from "@/componentes/feedback";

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
        <Suspense fallback={<EstadoCarregando rotulo={rotuloCarregando} />}>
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
      <Alert color="red" role="alert">
        <Stack align="flex-start">
          <Text size="sm">Não foi possível carregar o jogo.</Text>
          <Button onClick={this.props.aoTentarNovamente}>Tentar novamente</Button>
        </Stack>
      </Alert>
    );
  }
}
