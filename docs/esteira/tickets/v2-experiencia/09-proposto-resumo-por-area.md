# 09 (proposto): Frase de resumo por área no cartão do Início

**O que entregar:** no cartão de pessoa do Início, cada área autorizada mostra uma frase curta de situação, como no protótipo aprovado: "Próxima dose às 14h" e "2 de 3 hoje" em Cuidados, "1 brincadeira ativa" e "12 estrelas" em Desenvolvimento.

**Origem:** ticket 02 da V2 (2026-12-04). O cartão hoje tem faixa, avatar, vínculo e as áreas com ícone e rótulo, mas não a frase, porque ela depende de dados que a API do Início ainda não entrega. O responsável aceitou o ticket 02 sem a frase em 2026-12-04.

**Bloqueado por:** nenhum. Exige decisão sobre quais dados entram no Início e a autorização de cada um.

**Status:** PENDING: proposto, aguarda priorização e alinhamento (`/sabatina`).

**Costura:** contrato do Início na API, com smoke de autorização; teste da frase com plural

**Risco:** medio (dado novo no Início; a frase só pode aparecer para quem tem acesso à área)

## Critérios

- [ ] A frase de cada área só aparece para quem tem autorização naquela área e pessoa (smoke de autorização).
- [ ] Sem dado clínico além do que a Rotina já mostra para o mesmo papel.
- [ ] Contagens com singular e plural corretos.
