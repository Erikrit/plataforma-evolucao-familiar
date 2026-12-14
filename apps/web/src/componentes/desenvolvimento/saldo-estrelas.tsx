"use client";

import { Group, Stack, Text } from "@mantine/core";
import { palavraPlural } from "@/lib/plural";
import { IconeEstrela } from "@/componentes/icones-experiencia";
import { coresPef } from "@/tema/mantine";

/**
 * Saldo de estrelas em destaque (V2, ticket 13 · VIV-06): o mesmo componente em
 * todas as telas de Desenvolvimento. Só apresenta o saldo que o servidor devolveu.
 * `saldo` nulo enquanto carrega ou se não veio; `carregando` marca a atualização.
 */
export function SaldoEstrelas({
  saldo,
  carregando = false,
}: {
  saldo: number | null;
  carregando?: boolean;
}) {
  const palavra =
    saldo == null
      ? "carregando"
      : palavraPlural(saldo, "estrela disponível", "estrelas disponíveis");
  return (
    <Group
      gap={8}
      wrap="nowrap"
      aria-live="polite"
      aria-busy={carregando || saldo == null}
      px="md"
      py={6}
      style={{
        flex: "0 0 auto",
        borderRadius: "var(--mantine-radius-xl)",
        background: coresPef.desenvolvimentoFundo,
        color: coresPef.desenvolvimentoTexto,
      }}
    >
      <IconeEstrela tamanho={30} />
      <Stack gap={0}>
        <Text
          component="span"
          ff="heading"
          fw={800}
          fz={28}
          lh={1}
          c="inherit"
          style={{ fontVariantNumeric: "tabular-nums", minWidth: "1.5ch" }}
        >
          {saldo == null ? "—" : saldo}
        </Text>
        <Text component="span" size="xs" fw={700} c="inherit">
          {palavra}
        </Text>
      </Stack>
    </Group>
  );
}
