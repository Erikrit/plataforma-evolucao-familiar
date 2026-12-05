"use client";

import { ThemeIcon } from "@mantine/core";
import type { ReactNode } from "react";
import { coresPef } from "@/tema/mantine";

type PropsIcone = {
  rotulo: string;
  cor?: string;
  /** Itens de Cuidados usam a cor menta da área (spec V2, ticket 12). */
  areaCuidados?: boolean;
  tamanho?: number;
  children: ReactNode;
};

function MolduraIcone({
  rotulo,
  cor = "azul",
  areaCuidados = false,
  tamanho = 36,
  children,
}: PropsIcone) {
  return (
    <ThemeIcon
      variant="light"
      color={cor}
      size={tamanho}
      radius="md"
      style={
        areaCuidados
          ? { background: coresPef.cuidadosFundo, color: coresPef.cuidadosIcone }
          : undefined
      }
      aria-label={rotulo}
      title={rotulo}
    >
      {children}
    </ThemeIcon>
  );
}

function SvgBase({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** Medicamento / dose (não usar para desenvolvimento). */
export function IconeMedicamento() {
  return (
    <MolduraIcone rotulo="Medicamento" areaCuidados>
      <SvgBase>
        <path d="M10.5 3.5 8 6l10 10 2.5-2.5a3.5 3.5 0 0 0-5-5Z" />
        <path d="m8 6-4.5 4.5a3.5 3.5 0 0 0 5 5L18 6" />
        <path d="m12 10 4 4" />
      </SvgBase>
    </MolduraIcone>
  );
}

/** Consulta. */
export function IconeConsulta() {
  return (
    <MolduraIcone rotulo="Consulta" areaCuidados>
      <SvgBase>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 11h18" />
        <path d="M12 15v3M10.5 16.5h3" />
      </SvgBase>
    </MolduraIcone>
  );
}

/** Exame / documento clínico. */
export function IconeExame() {
  return (
    <MolduraIcone rotulo="Exame" areaCuidados>
      <SvgBase>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6M9 17h4" />
      </SvgBase>
    </MolduraIcone>
  );
}

export function IconeDoseTomou() {
  return (
    <MolduraIcone rotulo="Tomou conforme o relato" cor="teal">
      <SvgBase>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </SvgBase>
    </MolduraIcone>
  );
}

export function IconeDoseNaoTomou() {
  return (
    <MolduraIcone rotulo="Informou que não tomou" cor="orange">
      <SvgBase>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12h8" />
      </SvgBase>
    </MolduraIcone>
  );
}

export function IconeDoseSemConfirmacao() {
  return (
    <MolduraIcone rotulo="Sem confirmação" cor="gray">
      <SvgBase>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5" />
        <path d="M12 16h.01" />
      </SvgBase>
    </MolduraIcone>
  );
}

function SvgConcluiu() {
  return (
    <SvgBase>
      <path d="m8 14 4 4 8-10" />
      <path d="M5 20h6" />
      <path d="M7 4h2l1 4H8Z" />
    </SvgBase>
  );
}

function SvgParticipou() {
  return (
    <SvgBase>
      <circle cx="9" cy="8" r="3" />
      <circle cx="16" cy="9" r="2.5" />
      <path d="M3 19c1.5-3 4-4.5 6-4.5s4.5 1.5 6 4.5" />
      <path d="M14 14.5c1.2 0 2.8.7 4 2.5" />
    </SvgBase>
  );
}

export function IconeConcluiu({ compacto = false }: { compacto?: boolean }) {
  if (compacto) {
    return (
      <span aria-hidden style={{ display: "inline-flex" }}>
        <SvgConcluiu />
      </span>
    );
  }
  return (
    <MolduraIcone rotulo="Concluiu" cor="violet">
      <SvgConcluiu />
    </MolduraIcone>
  );
}

export function IconeParticipou({ compacto = false }: { compacto?: boolean }) {
  if (compacto) {
    return (
      <span aria-hidden style={{ display: "inline-flex" }}>
        <SvgParticipou />
      </span>
    );
  }
  return (
    <MolduraIcone rotulo="Participou" cor="indigo">
      <SvgParticipou />
    </MolduraIcone>
  );
}

export function IconeBrincadeira() {
  return (
    <MolduraIcone rotulo="Brincadeira" cor="violet">
      <SvgBase>
        <path d="M12 3 9.5 8H4l4.5 3.5L6.5 17 12 14l5.5 3-2-5.5L20 8h-5.5Z" />
      </SvgBase>
    </MolduraIcone>
  );
}

/** Traço de cada categoria de Desenvolvimento; sem categoria, a estrela da brincadeira. */
const TRACO_CATEGORIA: Record<string, ReactNode> = {
  raciocinio: (
    <>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3Z" />
    </>
  ),
  coordenacao: (
    <>
      <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12" />
      <path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0V12" />
      <path d="M14 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4 15.5a1.5 1.5 0 0 1 2.5-1.6L8 16" />
    </>
  ),
  memoria_atencao: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  linguagem: (
    <>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
      <path d="M8.5 11h7" />
      <path d="M8.5 14.5h4" />
    </>
  ),
  criatividade: (
    <>
      <path d="M12 3a9 9 0 0 0 0 18c1 0 1.5-.7 1.5-1.5 0-1.2-1-1.5-1-2.5S13.3 15 14.5 15H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </>
  ),
  autonomia: (
    <>
      <path d="M4 21v-7" />
      <path d="M4 14s1.5-2 4.5-2 4.5 2 7.5 2 4-1 4-1V5s-1 1-4 1-4.5-2-7.5-2S4 5 4 5v9" />
    </>
  ),
  numeros: (
    <>
      <path d="M9 4 7 20" />
      <path d="M17 4l-2 16" />
      <path d="M4 9h16" />
      <path d="M3 15h16" />
    </>
  ),
};

/**
 * Moldura decorativa na cor sol de Desenvolvimento (spec V2, ticket 13): o nome
 * do item ou da categoria sempre aparece em texto ao lado.
 */
function MolduraDesenvolvimento({ children }: { children: ReactNode }) {
  return (
    <ThemeIcon
      size={40}
      radius="md"
      style={{ background: coresPef.desenvolvimentoFundo, color: coresPef.desenvolvimentoIcone }}
    >
      <SvgBase>{children}</SvgBase>
    </ThemeIcon>
  );
}

/** Ícone da categoria da atividade; sem categoria conhecida, a estrela da brincadeira. */
export function IconeCategoriaDesenvolvimento({ categoria }: { categoria: string | null }) {
  return (
    <MolduraDesenvolvimento>
      {(categoria && TRACO_CATEGORIA[categoria]) ?? (
        <path d="M12 3 9.5 8H4l4.5 3.5L6.5 17 12 14l5.5 3-2-5.5L20 8h-5.5Z" />
      )}
    </MolduraDesenvolvimento>
  );
}

/** Recompensa (presente). */
export function IconeRecompensa() {
  return (
    <MolduraDesenvolvimento>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </MolduraDesenvolvimento>
  );
}

/** Estrela decorativa da área Desenvolvimento, nas cores do tema. */
export function IconeEstrela({ tamanho = 22 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden focusable="false">
      <path
        fill={coresPef.apoio}
        stroke={coresPef.desenvolvimentoIcone}
        strokeWidth="1.2"
        strokeLinejoin="round"
        d="M12 2.5 14.9 9l6.9.6-5.2 4.4 1.6 6.7L12 17.8 5.8 20.7l1.6-6.7L2.2 9.6 9.1 9 12 2.5z"
      />
    </svg>
  );
}

export function MarcadorEventoHistorico({ tipo }: { tipo: string }) {
  if (
    tipo === "dose" ||
    tipo === "registro_dose" ||
    tipo === "correcao_dose" ||
    tipo === "medicamento" ||
    tipo === "programacao" ||
    tipo === "encerramento" ||
    tipo === "suspensao"
  ) {
    return <IconeMedicamento />;
  }
  if (tipo === "consulta") return <IconeConsulta />;
  if (tipo === "exame" || tipo === "anexo") return <IconeExame />;
  if (
    tipo === "participacao" ||
    tipo === "correcao_participacao" ||
    tipo === "resgate_recompensa"
  ) {
    return <IconeBrincadeira />;
  }
  return (
    <MolduraIcone rotulo="Observação" cor="gray">
      <SvgBase>
        <path d="M5 5h14v10H9l-4 4V5Z" />
      </SvgBase>
    </MolduraIcone>
  );
}

export function MarcadorSituacaoDose({ situacao }: { situacao: string }) {
  if (situacao === "tomou_conforme_informacao") return <IconeDoseTomou />;
  if (situacao === "informou_nao_tomou") return <IconeDoseNaoTomou />;
  return <IconeDoseSemConfirmacao />;
}
