"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Group,
  Select,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  ErroApi,
  listarSugestoesOperacao,
  type ItemSugestaoOperacao,
  type TipoSugestaoPlataforma,
} from "@/lib/api";
import {
  EstadoCarregando,
  EstadoVazio,
  mensagemErroAmigavel,
} from "@/componentes/feedback";
import { CartaoSecao, SeloStatus } from "@/componentes/familia-viva";
import { tomTipoSugestao } from "@/lib/selos-estado";

const OPCOES_TIPO = [
  { value: "", label: "Todos os tipos" },
  { value: "ideia", label: "Ideia" },
  { value: "problema", label: "Problema" },
  { value: "outro", label: "Outro" },
] as const;

const ROTULO_TIPO: Record<string, string> = {
  ideia: "Ideia",
  problema: "Problema",
  outro: "Outro",
};

const POR_PAGINA = 20;

function formatarData(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(data);
}

function ItemSugestao({ item }: { item: ItemSugestaoOperacao }) {
  return (
    <CartaoSecao component="article">
      <Stack gap={6}>
        <Group justify="space-between" gap="sm" wrap="wrap">
          <SeloStatus tom={tomTipoSugestao(item.tipo)}>
            {ROTULO_TIPO[item.tipo] ?? item.tipo}
          </SeloStatus>
          <Text size="sm" c="dimmed">
            {formatarData(item.criadaEm)}
          </Text>
        </Group>
        <Text
          style={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          }}
        >
          {item.texto}
        </Text>
        <Text size="sm" c="dimmed">
          {item.telaOrigem} · versão {item.versaoAplicativo}
        </Text>
        {item.email ? (
          <Text size="sm">Contato: {item.email}</Text>
        ) : null}
      </Stack>
    </CartaoSecao>
  );
}

type Props = {
  onNaoEncontrada: () => void;
};

export function ListaSugestoesOperacao({ onNaoEncontrada }: Props) {
  const [tipo, setTipo] = useState<TipoSugestaoPlataforma | "">("");
  const [pagina, setPagina] = useState(1);
  const [itens, setItens] = useState<ItemSugestaoOperacao[]>([]);
  const [total, setTotal] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarSugestoesOperacao({
        tipo: tipo || undefined,
        pagina,
        porPagina: POR_PAGINA,
      });
      setItens(lista.itens);
      setTotal(lista.total);
    } catch (e) {
      if (e instanceof ErroApi && e.status === 404) {
        onNaoEncontrada();
        return;
      }
      setErro(mensagemErroAmigavel(e));
    } finally {
      setCarregando(false);
    }
  }, [tipo, pagina, onNaoEncontrada]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <Stack gap="md">
      <Title order={2}>Sugestões</Title>
      <Text c="dimmed" size="sm">
        Leitura das sugestões enviadas à plataforma. Sem dados das famílias.
      </Text>

      <Select
        label="Tipo"
        data={[...OPCOES_TIPO]}
        value={tipo}
        onChange={(valor) => {
          setPagina(1);
          setTipo((valor as TipoSugestaoPlataforma | "") ?? "");
        }}
        allowDeselect={false}
      />

      {carregando ? <EstadoCarregando rotulo="Carregando sugestões…" /> : null}
      {erro ? (
        <Text c="red" role="alert">
          {erro}
        </Text>
      ) : null}

      {!carregando && !erro && itens.length === 0 ? (
        <EstadoVazio titulo="Nenhuma sugestão por agora." />
      ) : null}

      {!carregando && !erro
        ? itens.map((item) => <ItemSugestao key={item.id} item={item} />)
        : null}

      {totalPaginas > 1 ? (
        <Group justify="space-between">
          <Button
            variant="default"
            disabled={pagina <= 1 || carregando}
            onClick={() => setPagina((p) => Math.max(1, p - 1))}
          >
            Anterior
          </Button>
          <Text size="sm">
            Página {pagina} de {totalPaginas}
          </Text>
          <Button
            variant="default"
            disabled={pagina >= totalPaginas || carregando}
            onClick={() => setPagina((p) => p + 1)}
          >
            Próxima
          </Button>
        </Group>
      ) : null}
    </Stack>
  );
}
