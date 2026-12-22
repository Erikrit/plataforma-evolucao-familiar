import { existsSync, readFileSync } from "node:fs";
import { NextResponse } from "next/server";

/**
 * PILOTO-01 / 14t: amostras só existem com PEF_LABORATORIO_JOGOS=1 e o JSON
 * apontado por PEF_LAB_JOGOS_AMOSTRAS (gerado por `lab:jogos`). Sem caminho
 * estático no código, o tracing do build normal não copia as fixtures.
 */
export function GET() {
  if (process.env.PEF_LABORATORIO_JOGOS !== "1") {
    return new NextResponse(null, { status: 404 });
  }
  const caminho = process.env.PEF_LAB_JOGOS_AMOSTRAS;
  if (!caminho || !existsSync(caminho)) {
    return NextResponse.json(
      { erro: "Amostras ainda não geradas. Rode npm run lab:jogos -w @pef/web." },
      { status: 503 },
    );
  }
  const corpo = readFileSync(caminho, "utf8");
  return new NextResponse(corpo, {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
