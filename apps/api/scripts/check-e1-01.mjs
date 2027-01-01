/** Check estático E1-01: slug, login contextual e ausência de login global. */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const resultados = [];
const reg = (nome, ok, detalhe) => resultados.push({ nome, ok, detalhe });

const schema = readFileSync(join(raiz, "apps/api/prisma/schema.prisma"), "utf8");
const sessao = readFileSync(
  join(raiz, "apps/api/src/auth/servico-sessao.ts"),
  "utf8",
);
const controlador = readFileSync(
  join(raiz, "apps/api/src/auth/controlador-sessao.ts"),
  "utf8",
);
const api = readFileSync(join(raiz, "apps/web/src/lib/api.ts"), "utf8");
/** Regra citada só em comentário não está na tela. */
const lerTela = (rel) =>
  readFileSync(join(raiz, "apps/web/src", rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const telas = {
  raiz: lerTela("app/page.tsx"),
  f: lerTela("app/f/page.tsx"),
  boasVindas: lerTela("componentes/boas-vindas-familia.tsx"),
  fundacao: lerTela("componentes/painel-fundacao.tsx"),
};
const paginaEntrar = join(
  raiz,
  "apps/web/src/app/f/[slug]/entrar/page.tsx",
);
const provision = readFileSync(
  join(raiz, "apps/api/scripts/lib-provisionar-familia.mjs"),
  "utf8",
);

reg(
  "schema-slug-unico",
  /slug\s+String\s+@unique/.test(schema),
  "Familia.slug @unique",
);
reg(
  "entrar-exige-slug",
  sessao.includes("familiaSlug") &&
    sessao.includes("normalizarSlugFamilia") &&
    controlador.includes("familiaSlug") &&
    controlador.includes("Informe o endereço da família"),
  "POST /sessoes contextual",
);
reg(
  "cliente-envia-slug",
  /entrar\(\s*email:\s*string,\s*senha:\s*string,\s*familiaSlug:\s*string/.test(
    api,
  ) && api.includes("familiaSlug"),
  "api.entrar(familiaSlug)",
);
/** E1-ENT-01 e CA-PIL-P01-01: devolve as regras da entrada sem sessão que foram quebradas. */
function regrasQuebradas(t) {
  const todas = Object.values(t);
  const regras = {
    "sem-login": !todas.some((tela) =>
      /\bentrar\(|PasswordInput|type="password"|["'`]\/(entrar|login)\b/.test(tela),
    ),
    // Só /f/criar é endereço literal; o da família vem do que a pessoa digita.
    "sem-familia-fixa":
      !todas.some((tela) =>
        /oliveira|\/f\/(\$\{["'`]|(?!criar["'`])[\w-])/i.test(tela),
      ) && t.boasVindas.includes('setIdentificador] = useState("")'),
    // Só quem tem família é redirecionado; sem sessão, nada vem antes das boas-vindas.
    "mesma-entrada": [t.raiz, t.f].every((tela) =>
      /useSessao\(\);\s*if \(!pronto\) \{\s*return \(\s*<Container[^;]*\);\s*\}\s*if \(usuario\?\.familia\?\.slug\) \{\s*return <RedirecionarRotaLegada \/>;\s*\}\s*return \(\s*<TelaPublica>\s*<BoasVindasFamilia \/>\s*<\/TelaPublica>/.test(
        tela,
      ),
    ),
    "oferece-criar":
      /<Button component=\{Link\} href="\/f\/criar"[^<>]*>\s*Criar minha família\s*</.test(
        t.boasVindas,
      ) && !/\bdisabled\b/.test(t.boasVindas),
    "oferece-acessar":
      /<Button type="submit"[^<>]*>\s*Continuar para entrar\s*</.test(t.boasVindas) &&
      /href=\{`#\$\{ID_ACESSAR\}`\}[^<]*>\s*Acessar minha família\s*</.test(
        t.boasVindas,
      ) &&
      t.boasVindas.includes("id={ID_ACESSAR}") &&
      t.boasVindas.includes("onSubmit={aoAcessar}") &&
      t.boasVindas.includes("router.push(`/f/${encodeURIComponent(slug)}/entrar`)"),
  };
  return Object.keys(regras).filter((regra) => !regras[regra]);
}

const quebradas = regrasQuebradas(telas);
reg(
  "home-sem-login-global",
  quebradas.length === 0,
  quebradas.length
    ? `regras quebradas: ${quebradas.join(", ")}`
    : "/ e /f sem login global nem família fixa, com criar e acessar",
);

// Prova em memória: quebrar uma regra na tela tem de derrubar essa regra.
const QUEBRAS = [
  ["sem-login", "raiz", "<BoasVindasFamilia />\n    </TelaPublica>", "<BoasVindasFamilia />\n    </TelaPublica><PasswordInput />"],
  ["sem-login", "f", "const { pronto, usuario } = useSessao();", "const { pronto, usuario, entrar } = useSessao(); entrar(email, senha);"],
  ["sem-familia-fixa", "boasVindas", "`/f/${encodeURIComponent(slug)}/entrar`);", "`/f/${encodeURIComponent(slug)}/entrar`); router.push(\"/f/silva/entrar\");"],
  ["sem-familia-fixa", "boasVindas", 'useState("")', 'useState("silva")'],
  ["mesma-entrada", "f", "<BoasVindasFamilia />", ""],
  ["mesma-entrada", "raiz", "if (usuario?.familia?.slug)", "if (!usuario)"],
  ["oferece-criar", "boasVindas", 'href="/f/criar"', 'href="/f"'],
  ["oferece-criar", "boasVindas", 'component={Link} href="/f/criar"', 'href="/f/criar"'],
  ["oferece-acessar", "boasVindas", "onSubmit={aoAcessar}", ""],
  ["oferece-acessar", "boasVindas", 'type="submit"', ""],
];
const naoPercebidas = QUEBRAS.filter(([regra, tela, trecho, troca]) => {
  const alterada = telas[tela].replaceAll("\r\n", "\n").replace(trecho, () => troca);
  return !regrasQuebradas({ ...telas, [tela]: alterada }).includes(regra);
}).map(([regra, tela]) => `${regra} em ${tela}`);
reg(
  "prova-entrada-quebrada",
  naoPercebidas.length === 0,
  naoPercebidas.length
    ? `quebras não percebidas: ${naoPercebidas.join("; ")}`
    : `${QUEBRAS.length} quebras em memória percebidas`,
);
reg(
  "pagina-entrar-familiar",
  existsSync(paginaEntrar),
  "apps/web/src/app/f/[slug]/entrar/page.tsx",
);
reg(
  "provision-privado-transacional",
  provision.includes("$transaction") &&
    provision.includes("administrador") &&
    provision.includes("COLISAO"),
  "CLI/lib provisiona admin em transação",
);

const ok = resultados.every((r) => r.ok);
console.log(JSON.stringify({ ok, resultados }, null, 2));
process.exit(ok ? 0 : 1);
