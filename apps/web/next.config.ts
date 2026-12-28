import type { NextConfig } from "next";

// PAL-12: versão do build no endereço do service worker; publicar de novo apaga o cache antigo.
const VERSAO_APP = process.env.PEF_VERSAO_APP ?? Date.now().toString(36);

const laboratorioJogos = process.env.PEF_LABORATORIO_JOGOS === "1" ? "1" : "";

const configuracao: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_VERSAO_APP: VERSAO_APP,
    // Inlinado no build: sem a flag o laboratório vira 404 e o import dinâmico some.
    PEF_LABORATORIO_JOGOS: laboratorioJogos,
  },
  // Imagem Docker de homologação/produção usa o servidor mínimo gerado pelo Next.
  output: "standalone",
  // Fixtures do lab ficam fora do standalone: a rota lê o JSON em runtime.
  outputFileTracingExcludes: {
    "*": [
      "./.lab-jogos/**",
      ".lab-jogos/**",
      "./apps/web/.lab-jogos/**",
      "apps/web/.lab-jogos/**",
    ],
  },
  // Permite build QG / laboratório em pasta alternativa quando `.next` está travado pelo next:dev.
  ...(process.env.PEF_NEXT_DIST_DIR
    ? { distDir: process.env.PEF_NEXT_DIST_DIR }
    : {}),
  eslint: {
    // Lint roda via `npm run lint` na raiz (QG-1).
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: ["@mantine/core", "@mantine/hooks", "@mantine/notifications"],
  },
};

export default configuracao;
