import { Avatar } from "@mantine/core";
import { corDaPessoa } from "@/tema/cor-pessoa";
import { coresPef } from "@/tema/mantine";

/** Avatar com a inicial na cor da pessoa (Guia §2). Decorativo: o nome aparece ao lado. */
export function AvatarPessoa({
  pessoaId,
  nome,
  tamanho = 52,
}: {
  pessoaId: string;
  nome: string;
  tamanho?: number;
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
          background: coresPef.superficie,
          color: cor.tinta,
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
