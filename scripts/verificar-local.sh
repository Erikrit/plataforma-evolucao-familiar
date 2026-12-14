#!/usr/bin/env bash
# Portões de qualidade com banco e API locais (Docker), para a esteira registrar
# authz e smokes com fingerprint. Não faz commit, push nem merge.
#
# Uso (no Claude Code ou no terminal, na raiz do repositório):
#   bash scripts/verificar-local.sh <DEMANDA> <BASE> <perfis...> [--entrega] [--integral]
# Exemplos:
#   bash scripts/verificar-local.sh V2-EXPERIENCIA 19659a9 qg1                       # ciclo do ticket
#   bash scripts/verificar-local.sh V2-EXPERIENCIA demanda qg2 qg3 --entrega --integral      # fechamento de entrega
#
# Só roda os perfis pedidos. Build: um só, por `qg.mjs --construir`; o QG o reaproveita
# (mesma base e fingerprint) em vez de buildar de novo. Banco: generate, migrate e carga
# só quando apps/api/prisma/, o banco ou o contêiner mudaram desde a última preparação
# (hash em .esteira-local/); ESTEIRA_PREPARAR_BANCO=1 força.
#
# Segurança: só aceita banco em localhost/127.0.0.1 (PostgreSQL do docker compose,
# dados fictícios). Nunca apaga nem recria banco; o banco da VPS não é tocado.
set -euo pipefail

DEMANDA="${1:?informe a demanda, ex.: V2-EXPERIENCIA}"
BASE="${2:?informe a base do diff (commit do ticket ou referenciaBase na entrega)}"
shift 2
PERFIS=()
ENTREGA=0
INTEGRAL=0
for arg in "$@"; do
  case "$arg" in
    qg1|qg2|qg3) PERFIS+=("$arg") ;;
    --entrega) ENTREGA=1 ;;
    --integral) INTEGRAL=1 ;;
    *) echo "Argumento inválido: $arg (perfis: qg1 qg2 qg3; opções: --entrega --integral)"; exit 2 ;;
  esac
done
[ "${#PERFIS[@]}" -gt 0 ] || { echo "Informe os perfis (qg1, qg2, qg3); nenhum roda por padrão."; exit 2; }

[ -f esteira.config.json ] || { echo "Rode na raiz do repositório."; exit 1; }
if [ "$ENTREGA" = 1 ] || [ "$BASE" = demanda ]; then
  FIXA="$(node -e 'const fs=require("fs");const c=JSON.parse(fs.readFileSync("esteira.config.json","utf8"));const d=JSON.parse(fs.readFileSync(c.estado,"utf8")).demanda;if(d?.id!==process.argv[1])process.exit(2);if(d.referenciaBase)process.stdout.write(d.referenciaBase);' "$DEMANDA")"
  if [ -n "$FIXA" ]; then
    if [ "$BASE" = demanda ] || [ "$BASE" = origin/develop ]; then BASE="$FIXA"; fi
    [ "$(git rev-parse --verify "$BASE" 2>/dev/null || true)" = "$FIXA" ] || { echo "Base da entrega diverge da base fixa. Recusado."; exit 2; }
  elif [ "$BASE" = demanda ]; then echo "Fixe a referenciaBase da demanda antes da entrega."; exit 2; fi
fi
git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null || { echo "Base $BASE não encontrada; rode git fetch."; exit 1; }

export DATABASE_URL="${DATABASE_URL:-postgresql://pef:pef_dev_local@localhost:5433/pef?schema=public}"
export API_URL="${API_URL:-http://localhost:3001}"
export API_PORT="${API_PORT:-3001}"
case "$DATABASE_URL" in
  *@localhost:*|*@127.0.0.1:*) ;;
  *) echo "DATABASE_URL não é local. Recusado."; exit 1 ;;
esac
case "$API_URL" in
  http://localhost:*|http://127.0.0.1:*) ;;
  *) echo "API_URL não é local. Recusado."; exit 1 ;;
esac

LOCAL=.esteira-local
mkdir -p "$LOCAL"
[ -f "$LOCAL/.gitignore" ] || printf '*\n' > "$LOCAL/.gitignore"

echo "== Banco local (docker compose)"
docker compose up -d postgres
for _ in $(seq 1 60); do
  docker compose exec -T postgres pg_isready -U pef -d pef >/dev/null 2>&1 && break
  sleep 1
