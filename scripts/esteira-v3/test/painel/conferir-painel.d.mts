export function conferir(raiz: string): Promise<{ decisao: string | null; casos: { id: string; nome: string; ok: boolean; erro?: string }[] }>;
