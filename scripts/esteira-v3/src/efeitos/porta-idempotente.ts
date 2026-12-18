/**
 * Porta de efeito mock com chave estável por efeito lógico
 * (não blocoId+tentativa). F1: memória apenas; não prova durabilidade.
 */
export type RegistroEfeito = {
  chave: string;
  em: number;
  payload: unknown;
};

export class PortaIdempotenteMock {
  private readonly feitos = new Map<string, RegistroEfeito>();
  contador = 0;
  falharNaProxima = false;

  /** Chave lógica estável: tipo + identidade do efeito. */
  static chaveLogica(tipo: string, identidade: string): string {
    return `${tipo}::${identidade}`;
  }

  async executar<T>(chave: string, efeito: () => Promise<T> | T): Promise<{
    executou: boolean;
    resultado: T | RegistroEfeito;
    contador: number;
  }> {
    const existente = this.feitos.get(chave);
    if (existente) {
      return { executou: false, resultado: existente, contador: this.contador };
    }
    if (this.falharNaProxima) {
      this.falharNaProxima = false;
      throw new Error("EFEITO_INJETADO_FALHOU");
    }
    const resultado = await efeito();
    this.contador += 1;
    const reg: RegistroEfeito = { chave, em: Date.now(), payload: resultado };
    this.feitos.set(chave, reg);
    return { executou: true, resultado, contador: this.contador };
  }

  antesDepois(): { chaves: string[]; contador: number } {
    return { chaves: [...this.feitos.keys()], contador: this.contador };
  }
}