done
docker compose exec -T postgres pg_isready -U pef -d pef >/dev/null

[ -d node_modules ] || npm ci

# Hash de apps/api/prisma/ (conteúdo, finais de linha normalizados) + banco + contêiner:
# contêiner recriado ou outro banco também exigem preparar de novo.
HASH_PRISMA="$(CONTAINER="$(docker compose ps -q postgres)" node -e '
const { createHash } = require("crypto"), fs = require("fs"), path = require("path");
const h = createHash("sha256");
const andar = (d) => fs.readdirSync(d, { withFileTypes: true })
  .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  .forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return andar(p);
    h.update(`${p.replace(/\\/g, "/")}\0`);
    h.update(fs.readFileSync(p).toString("latin1").replace(/\r\n/g, "\n"), "latin1");
  });
andar("apps/api/prisma");
h.update(`\0${process.env.DATABASE_URL}\0${process.env.CONTAINER ?? ""}`);
console.log(h.digest("hex"));
')"
ANTERIOR="$(cat "$LOCAL/prisma.sha256" 2>/dev/null || true)"
if [ "${ESTEIRA_PREPARAR_BANCO:-0}" = 1 ] || [ "$HASH_PRISMA" != "$ANTERIOR" ] || [ ! -d node_modules/.prisma/client ]; then
  echo "== Banco: prisma/ mudou desde a última preparação; generate, migrações versionadas e carga oficial (idempotentes)"
  npm run -s prisma:generate -w @pef/api
  npm run -s prisma:migrate:deploy -w @pef/api
  npm run -s db:carga-oficial -w @pef/api
  printf '%s\n' "$HASH_PRISMA" > "$LOCAL/prisma.sha256"
else
  echo "== Banco: prisma/ igual à última preparação; generate, migrate e carga pulados"
fi

PRECISA_BUILD=0
for perfil in "${PERFIS[@]}"; do [ "$perfil" = qg1 ] || PRECISA_BUILD=1; done
API_DE_PE=0
curl -fs "$API_URL/saude" >/dev/null 2>&1 && API_DE_PE=1

if [ "$PRECISA_BUILD" = 1 ]; then
  echo "== Build único (o QG reaproveita com o mesmo fingerprint)"
  node scripts/esteira/qg.mjs --construir --base "$BASE" || { echo "Build falhou; veja a saída acima."; exit 1; }
elif [ "$API_DE_PE" = 0 ]; then
  echo "== Build da API (só qg1; para subir a API)"
  npm run -s build -w @pef/api
fi

API_PID=""
if [ "$API_DE_PE" = 1 ]; then
  echo "API já respondendo em $API_URL; usando a existente."
else
  # `exec` faz o PID do subshell ser o da API, para o trap encerrá-la.
  ( cd apps/api && exec node dist/main.js > ../../.esteira-api.local.log 2>&1 ) &
  API_PID=$!
  trap '[ -n "$API_PID" ] && kill "$API_PID" 2>/dev/null || true' EXIT
  for _ in $(seq 1 60); do curl -fs "$API_URL/saude" >/dev/null 2>&1 && break; sleep 1; done
  curl -fs "$API_URL/saude" >/dev/null || { echo "API não subiu; veja .esteira-api.local.log"; exit 1; }
fi

STATUS=0
for perfil in "${PERFIS[@]}"; do
  EXTRA=()
  [ "$ENTREGA" = 1 ] && [ "$perfil" != qg1 ] && EXTRA=(--entrega)
  [ "$INTEGRAL" = 1 ] && EXTRA+=(--integral)
  echo "== Portão $perfil ($DEMANDA, base $BASE)${EXTRA[*]:+ ${EXTRA[*]}}"
  node scripts/esteira/qg.mjs --perfil "$perfil" --demanda "$DEMANDA" --base "$BASE" ${EXTRA[@]+"${EXTRA[@]}"} || STATUS=$?
done

echo "== Fingerprint dos perfis rodados"
for perfil in "${PERFIS[@]}"; do
  node scripts/esteira/qg.mjs --verificar-fingerprint --demanda "$DEMANDA" --perfil "$perfil" || STATUS=1
done
if [ "$ENTREGA" = 1 ]; then
  node scripts/esteira/qg.mjs --verificar-entrega --demanda "$DEMANDA" || STATUS=1
fi
echo "Evidências em docs/esteira/evidencias/$DEMANDA/ (locais, ignoradas pelo Git)."
exit "$STATUS"
