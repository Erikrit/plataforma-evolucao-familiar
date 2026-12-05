"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Group,
  Input,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import { CartaoMarcacao, CartaoSecao } from "@/componentes/familia-viva";
import {
  ErroApi,
  enviarSugestaoPlataforma,
  type TipoSugestaoPlataforma,
} from "@/lib/api";
import { mensagemErroAmigavel } from "@/componentes/feedback";
import {
  ehTelaOrigemValida,
  versaoDoAplicativo,
  type TelaOrigem,
} from "@/lib/telas-origem";

const OPCOES_TIPO = [
  { value: "ideia", label: "Ideia" },
  { value: "problema", label: "Problema" },
  { value: "outro", label: "Outro" },
] as const;

const AVISO_PRIVACIDADE =
  "Não escreva informações de saúde, de crianças ou senhas.";

function novaChave(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `sug-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

type Props = {
  emailConta: string;
  telaOrigemInicial: string;
};

export function FormularioSugestaoPlataforma({
  emailConta,
  telaOrigemInicial,
}: Props) {
  const telaOrigem: TelaOrigem = ehTelaOrigemValida(telaOrigemInicial)
    ? telaOrigemInicial
    : "Outra tela";
  const versao = useMemo(() => versaoDoAplicativo(), []);

  const [tipo, setTipo] = useState<TipoSugestaoPlataforma | null>(null);
  const [texto, setTexto] = useState("");
  const [contatoPermitido, setContatoPermitido] = useState(false);
  const [chaveIdempotencia, setChaveIdempotencia] = useState(novaChave);
  const [enviando, setEnviando] = useState(false);
  const [erroTipo, setErroTipo] = useState<string | null>(null);
  const [erroTexto, setErroTexto] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [confirmacao, setConfirmacao] = useState<string | null>(null);

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando || confirmacao) return;

    setErroTipo(null);
    setErroTexto(null);
    setErroGeral(null);

    if (!tipo) {
      setErroTipo("Escolha o tipo: Ideia, Problema ou Outro.");
      return;
    }
    const textoTrim = texto.trim();
    if (textoTrim.length < 10 || textoTrim.length > 1000) {
      setErroTexto("Escreva entre 10 e 1.000 caracteres.");
      return;
    }

    setEnviando(true);
    try {
      const resultado = await enviarSugestaoPlataforma({
        tipo,
        texto: textoTrim,
        telaOrigem,
        versaoAplicativo: versao,
        contatoPermitido,
        chaveIdempotencia,
      });
      setConfirmacao(resultado.mensagem);
      setChaveIdempotencia(novaChave());
    } catch (erro) {
      if (erro instanceof ErroApi) {
        if (erro.campo === "tipo") setErroTipo(erro.message);
        else if (erro.campo === "texto") setErroTexto(erro.message);
        else setErroGeral(erro.message);
      } else {
        setErroGeral(
          mensagemErroAmigavel(erro, "Não foi possível enviar. Tente de novo."),
        );
      }
    } finally {
      setEnviando(false);
    }
  }

  if (confirmacao) {
    return (
      <CartaoSecao padding="lg" component="section" aria-live="polite">
        <Stack gap="md">
          <Title order={2}>Enviar sugestão</Title>
          <Alert color="green" role="status">
            {confirmacao}
          </Alert>
        </Stack>
      </CartaoSecao>
    );
  }

  return (
    <CartaoSecao padding="lg">
      <form onSubmit={(e) => void aoEnviar(e)} noValidate>
        <Stack gap="md">
          <Title order={2}>Enviar sugestão</Title>
          <Text size="sm" c="dimmed">
            Conte uma ideia, um problema ou outra observação sobre a plataforma.
          </Text>

          {/* Tipos em pílula (V2, ticket 15): escolha única, sem valor inicial. */}
          <Stack gap={6}>
            <Input.Label id="sugestao-tipo-rotulo" required component="div">
              Tipo
            </Input.Label>
            <Chip.Group
              value={tipo ?? ""}
              onChange={(valor) => {
                setTipo((valor as TipoSugestaoPlataforma) || null);
                setErroTipo(null);
              }}
            >
              <Group
                gap="sm"
                role="radiogroup"
                aria-labelledby="sugestao-tipo-rotulo"
                aria-required
                aria-invalid={erroTipo ? true : undefined}
                aria-describedby={erroTipo ? "sugestao-tipo-erro" : undefined}
              >
                {OPCOES_TIPO.map((opcao) => (
                  <Chip
                    key={opcao.value}
                    value={opcao.value}
                    type="radio"
                    size="md"
                    radius="xl"
                    styles={{ label: { minHeight: 44, paddingInline: 20 } }}
                  >
                    {opcao.label}
                  </Chip>
                ))}
              </Group>
            </Chip.Group>
            {erroTipo ? <Input.Error id="sugestao-tipo-erro">{erroTipo}</Input.Error> : null}
          </Stack>

          <Stack gap={4}>
            <Textarea
              label="Sua sugestão"
              description={AVISO_PRIVACIDADE}
              value={texto}
              onChange={(e) => {
                setTexto(e.currentTarget.value);
                setErroTexto(null);
              }}
              minRows={5}
              maxLength={1000}
              error={erroTexto}
              required
              withAsterisk
            />
            <Text size="xs" c="dimmed" ta="right" aria-live="polite">
              {texto.length}/1000
            </Text>
          </Stack>

          <CartaoMarcacao
            rotulo="Pode me contatar por e-mail"
            descricao={`Usaremos ${emailConta} se você marcar.`}
            marcado={contatoPermitido}
            aoMudar={setContatoPermitido}
          />

          {erroGeral ? (
            <Alert color="red" role="alert">
              {erroGeral}
            </Alert>
          ) : null}

          <Button type="submit" loading={enviando}>
            Enviar
          </Button>
        </Stack>
      </form>
    </CartaoSecao>
  );
}
