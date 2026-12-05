"use client";

import { useParams, useRouter } from "next/navigation";
import { Container } from "@mantine/core";
import { ApresentacaoPrimeiroAcesso } from "@/componentes/apresentacao-primeiro-acesso";
import { useSessao } from "@/componentes/contexto-sessao";
import { EstadoCarregando } from "@/componentes/feedback";
import { registrarApresentacaoVista } from "@/lib/api";
import { rotaFamilia } from "@/lib/rotas-familia";

export default function PaginaComoFunciona() {
  const params = useParams<{ slug: string }>();
  const slug = String(params.slug ?? "");
  const router = useRouter();
  const { pronto, usuario, marcarApresentacaoVistaLocal } = useSessao();

  if (!pronto || !usuario) {
    return (
      <Container component="main" size="sm" px={0}>
        <EstadoCarregando rotulo="Carregando…" />
      </Container>
    );
  }

  const destino = rotaFamilia(slug);
  const deveRegistrar = usuario.apresentacaoPendente === true;

  return (
    <Container component="main" size="sm" px={0}>
      <ApresentacaoPrimeiroAcesso
        perfil={usuario.perfilExperiencia ?? "Integrante"}
        deveRegistrar={deveRegistrar}
        onConcluir={async () => {
          await registrarApresentacaoVista();
          marcarApresentacaoVistaLocal();
        }}
        onSairSemRegistrar={() => {
          router.replace(destino);
        }}
      />
    </Container>
  );
}
