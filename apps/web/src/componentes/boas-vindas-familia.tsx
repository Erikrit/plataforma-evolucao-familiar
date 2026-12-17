"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Group, Stack, Text, TextInput, Title } from "@mantine/core";
import {
  CartaoSecao,
  IconeArea,
  VISUAL_AREA,
  type AreaVisual,
} from "@/componentes/familia-viva";
import { MensagemFeedback } from "@/componentes/feedback";
import { normalizarIdentificadorFamilia } from "@/lib/rotas-familia";

/**
 * Eixos da página pública (M01 §19, PIL-P01-02): só recursos já disponíveis.
 * Evolução usa o visual de Histórico, que é onde ela acontece.
 */
const EIXOS: { area: AreaVisual; titulo: string; texto: string }[] = [
  {
    area: "cuidados",
    titulo: "Cuidados",
    texto:
      "Organize medicamentos, consultas e exames, acompanhe a rotina e divida o cuidado com quem pode ajudar.",
  },
  {
    area: "desenvolvimento",
    titulo: "Desenvolvimento",
    texto:
      "Atividades reais e jogos para praticar memória, atenção, criatividade e raciocínio juntos, no ritmo de cada criança.",
  },
  {
    area: "historico",
    titulo: "Evolução",
    texto:
      "Consulte o histórico e os resumos do que já foi registrado, sem digitar tudo de novo.",
  },
];

const ID_ACESSAR = "acessar-familia";

/** Em 320 px ou com zoom, o rótulo quebra linha em vez de ser cortado. */
const BOTAO_QUEBRA = {
  h: "auto",
  mih: 44,
  py: 10,
  styles: { label: { whiteSpace: "normal", textAlign: "center" } },
} as const;

/** Boas-vindas compartilhadas por `/` e `/f` (M01 §14 e §19). */
export function BoasVindasFamilia() {
  const router = useRouter();
  const [identificador, setIdentificador] = useState("");
  const [erroAcesso, setErroAcesso] = useState<string | null>(null);

  function aoAcessar(evento: FormEvent) {
    evento.preventDefault();
    setErroAcesso(null);
    const slug = normalizarIdentificadorFamilia(identificador);
    if (!slug) {
      setErroAcesso("Informe o endereço da sua família para continuar.");
      return;
    }
    router.push(`/f/${encodeURIComponent(slug)}/entrar`);
  }

  return (
    <>
      <CartaoSecao padding="lg">
        <Stack gap="md">
          <Title order={1}>
            Cuide de quem você ama. Acompanhe cada pequena conquista.
          </Title>
          <Text>
            Um espaço gratuito para organizar os cuidados, estimular o
            desenvolvimento das crianças e acompanhar a evolução das pessoas da
            família, sem transformar o dia a dia em obrigação.
          </Text>
          <Stack gap="sm">
            <Button component={Link} href="/f/criar" {...BOTAO_QUEBRA}>
              Criar minha família
            </Button>
            <Button
              component="a"
              href={`#${ID_ACESSAR}`}
              variant="light"
              {...BOTAO_QUEBRA}
            >
              Acessar minha família
            </Button>
          </Stack>
        </Stack>
      </CartaoSecao>

      <CartaoSecao
        padding="lg"
        component="section"
        aria-labelledby="titulo-eixos"
      >
        <Stack gap="md">
          <Title order={2} id="titulo-eixos">
            Para o dia a dia da família
          </Title>
          <Stack
            component="ul"
            gap="md"
            m={0}
            p={0}
            style={{ listStyle: "none" }}
          >
            {EIXOS.map((eixo) => (
              <Group
                component="li"
                key={eixo.titulo}
                gap="md"
                wrap="nowrap"
                align="flex-start"
              >
                <IconeArea area={eixo.area} />
                <Stack gap={2} style={{ minWidth: 0 }}>
                  <Title
                    order={3}
                    size="h4"
                    c={VISUAL_AREA[eixo.area].corTexto}
                  >
                    {eixo.titulo}
                  </Title>
                  <Text size="sm">{eixo.texto}</Text>
                </Stack>
              </Group>
            ))}
          </Stack>
          <Text size="sm" c="dimmed">
            A plataforma apoia a convivência: brincar, conversar e cuidar
            continuam acontecendo juntos, fora da tela.
          </Text>
        </Stack>
      </CartaoSecao>

      <CartaoSecao
        padding="lg"
        component="section"
        aria-labelledby={ID_ACESSAR}
      >
        <Stack gap="md">
          <Title order={2} id={ID_ACESSAR} style={{ scrollMarginTop: 16 }}>
            Acessar minha família
          </Title>
          <Text c="dimmed" size="sm">
            Digite o endereço que você recebeu. Não há lista pública de
            famílias.
          </Text>
          <form onSubmit={aoAcessar}>
            <Stack gap="sm">
              <TextInput
                label="Endereço da família"
                placeholder="ex.: silva"
                value={identificador}
                onChange={(e) => setIdentificador(e.currentTarget.value)}
                autoComplete="off"
              />
              <Button type="submit" variant="light">
                Continuar para entrar
              </Button>
            </Stack>
          </form>
          <MensagemFeedback erro={erroAcesso} />
          <Text size="sm">
            Recebeu um convite? Abra o link que a família compartilhou com você.
          </Text>
        </Stack>
      </CartaoSecao>
    </>
  );
}
