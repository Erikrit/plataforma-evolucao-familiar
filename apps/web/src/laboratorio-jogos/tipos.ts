import type { FaseJogoResumo, InicioPartida, JogoResumo, NivelJogo } from "@/lib/api";

export type AmostraLab = {
  marca: string;
  jogo: JogoResumo;
  fase: FaseJogoResumo;
  inicio: InicioPartida;
  href: string;
  jogoId: string;
  nivel: NivelJogo;
  faseNumero: number;
  variante: number;
};

export type IndiceAmostra = {
  jogoId: string;
  nivel: NivelJogo;
  fase: number;
  variante: number;
  href: string;
};

export type JogoLabPacote = {
  id: string;
  nome: string;
  indice: IndiceAmostra[];
  amostras: Record<string, AmostraLab>;
};

export type PacoteLab = {
  marca: string;
  geradoEm: string;
  jogos: JogoLabPacote[];
};
