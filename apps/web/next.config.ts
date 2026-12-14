import type { NextConfig } from "next";

// PAL-12: versão do build no endereço do service worker; publicar de novo apaga o cache antigo.
const VERSAO_APP = process.env.PEF_VERSAO_APP ?? Date.now().toString(36);

const configuracao: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_VERSAO_APP: VERSAO_APP },
  // Imagem Docker de homologação/produção usa o servidor mínimo gerado pelo Next.
  output: "standalone",
  // Permite build QG em pasta alternativa quando `.next` está travado pelo next:dev.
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
