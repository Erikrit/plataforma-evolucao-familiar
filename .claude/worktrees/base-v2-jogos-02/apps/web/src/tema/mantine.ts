import { createTheme, rem, type CSSVariablesResolver } from "@mantine/core";

/**
 * Identidade Família Viva — docs/ux-ui/GUIA-DE-EXPERIENCIA.md §2.
 * Fonte única de cor: componentes usam o tema ou `coresPef`, nunca cor fixa.
 */
export const coresPef = {
  primaria: "#3A4FE0",
  primariaSuave: "#ECEEFD",
  apoio: "#FFB627",
  fundo: "#F4F6FD",
  texto: "#1D2550",
  textoSecundario: "#4A5480",
  superficie: "#FFFFFF",
  borda: "#D5DBF0",
  navegacao: "#1D2550",
  navegacaoTexto: "#C9CFF2",
  cuidadosFundo: "#DDF5EE",
  cuidadosIcone: "#0B6B53",
  desenvolvimentoFundo: "#FFF1D1",
  desenvolvimentoIcone: "#9A5B00",
  desenvolvimentoTexto: "#8A5200",
  atencaoFundo: "#FFF1D1",
  atencaoTexto: "#8A5200",
  sombraCartao: "0 6px 18px color-mix(in srgb, #1D2550 8%, transparent)",
} as const;

const fonteCorpo =
  'var(--fonte-corpo), "Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif';
const fonteTitulo = 'var(--fonte-titulo), "Baloo 2", system-ui, sans-serif';

export const temaPef = createTheme({
  primaryColor: "azul",
  black: coresPef.texto,
  colors: {
    azul: [
      "#ECEEFD",
      "#D6DAFA",
      "#ADB5F4",
      "#8390EE",
      "#6070E8",
      "#4A5EE4",
      "#3A4FE0",
      "#2A3BB8",
      "#212F92",
      "#18226B",
    ],
    apoio: [
      "#FFF8E6",
      "#FFF1D1",
      "#FFE2A3",
      "#FFD06B",
      "#FFC243",
      "#FFB627",
      "#E89E0C",
      "#B87A00",
      "#9A5B00",
      "#3B2600",
    ],
  },
  fontFamily: fonteCorpo,
  fontSizes: {
    xs: rem(12),
    sm: rem(14),
    md: rem(16),
    lg: rem(18),
    xl: rem(20),
  },
  headings: {
    fontFamily: fonteTitulo,
    fontWeight: "700",
    sizes: {
      h1: { fontSize: rem(30), lineHeight: "1.15", fontWeight: "800" },
      h2: { fontSize: rem(22), lineHeight: "1.25" },
      h3: { fontSize: rem(20), lineHeight: "1.3" },
    },
  },
  defaultRadius: "md",
  radius: {
    xs: rem(4),
    sm: rem(8),
    md: rem(12),
    lg: rem(16),
    xl: rem(24),
  },
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(24),
    xl: rem(32),
  },
  components: {
    Button: {
      defaultProps: {
        size: "md",
        radius: "lg",
      },
      styles: {
        root: {
          minHeight: rem(44),
        },
      },
    },
    Card: {
      styles: {
        // Guia §2: cartões com cantos de 24 px e sombra leve, em todas as telas.
        root: {
          borderRadius: rem(24),
          boxShadow: coresPef.sombraCartao,
        },
      },
    },
    // Abas e filtros em pílula: item atual em fundo branco (spec V2, ticket 12).
    SegmentedControl: {
      defaultProps: {
        radius: "xl",
        size: "md",
      },
      styles: {
        root: {
          background: coresPef.primariaSuave,
          padding: rem(4),
        },
        label: {
          // Alvo de toque de 44 px (Guia §2; proposto no ticket 12, feito no 13).
          minHeight: rem(44),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      },
    },
    // Menu do celular com alvo de 44 px (Guia §2): as linhas ficam no centro.
    Burger: {
      styles: {
        root: {
          width: rem(44),
          height: rem(44),
          padding: `calc((${rem(44)} - var(--burger-size)) / 2)`,
        },
      },
    },
    TextInput: {
      defaultProps: {
        size: "md",
      },
    },
    Select: {
      defaultProps: {
        size: "md",
      },
    },
    // Campo de senha com 44 px e botão de mostrar a senha de 44 px (Guia §2, ticket 15).
    PasswordInput: {
      defaultProps: {
        size: "md",
        rightSectionWidth: rem(44),
      },
      styles: {
        // O campo digitável fica dentro do contorno de 1 px: 46 por fora = 44 por dentro.
        input: {
          minHeight: rem(46),
        },
        visibilityToggle: {
          width: rem(44),
          height: rem(44),
          minWidth: rem(44),
          minHeight: rem(44),
        },
      },
    },
    Alert: {
      defaultProps: {
        radius: "lg",
      },
    },
  },
});

/** Texto secundário (`c="dimmed"`) com 4,5:1 ou mais sobre o fundo (Guia §2). */
export const resolverVariaveisPef: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--mantine-color-dimmed": coresPef.textoSecundario,
  },
  dark: {},
});
