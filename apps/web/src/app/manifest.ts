import type { MetadataRoute } from "next";
import { coresPef } from "@/tema/mantine";

export default function manifesto(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Plataforma de Evolução Familiar",
    short_name: "Evolução Familiar",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: coresPef.fundo,
    theme_color: coresPef.fundo,
    icons: [
      { src: "/icones/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
