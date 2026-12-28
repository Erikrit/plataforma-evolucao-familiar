"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  limparSessaoLegada,
  obterInicio,
  obterMe,
  type AcessosResposta,
  type AutorizacaoResumo,
  type CartaoInicio,
  type ContextoOperacional,
  type DestaqueInicio,
  type InicioResposta,
  type UsuarioSessao,
} from "@/lib/api";
import { mensagemErroAmigavel } from "@/componentes/feedback";

type EstadoSessao = {
  pronto: boolean;
  usuario: UsuarioSessao | null;
  cartoes: CartaoInicio[];
  /** A resposta do Início desta sessão e família já chegou (11d): antes disso, nada de "vazio". */
  inicioCarregado: boolean;
  destaques: DestaqueInicio[];
  acessos: AcessosResposta | null;
  autorizacoes: AutorizacaoResumo[];
  contextos: ContextoOperacional[];
  destinoEntrada: string | null;
  filtradoPorAutorizacao: boolean;
  podeGerenciarFamilia: boolean;
  erroSessao: string | null;
  slugUrl: string | null;
  contextoUrlCompativel: boolean;
  entrarNaSessao: (usuario: UsuarioSessao) => Promise<InicioResposta>;
  recarregarInicio: () => Promise<void>;
  limparSessaoLocal: () => void;
  limparDadosContexto: () => void;
  marcarSlugUrl: (slug: string | null) => void;
  marcarApresentacaoVistaLocal: () => void;
};

