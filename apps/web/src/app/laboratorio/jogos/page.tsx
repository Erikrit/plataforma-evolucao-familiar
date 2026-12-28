import { Suspense } from "react";
import { notFound } from "next/navigation";

/**
 * Laboratório local (PILOTO-01 / 14t). Só entra no grafo jogável com
 * PEF_LABORATORIO_JOGOS=1 (build/dist `.next-lab`). Sem a flag: 404.
 */
export default async function PaginaLaboratorioJogos() {
  if (process.env.PEF_LABORATORIO_JOGOS !== "1") {
    notFound();
  }
  const { LaboratorioJogosApp } = await import("@/laboratorio-jogos/laboratorio-app");
  return (
    <Suspense fallback={<p>Preparando laboratório…</p>}>
      <LaboratorioJogosApp />
    </Suspense>
  );
}
