import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/.next-qg*/**",
      "**/.next-lab*/**",
      "**/coverage/**",
      "tmp/**",
      "docs/**",
      ".cursor/**",
      ".codex/**",
      ".claude/**",
      ".esteira-local/**",
      "scripts/**",
      "apps/**/scripts/**",
      "apps/**/prisma/**",
      "apps/web/next-env.d.ts",
      "**/*.cjs",
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["apps/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
);
