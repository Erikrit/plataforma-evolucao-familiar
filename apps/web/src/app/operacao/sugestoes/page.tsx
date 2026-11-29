"use client";

import { useCallback } from "react";
import { notFound } from "next/navigation";
import { Container } from "@mantine/core";
import { ListaSugestoesOperacao } from "@/componentes/lista-sugestoes-operacao";
import { useSessao } from "@/componentes/contexto-sessao";
import { EstadoCarregando } from "@/componentes/feedback";

export default function PaginaOperacaoSugestoes() {
  const { pronto, usuario } = useSessao();

  const aoNaoEncontrada = useCallback(() => {
    notFound();
  }, []);

  if (!pronto) {
    return (
      <Container component="main" size="sm" px="md" py="xl">
        <EstadoCarregando rotulo="Carregando…" />
      </Container>
    );
  }

  if (!usuario || usuario.operador !== true) {
    notFound();
  }

  return (
    <Container component="main" size="sm" px="md" py="xl">
      <ListaSugestoesOperacao onNaoEncontrada={aoNaoEncontrada} />
    </Container>
  );
}
