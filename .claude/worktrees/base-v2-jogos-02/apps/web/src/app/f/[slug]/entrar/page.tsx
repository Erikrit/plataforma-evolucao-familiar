"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Container,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useSessao } from "@/componentes/contexto-sessao";
import {
  EstadoCarregando,
  MensagemFeedback,
  mensagemErroAmigavel,
} from "@/componentes/feedback";
import {
  entrar,
  obterContextoFamilia,
  obterMe,
  type FamiliaContexto,
} from "@/lib/api";
import { ehSlugReservadoNaUi, rotaFamilia } from "@/lib/rotas-familia";
import { CartaoSecao, TelaPublica } from "@/componentes/familia-viva";

export default function PaginaEntrarFamilia() {
  const params = useParams<{ slug: string }>();
  const slug = String(params.slug ?? "");
  const router = useRouter();
  const { entrarNaSessao } = useSessao();
  const [familia, setFamilia] = useState<FamiliaContexto | null>(null);
  const [pronto, setPronto] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    let ativo = true;
    setPronto(false);
    setErro(null);
    setFamilia(null);
    if (!slug || ehSlugReservadoNaUi(slug)) {
      setErro(
        "Este endereço é reservado ou inválido. Volte às boas-vindas ou escolha outro identificador.",
      );
      setPronto(true);
      return () => {
        ativo = false;
      };
    }
    obterContextoFamilia(slug)
      .then((ctx) => {
        if (!ativo) return;
        setFamilia(ctx);
      })
      .catch((e) => {
        if (!ativo) return;
        setFamilia(null);
        setErro(mensagemErroAmigavel(e, "Endereço de família não encontrado."));
      })
      .finally(() => {
        if (ativo) setPronto(true);
      });
    return () => {
      ativo = false;
    };
  }, [slug]);

  async function aoEntrar(evento: FormEvent) {
    evento.preventDefault();
    if (!familia) return;
    setCarregando(true);
    setErro(null);
    try {
      const nova = await entrar(email, senha, familia.slug);
      const me = await obterMe();
      const baseUsuario = me ?? nova.usuario;
      const usuarioComFamilia = {
        ...baseUsuario,
        familia: nova.familia ?? me?.familia ?? {
          id: baseUsuario.pessoa.familiaId,
          nome: familia.nome,
          slug: familia.slug,
        },
      };
      const inicio = await entrarNaSessao(usuarioComFamilia);
      if (usuarioComFamilia.apresentacaoPendente) {
        router.replace(rotaFamilia(familia.slug, "/como-funciona"));
      } else if (inicio.destinoEntrada) {
        router.replace(inicio.destinoEntrada);
      } else {
        router.replace(rotaFamilia(familia.slug));
      }
    } catch (e) {
      setErro(mensagemErroAmigavel(e, "Não foi possível entrar"));
    } finally {
      setCarregando(false);
    }
  }

  if (!pronto) {
    return (
      <Container component="main" size="sm" px="md" py="xl">
        <EstadoCarregando rotulo="Carregando família…" />
      </Container>
    );
  }

  return (
    <TelaPublica>
      <CartaoSecao padding="lg">
        <Stack gap="md">
          <Title order={1}>Entrar</Title>
          {familia ? (
            <Text c="dimmed" size="sm">
              {familia.nome}
            </Text>
          ) : (
            <Text c="dimmed" size="sm">
              Família indisponível.
            </Text>
          )}
          {familia ? (
            <form onSubmit={aoEntrar}>
              <Stack gap="sm">
                <TextInput
                  label="E-mail"
                  value={email}
                  onChange={(e) => setEmail(e.currentTarget.value)}
                  autoComplete="username"
                  required
                  type="email"
                />
                <PasswordInput
                  label="Senha"
                  value={senha}
                  onChange={(e) => setSenha(e.currentTarget.value)}
                  autoComplete="current-password"
                  required
                />
                <Button type="submit" loading={carregando}>
                  Entrar
                </Button>
              </Stack>
            </form>
          ) : (
            <Group gap="xs">
              <Button component={Link} href="/f" variant="subtle">
                Voltar às boas-vindas
              </Button>
              <Button component={Link} href="/f/criar" variant="subtle">
                Criar minha família
              </Button>
            </Group>
          )}
          <MensagemFeedback erro={erro} />
        </Stack>
      </CartaoSecao>
    </TelaPublica>
  );
}
