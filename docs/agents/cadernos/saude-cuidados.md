# Caderno — Saúde e cuidados

**Agente:** `.claude/agents/saude-cuidados.md` · **Revisado:** 29/12/2026, base develop e217f902

## Fontes donas

- `docs/produto/REALINHAMENTO-ESTRATEGICO.md` — RE-01..03 aprovadas, §9 B3 (planejamento, não liberação).
- `docs/produto/v3/REALINHAMENTO.md` — revisão documental, hipóteses V3-AL (não aprovações funcionais).

- `docs/modulos/02-cuidados-vovo/ESPECIFICACAO.md` — CUI-F01 a CUI-F11, §5 (permissões), §6 (dados informados × automáticos), §8 (critérios), §10 (download privado de exames), §11 (UX de consultas e exames), §12 (V2).
- `docs/arquitetura/DECISOES.md` — ADR-007 (prescrição como anexo + horários estruturados), ADR-010 (PDF sob demanda).
- `docs/produto/DOCUMENTO-MESTRE.md` §5 (módulo) e §8 (autonomia e proteção).

## Decisões vigentes

- O módulo não é prontuário nem orientação clínica; relatos sem inferência clínica.
- Medicamento com horários conferidos; prescrição como anexo + horários estruturados (ADR-007).
- Exames e anexos privados; download privado (E3); PDF gerado sob demanda, sem cópia persistente.
- A pessoa cuidada entende quem acompanha seus cuidados e participa das escolhas; administrador não herda acesso clínico.
- Colaboradora registra só ocorrências relevantes, sem relatório de turno.
- Web Push e lembretes automáticos reais ainda não implementados; horários continuam consultáveis sem Push.
- V2: erro de validação em pop-up; objetivos de corrigir o salvamento de medicamentos, telas confusas e a visualização de exames.

## Faixa padrão

**Decide sozinho (L1/L2):** clareza de dose, unidade, horário e vigência em tela e texto; o que o histórico preserva ao editar, suspender ou encerrar; linguagem para a pessoa idosa; o que um relato pode ou não sugerir.

**Consulta antes:** acesso e exposição de dado de saúde → seguranca-privacidade; tela e fluxo → ux-ui; modelo e migração → arquitetura-produto.

**Para no Presidente (GOV-AG-03):** qualquer funcionalidade que interprete sintoma, sugira conduta ou calcule dose; lembretes automáticos reais (Push); fechamento de versão.

## Armadilhas

- V3-AL02..04 são propostas; avaliar finalidade, registro mínimo, lembretes opcionais e revisão profissional, sem interpretação clínica automatizada.

- Texto de dose alterado sem passar por você (regra da EST-V3: TEXTO que muda o sentido vai a CT).
- Editar medicamento apagando a versão anterior.
- Alerta com tom de urgência clínica.
- Dado de saúde visível na tela de quem só acompanha Desenvolvimento.
