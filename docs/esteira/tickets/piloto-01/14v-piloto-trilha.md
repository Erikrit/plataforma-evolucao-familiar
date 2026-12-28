# 14v — Piloto de conceito — Trilha das Estrelas

**Status:** NEEDS_DECISION — 23/12/2026: ficha pronta, aguarda o Presidente; protótipo não iniciado. Base 3931a61d061f1952b2cfde7e1fe4a455b98daf9f.

**Bloqueado por:** 14t

**Condição de liberação:** predecessores COMPLETED; decisão GOV-JOG-21-05 aprovada.

**Risco:** medio (experimento isolado, sem integrar catálogo)

Fonte obrigatória: [Esteira especializada de jogos](../../ESTEIRA-JOGOS.md) e [GOV-JOG-22-01](../../ESTEIRA-JOGOS.md#gov-jog-22-01). Um ticket por sessão.

## Entrega e critérios

- [ ] Ficha de 1 página ([perfil mínimo, §4](../../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md#4-ficha-obrigatória-antes-do-protótipo-1-página)) aprovada pelo Presidente antes do protótipo, com o bloco de cada trilha do Fácil e os blocos não atendidos, com motivo. Pedagogia e Desenvolvimento Infantil só nos casos do [§6](../../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md#6-regra-de-consulta).
- [ ] Especialista em Jogos entrega o parecer consolidado na ficha, com consultas conforme GOV-JOG-22-01: objetivo, perfil, mecânica, alternativas, medidas relevantes e comparação com HEAD. Escolhas efetivas de percurso, obstáculos que alteram caminho, passagens móveis com janelas claras e travessia deliberada. Não vencer só tocando nas estrelas; não confundir esperar com dificuldade. Incorporar achados dos 14k/14m/14r à ficha.
- [ ] Criar apenas protótipo local jogável (12 amostras representativas, F1/F8/F15 nos 4 níveis, variante alternável; incluir F3/F5 quando necessário), sem gerar catálogo nem alterar fluxo público; usar motor/interface reais e fixtures de laboratório. Testes focais JQ2 a cada alteração.
- [ ] Auditor independente do autor joga via navegador, registra diferenças, estratégia deliberada versus ingênua, erro/recuperação, acessibilidade, solução e progressão; evidência rastreável JQ1/JQ2. Sem navegador = BLOCKED, não PASS.
- [ ] Diretor registra aceite delegado do conceito ou ajuste/rejeição/deferimento fundamentado, limitações, custo e próximos passos; até três tentativas pela causa. Conceito rejeitado fundamentado pode fechar avaliação técnica, nunca liberar geração. Escalar só L3 ou impasse real. Não solicitar aceite presidencial rotineiro do conceito; a aprovação da ficha, antes do protótipo, é a única exceção.
- [ ] Registrar ficha e relatório comparável com referência positiva, medições previstas em GOV-JOG-22-01 e recomendações ao 14w; QG-1/revisão/verificador aplicáveis. Sem expansão 120, mudança em catálogo, migração ou deploy.

## Ficha entregue para decisão (23/12/2026)

[Ficha da Trilha](jogos/trilha-estrelas.md). O primeiro critério só fecha com a aprovação do Presidente. Nenhum protótipo, amostra ou código foi criado.

**Perguntas ao Presidente**

1. Como a passagem muda? **B, a cada estrela recolhida (recomendada)**, ou A, por tempo. B revê neste piloto o estado derivado do tempo da [GOV-JOG-20-01](14m-desafio-fiscalizados.md) e tira a pedra que rola das fases 11–15 do Fácil.
2. Que fases do Fácil ficam abertas, sem desafio? **Só a F1 (recomendada)**, com uma pedra na F2; ou F1 e F2, como a GOV-JOG-20-01 preservou.
3. Tema do Bloco 3? **Mesmo visual, com linguagem sóbria (recomendada)**, ou variação visual em F11–F15 (mapa noturno).

**Consultas pelo §6 do perfil mínimo:** Pedagogia e Desenvolvimento Infantil não acionados.

| Gatilho | Resultado |
|---|---|
| Medida fora do limite da faixa | Não na proposta. A instrução atual, de 3 frases, passa a leitura do Bloco 1; a proposta a reduz |
| Dimensão sem limite no perfil | Não com B. Com A, a duração da janela não tem limite e o gatilho passa a valer |
| Faixa não atendida | Não declarada. Vale se o Bloco 3 for retirado |
| Objetivo educativo novo | Não: segue sendo planejar o caminho |

Se B for aprovada, a GOV-JOG-22-01 pede Arquitetura (motor) e UX/Inclusão (interação nova) antes do protótipo.

**Medição:** script local fora do repositório, com a régua e a simulação reais, sobre F1, F6, F8, F11 e F15 do Fácil. Tocador ingênuo: 300 partidas por variante; impaciente: 200. Sem teste com criança. F5 e F10 não foram medidas.

**Limitações do parecer:** os limites de 5%, 30–80%, 0,5 altura e 48 px de vão são hipóteses sem fonte; "passos à frente" ainda não tem medida no motor; a regra do recanto não foi testada; com tempo folgado, uma volta de poucos segundos pode ser pouco para 13–15 anos.

**Registro GOV-JOG-22-01 (só esta etapa)**

| Medida | Valor |
|---|---|
| Chamadas de agentes | 1 (especialista-jogos) |
| Tokens reportados | 53.414 pelo agente; sessão principal: indisponível |
| Tempo do agente | 78 s |
| Tempo total da sessão | cerca de 8 min |
| Tempo de medição | cerca de 3 min (duas execuções) |
| Tempo de leitura/revisão | não medido em separado |
| Retrabalho | medição refeita em parte: a primeira execução passou do limite de tempo na F15 |
