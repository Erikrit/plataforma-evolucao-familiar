import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Baloo_2 } from "next/font/google";
import type { ReactNode } from "react";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { ProvedoresApp } from "@/componentes/provedores-app";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { coresPef } from "@/tema/mantine";
import "./globals.css";

/** Guia §2: fontes servidas pela própria aplicação (o next/font baixa no build). */
const fonteTitulo = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--fonte-titulo",
});
const fonteCorpo = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--fonte-corpo",
});

export const metadata: Metadata = {
  title: "Plataforma de Evolução Familiar",
  description: "Acompanhamento familiar simples e acolhedor",
};

/** PAL-04: barra do sistema na cor do fundo, igual ao manifest do PWA. */
export const viewport: Viewport = { themeColor: coresPef.fundo };

export default function LayoutRaiz({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      {...mantineHtmlProps}
      className={`${fonteTitulo.variable} ${fonteCorpo.variable}`}
    >
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <ProvedoresApp>{children}</ProvedoresApp>
      </body>
    </html>
  );
}
