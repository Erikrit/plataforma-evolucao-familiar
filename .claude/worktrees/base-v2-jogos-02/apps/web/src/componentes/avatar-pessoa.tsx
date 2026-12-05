import { Avatar } from "@mantine/core";
import { corDaPessoa } from "@/tema/cor-pessoa";
import { coresPef } from "@/tema/mantine";

/**
 * Avatar com a inicial na cor da pessoa (Guia §2). Decorativo: o nome aparece ao lado.
 * Sobre a faixa da pessoa, fundo branco e inicial na tinta; `preenchido` (sobre
 * cartão branco, como na gestão) usa a faixa e o texto dela, ambos ≥ 4,5:1.
 */
export function AvatarPessoa({
  pessoaId,
  nome,
  tamanho = 52,
  preenchido = false,
}: {
  pessoaId: string;
  nome: string;
  tamanho?: number;
  preenchido?: boolean;
}) {
  const cor = corDaPessoa(pessoaId);
  return (
    <Avatar
      size={tamanho}
      radius="50%"
      aria-hidden
      styles={{
        root: { flexShrink: 0 },
        placeholder: {
          background: preenchido ? cor.faixa : coresPef.superficie,
          color: preenchido ? cor.textoFaixa : cor.tinta,
          fontFamily: "var(--mantine-font-family-headings)",
          fontWeight: 800,
          fontSize: Math.round(tamanho * 0.46),
          border: "none",
        },
      }}
    >
      {nome.trim().charAt(0).toUpperCase() || "?"}
    </Avatar>
  );
}
