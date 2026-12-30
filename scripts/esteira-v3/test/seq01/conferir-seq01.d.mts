export type CasoConferido = { id: string; prova: "CONTRATO" | "NAVEGADOR" | "REPOSITORIO"; nome: string; ok: boolean; erro?: string };
export function conferir(raiz: string): Promise<{ casos: CasoConferido[] }>;
export function conferirL3(raiz: string): Promise<{ casos: CasoConferido[] }>;
