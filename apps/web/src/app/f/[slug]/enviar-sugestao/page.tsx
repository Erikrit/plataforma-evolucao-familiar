"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Container } from "@mantine/core";
import { FormularioSugestaoPlataforma } from "@/componentes/formulario-sugestao-plataforma";
import { useSessao } from "@/componentes/contexto-sessao";
import { EstadoCarregando } from "@/componentes/feedback";
import {
  ehTelaOrigemValida,
  rotuloTelaDePathname,
} from "@/lib/telas-origem";

function ConteudoEnviarSugestao() {
  const params = useParams<{ slug: string }>();
  const slug = String(params.slug ?? "");
  const busca = useSearchParams();
  const { pronto, usuario } = useSessao();

  const deQuery = busca.get("de")?.trim() ?? "";
  const telaOrigem = ehTelaOrigemValida(deQuery)
    ? deQuery
    : rotuloTelaDePathname(`/f/${slug}/enviar-sugestao`);

  if (!pronto || !usuario) {
    return (
      <Container component="main" size="sm" px="md" py="xl">
        <EstadoCarregando rotulo="Carregando…" />
      </Container>
    );
  }

  return (
    <Container component="main" size="sm" px="md" py="xl">
      <FormularioSugestaoPlataforma
        emailConta={usuario.email}
        telaOrigemInicial={telaOrigem}
      />
    </Container>
  );
}

export default function PaginaEnviarSugestao() {
  return (
    <Suspense
      fallback={
        <Container component="main" size="sm" px="md" py="xl">
          <EstadoCarregando rotulo="Carregando…" />
        </Container>
      }
    >
      <ConteudoEnviarSugestao />
    </Suspense>
  );
}