const ContextoSessao = createContext<EstadoSessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [pronto, setPronto] = useState(false);
  const [usuario, setUsuario] = useState<UsuarioSessao | null>(null);
  const [cartoes, setCartoes] = useState<CartaoInicio[]>([]);
  const [inicioCarregado, setInicioCarregado] = useState(false);
  const [destaques, setDestaques] = useState<DestaqueInicio[]>([]);
  const [acessos, setAcessos] = useState<AcessosResposta | null>(null);
  const [autorizacoes, setAutorizacoes] = useState<AutorizacaoResumo[]>([]);
  const [contextos, setContextos] = useState<ContextoOperacional[]>([]);
  const [destinoEntrada, setDestinoEntrada] = useState<string | null>(null);
  const [filtradoPorAutorizacao, setFiltrado] = useState(false);
  const [erroSessao, setErroSessao] = useState<string | null>(null);
  const [slugUrl, setSlugUrl] = useState<string | null>(null);
  const loginEmCurso = useRef<UsuarioSessao | null>(null);
  const versaoInicio = useRef(0);

  const limparDadosContexto = useCallback(() => {
    versaoInicio.current++;
    loginEmCurso.current = null;
    setCartoes([]);
    setInicioCarregado(false);
    setDestaques([]);
    setAcessos(null);
    setAutorizacoes([]);
    setContextos([]);
    setDestinoEntrada(null);
    setFiltrado(false);
  }, []);

  const limparSessaoLocal = useCallback(() => {
    setUsuario(null);
    limparDadosContexto();
  }, [limparDadosContexto]);

  const marcarSlugUrl = useCallback((slug: string | null) => {
    setSlugUrl(slug);
  }, []);

  const marcarApresentacaoVistaLocal = useCallback(() => {
    setUsuario((atual) =>
      atual ? { ...atual, apresentacaoPendente: false } : atual,
    );
  }, []);

  const aplicarInicio = useCallback(async (atual: UsuarioSessao) => {
    const versao = ++versaoInicio.current;
    const verificarVersao = () => {
      if (versao !== versaoInicio.current) {
        throw new DOMException("Sessão alterada", "AbortError");
      }
    };
    const inicio = await obterInicio(atual.pessoa.familiaId).catch((erro: unknown) => {
      verificarVersao();
      throw erro;
    });
    verificarVersao();
    setCartoes(inicio.cartoes);
    setDestaques(inicio.destaques ?? []);
    setAcessos(
      inicio.acessos ?? {
        modo: "proprios_dados",
        somenteLeitura: true,
        itens: [],
      },
    );
    setAutorizacoes(inicio.autorizacoes ?? []);
    setContextos(inicio.contextos ?? []);
    setDestinoEntrada(inicio.destinoEntrada ?? null);
    setFiltrado(inicio.filtradoPorAutorizacao);
    setInicioCarregado(true);
    // O aviso de uma carga anterior que falhou não vale mais.
    setErroSessao(null);
    if (inicio.familiaSlug && inicio.familiaSlug !== atual.familia?.slug) {
      setUsuario({
        ...atual,
        familia: {
          id: atual.pessoa.familiaId,
          nome: atual.familia?.nome ?? "",
          slug: inicio.familiaSlug,
        },
      });
    }
    return inicio;
  }, []);

  const entrarNaSessao = useCallback(
    async (atual: UsuarioSessao) => {
      loginEmCurso.current = atual;
      setUsuario(atual);
      try {
        return await aplicarInicio(atual);
      } catch (e) {
        // Sem o aviso, o Início aberto depois de uma entrada com falha ficaria carregando sem fim.
        if (!(e instanceof DOMException && e.name === "AbortError")) {
          setErroSessao(mensagemErroAmigavel(e, "Não foi possível carregar o início"));
        }
        throw e;
      }
    },
    [aplicarInicio],
  );

  const slugSessao = usuario?.familia?.slug ?? null;
  const contextoUrlCompativel = Boolean(
    usuario && slugUrl && slugSessao && slugUrl === slugSessao,
  );

  const recarregarInicio = useCallback(async () => {
    if (!usuario) return;
    if (!slugUrl || usuario.familia?.slug !== slugUrl) {
      limparDadosContexto();
      return;
    }
    await aplicarInicio(usuario);
  }, [usuario, aplicarInicio, slugUrl, limparDadosContexto]);

  useEffect(() => {
    limparSessaoLegada();
    void (async () => {
      try {
        const me = await obterMe();
        if (me) setUsuario(me);
      } catch (e) {
        setErroSessao(
          mensagemErroAmigavel(e, "Não foi possível verificar a sessão"),
        );
      } finally {
        setPronto(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!pronto || !usuario) return;
    if (!slugUrl) {
      limparDadosContexto();
      return;
    }
    if (usuario.familia?.slug && usuario.familia.slug !== slugUrl) {
      limparDadosContexto();
      return;
    }
    if (loginEmCurso.current === usuario && usuario.familia?.slug === slugUrl) {
      loginEmCurso.current = null;
      return;
    }
    let cancelado = false;
    void (async () => {
      try {
        await aplicarInicio(usuario);
      } catch (e) {
        if (!cancelado && !(e instanceof DOMException && e.name === "AbortError")) {
          limparDadosContexto();
          setErroSessao(
            mensagemErroAmigavel(e, "Não foi possível carregar o início"),
          );
        }
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [pronto, usuario?.id, slugUrl, aplicarInicio, limparDadosContexto]);

  const podeGerenciarFamilia = Boolean(
    usuario && acessos?.modo === "administracao" && contextoUrlCompativel,
  );

  const valor = useMemo<EstadoSessao>(
    () => ({
      pronto,
      usuario,
      cartoes: contextoUrlCompativel ? cartoes : [],
      inicioCarregado: contextoUrlCompativel && inicioCarregado,
      destaques: contextoUrlCompativel ? destaques : [],
      acessos: contextoUrlCompativel ? acessos : null,
      autorizacoes: contextoUrlCompativel ? autorizacoes : [],
      contextos: contextoUrlCompativel ? contextos : [],
      destinoEntrada: contextoUrlCompativel ? destinoEntrada : null,
      filtradoPorAutorizacao,
      podeGerenciarFamilia,
      erroSessao,
      slugUrl,
      contextoUrlCompativel,
      entrarNaSessao,
      recarregarInicio,
      limparSessaoLocal,
      limparDadosContexto,
      marcarSlugUrl,
      marcarApresentacaoVistaLocal,
    }),
    [
      pronto,
      usuario,
      cartoes,
      inicioCarregado,
      destaques,
      acessos,
      autorizacoes,
      contextos,
      destinoEntrada,
      filtradoPorAutorizacao,
      podeGerenciarFamilia,
      erroSessao,
      slugUrl,
      contextoUrlCompativel,
      entrarNaSessao,
      recarregarInicio,
      limparSessaoLocal,
      limparDadosContexto,
      marcarSlugUrl,
      marcarApresentacaoVistaLocal,
    ],
  );

  return (
    <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>
  );
}

export function useSessao() {
  const ctx = useContext(ContextoSessao);
  if (!ctx) {
    throw new Error("useSessao deve ser usado dentro de ProvedorSessao");
  }
  return ctx;
}
