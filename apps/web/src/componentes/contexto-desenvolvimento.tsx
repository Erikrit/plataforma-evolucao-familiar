"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button, Container, Stack, Text, Title } from "@mantine/core";
import { CampoDataNascimento } from "@/componentes/campo-data-nascimento";
import { useSessao } from "@/componentes/contexto-sessao";
import {
  EstadoCarregando,
  EstadoVazio,
  mensagemErroAmigavel,
} from "@/componentes/feedback";
import { atualizarPessoa, obterPessoa } from "@/lib/api";
import { rotaFamilia } from "@/lib/rotas-familia";
import { podeOrganizarDesenvolvimento } from "@/lib/rotulos-experiencia";

type Desenvolvimento = {
  pessoaId: string;
  familiaId: string;
  nomePessoa: string;
  caminho: string;
  podeOrganizar: boolean;
  /** M01 §16: false até a faixa ser necessária (ex.: sugerir). */
  possuiDataNascimento: boolean;
  registrarDataNascimento: (data: string) => Promise<void>;
};

type Perfil = {
  nome: string;
  dataNascimento?: string | null;
  areas?: { id: string; disponivel: boolean }[];
};

type Consulta =
  | { estado: "carregando" }
  | { estado: "negado" }
  | { estado: "erro"; mensagem: string }
  | {
      estado: "liberado";
      nome: string;
      possuiDataNascimento: boolean;
    };

const Contexto = createContext<Desenvolvimento | null>(null);

export function useDesenvolvimento() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("Contexto de Desenvolvimento indisponível.");
  return contexto;
}

/** PILOTO-01 / 14t: contexto mínimo em memória para o laboratório (sem sessão/API). */
export function ProvedorDesenvolvimentoLab({
  children,
  pessoaId = "lab-pessoa",
  familiaId = "lab-familia",
  caminho = "/laboratorio/jogos",
}: {
  children: ReactNode;
  pessoaId?: string;
  familiaId?: string;
  caminho?: string;
}) {
  const valor: Desenvolvimento = {
    pessoaId,
    familiaId,
    nomePessoa: "Laboratório",
    caminho,
    podeOrganizar: false,
    possuiDataNascimento: true,
    registrarDataNascimento: async () => undefined,
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function GuardaDesenvolvimento({
  slug,
  pessoaId,
  children,
}: {
  slug: string;
  pessoaId: string;
  children: ReactNode;
}) {
  const { usuario, autorizacoes } = useSessao();
  if (!usuario || usuario.familia?.slug !== slug) return null;

  return (
    <DesenvolvimentoAutorizado
      key={JSON.stringify([slug, usuario.id, pessoaId])}
      pessoaId={pessoaId}
      familiaId={usuario.pessoa.familiaId}
      caminho={rotaFamilia(slug, `/pessoas/${pessoaId}/desenvolvimento`)}
      podeOrganizar={podeOrganizarDesenvolvimento(
        pessoaId,
        usuario.pessoa.id,
        autorizacoes,
      )}
    >
      {children}
    </DesenvolvimentoAutorizado>
  );
}

function DesenvolvimentoAutorizado({
  pessoaId,
  familiaId,
  caminho,
  podeOrganizar,
  children,
}: Omit<Desenvolvimento, "nomePessoa" | "possuiDataNascimento" | "registrarDataNascimento"> & {
  children: ReactNode;
}) {
  const [consulta, setConsulta] = useState<Consulta>({ estado: "carregando" });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativa = true;
    void obterPessoa(familiaId, pessoaId)
      .then((perfil: Perfil) => {
        if (!ativa) return;
        const permitido = perfil.areas?.some(
          (area) => area.id === "desenvolvimento" && area.disponivel,
        );
        setConsulta(
          !permitido
            ? { estado: "negado" }
            : {
                estado: "liberado",
                nome: perfil.nome,
                possuiDataNascimento: Boolean(perfil.dataNascimento),
              },
        );
      })
      .catch((erro: unknown) => {
        if (!ativa) return;
        setConsulta({
          estado: "erro",
          mensagem: mensagemErroAmigavel(erro, "Não foi possível abrir Desenvolvimento."),
        });
      });
    return () => {
      ativa = false;
    };
  }, [familiaId, pessoaId, tentativa]);

  const registrarDataNascimento = useCallback(
    async (data: string) => {
      await atualizarPessoa(familiaId, pessoaId, { dataNascimento: data });
      setConsulta((atual) =>
        atual.estado === "liberado"
          ? { ...atual, possuiDataNascimento: true }
          : atual,
      );
    },
    [familiaId, pessoaId],
  );

  if (consulta.estado === "liberado") {
    return (
      <Contexto.Provider
        value={{
          pessoaId,
          familiaId,
          nomePessoa: consulta.nome,
          caminho,
          podeOrganizar,
          possuiDataNascimento: consulta.possuiDataNascimento,
          registrarDataNascimento,
        }}
      >
        {children}
      </Contexto.Provider>
    );
  }

  return (
    <Container size="sm" py="md">
      {consulta.estado === "carregando" ? (
        <EstadoCarregando rotulo="Abrindo Desenvolvimento…" />
      ) : consulta.estado === "negado" ? (
        <EstadoVazio area="desenvolvimento" titulo="Acesso indisponível" descricao="Esta área exige acesso a Desenvolvimento." />
      ) : (
        <Stack align="flex-start">
          <EstadoVazio area="desenvolvimento" titulo="Não foi possível abrir Desenvolvimento" descricao={consulta.mensagem} />
          <Button onClick={() => {
            setConsulta({ estado: "carregando" });
            setTentativa((atual) => atual + 1);
          }}>
            Tentar novamente
          </Button>
        </Stack>
      )}
    </Container>
  );
}

/** M01 §16: pedida quando a faixa etária importa (ex.: sugerir brincadeiras). */
export function InformarNascimentoParaFaixa({
  nome,
  aoSalvar,
  rotuloBotao = "Salvar e sugerir",
}: {
  nome: string;
  aoSalvar: (data: string) => Promise<void>;
  rotuloBotao?: string;
}) {
  const [data, setData] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    if (!data) return;
    setSalvando(true);
    setErro(null);
    try {
      await aoSalvar(data);
    } catch (falha) {
      setErro(mensagemErroAmigavel(falha, "Não foi possível salvar a data."));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={(evento) => void salvar(evento)}>
      <Stack align="flex-start">
        <Title order={2} size="h4">
          Para priorizar pela idade
        </Title>
        <Text size="sm">
          Informe a data de nascimento de {nome}. Ela organiza as sugestões pela faixa de idade.
          Nada do que já foi registrado muda.
        </Text>
        <CampoDataNascimento nomePessoa={nome} valor={data} aoMudar={setData} disabled={salvando} />
        {erro ? (
          <Text size="sm" c="red.8" role="alert">
            {erro}
          </Text>
        ) : null}
        <Button type="submit" loading={salvando} disabled={!data}>
          {rotuloBotao}
        </Button>
      </Stack>
    </form>
  );
}
