import {
  createTheme,
  rem,
  type ButtonProps,
  type CSSVariablesResolver,
  type MantineTheme,
} from "@mantine/core";
import { ALVOS, PALETA_CUIDADOS, TIPOGRAFIA, coresPef } from "@/tema/tokens";

/**
 * Identidade Família Viva — docs/ux-ui/GUIA-DE-EXPERIENCIA.md §2.
 * Tokens em `tokens.ts` (fonte única); aqui só o tema Mantine que os aplica.
 */
export { coresPef };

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
    // Botões cheios de Cuidados (ticket 10): `color="cuidados"`, nunca `teal` (2,55:1).
    cuidados: [...PALETA_CUIDADOS],
  },
  fontFamily: fonteCorpo,
  // MOD-01 (protótipo 09 v1): corpo de 17 px; as telas de Cuidados ampliam para 18
  // com `varsLeituraCuidados` (aplicado no ticket 11a).
  fontSizes: {
    xs: rem(TIPOGRAFIA.rotulo),
    sm: rem(TIPOGRAFIA.secundario),
    md: rem(TIPOGRAFIA.corpo),
    lg: rem(TIPOGRAFIA.corpoCuidados),
    xl: rem(TIPOGRAFIA.secao),
  },
  headings: {
    fontFamily: fonteTitulo,
    fontWeight: "700",
    sizes: {
      // Título da tela cresce com a largura: 28 px no celular estreito, 34 px no máximo.
      h1: {
        fontSize: `clamp(${rem(TIPOGRAFIA.telaMin)}, 8vw, ${rem(TIPOGRAFIA.telaMax)})`,
        lineHeight: "1.1",
        fontWeight: "800",
      },
      h2: { fontSize: rem(22), lineHeight: "1.25" },
      h3: { fontSize: rem(20), lineHeight: "1.3" },
    },
  },
  defaultRadius: "md",
  radius: {
    xs: rem(4),
    sm: rem(8),
    md: rem(12),
    lg: rem(18),
    xl: rem(24),
  },
  // MOD-06: 28 px entre as seções da tela.
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(28),
    xl: rem(32),
  },
  components: {
    // Objeto simples (sem `Button.extend`): o tema também é lido no servidor.
    Button: {
      defaultProps: {
        size: "md",
        radius: "lg",
      },
      // Protótipo 09: botão padrão de 52 px; tamanhos menores mantêm o mínimo de 44 px.
      vars: (_tema: MantineTheme, props: ButtonProps) => ({
        root:
          (props.size ?? "md") === "md"
            ? { "--button-height": rem(ALVOS.botao) }
            : {},
      }),
      styles: {
        root: {
          minHeight: rem(ALVOS.minimo),
        },
      },
    },
    // Menu: cantos de 16 px e item atual em azul suave; alturas em --pef-alvo-menu/-submenu (globals.css).
    NavLink: {
      vars: () => ({
        root: {
          "--nl-bg": coresPef.primariaSuave,
          "--nl-color": coresPef.primariaEscura,
          "--nl-hover": coresPef.fundo,
        },
      }),
      styles: {
        root: {
          borderRadius: rem(16),
        },
        label: {
          fontWeight: 700,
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
          // 11c: "Brincadeiras" e "Personalizado" não cabem num terço de 320 px nem com texto
          // a 200%; a opção que não cabe desce de linha em vez de sair do cartão.
          flexWrap: "wrap",
        },
        label: {
          // Alvo de toque de 44 px (Guia §2; proposto no ticket 12, feito no 13).
          minHeight: rem(44),
          // Ticket 10: com o corpo de 17 px, "Personalizado" era cortado em 320 px.
          // Rótulo em 15 px e quebra de linha em vez de corte (ampliação de texto).
          fontSize: "var(--mantine-font-size-sm)",
          whiteSpace: "normal",
          lineHeight: 1.2,
          textAlign: "center",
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
    // Painéis (relato de dose, detalhes): o X do Mantine vinha sem nome e com 28 px (ticket 11a).
    Drawer: {
      defaultProps: {
        closeButtonProps: { "aria-label": "Fechar", size: ALVOS.minimo },
      },
    },
  },
});

/** Texto secundário (`c="dimmed"`) com 4,5:1 ou mais sobre o fundo (Guia §2). */
export const resolverVariaveisPef: CSSVariablesResolver = () => ({
  // Variáveis para o CSS global (cartão tocável e menu), da mesma fonte dos tokens.
  variables: {
    "--pef-sombra-alta": coresPef.sombraAlta,
    // Alturas do menu (ALVOS), lidas pelo CSS global do NavLink.
    "--pef-alvo-menu": `${ALVOS.itemMenu}px`,
    "--pef-alvo-submenu": `${ALVOS.subitemMenu}px`,
  },
  light: {
    "--mantine-color-dimmed": coresPef.textoSecundario,
  },
  dark: {},
});
