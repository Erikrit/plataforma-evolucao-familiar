"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CabecalhoArea } from "@/componentes/familia-viva";
import { SaldoEstrelas } from "@/componentes/desenvolvimento/saldo-estrelas";
import { useDesenvolvimento } from "@/componentes/contexto-desenvolvimento";
import { obterEstrelas } from "@/lib/api";
import { tituloDaPessoa } from "@/lib/rotulos-experiencia";

type Props = {
  /** Incrementar após participação confirmada para atualizar o saldo. */
  atualizacaoSaldo?: number;
};

export function CabecalhoBiblioteca({ atualizacaoSaldo = 0 }: Props) {
  const { pessoaId, nomePessoa } = useDesenvolvimento();
  const [saldo, setSaldo] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const pessoaCarregada = useRef<string | null>(null);

  const carregar = useCallback(async (id: string) => {
    setCarregando(true);
    if (pessoaCarregada.current !== id) {
      setSaldo(null);
      pessoaCarregada.current = id;
    }
    try {
      const resumo = await obterEstrelas(id);
      if (pessoaCarregada.current === id) {
        setSaldo(resumo.saldoDisponivel);
      }
    } catch {
      if (pessoaCarregada.current === id) {
        setSaldo(null);
      }
    } finally {
      if (pessoaCarregada.current === id) {
        setCarregando(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregar(pessoaId);
  }, [pessoaId, atualizacaoSaldo, carregar]);

  return (
    <CabecalhoArea
      area="desenvolvimento"
      titulo={tituloDaPessoa("Biblioteca", nomePessoa)}
      lateral={<SaldoEstrelas saldo={saldo} carregando={carregando} />}
    />
  );
}
