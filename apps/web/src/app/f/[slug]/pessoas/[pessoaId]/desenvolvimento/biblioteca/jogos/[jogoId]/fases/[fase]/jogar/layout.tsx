import type { Viewport } from "next";
import type { ReactNode } from "react";

/**
 * PAL-04: só a partida desenha até as bordas do aparelho; o palco devolve a área segura com
 * `env(safe-area-inset-*)`. As demais telas continuam dentro da área segura.
 */
export const viewport: Viewport = { viewportFit: "cover" };

export default function LayoutPartida({ children }: { children: ReactNode }) {
  return children;
}
