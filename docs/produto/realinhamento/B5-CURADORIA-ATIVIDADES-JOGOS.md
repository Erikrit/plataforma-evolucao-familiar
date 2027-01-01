# B5 — Curadoria de atividades reais e jogos digitais

**Estado:** inventário estático e destinos candidatos. Base develop `aa8a39032ea08965414931d8d8b2d14bf03ebadb`. Pareceres especializados (Jogos e atividades reais), síntese Gestão. Sem partida, validação com famílias/crianças, auditoria QP4 final, mudança de catálogo, execução de 14w ou da EST-V3. [B2](B2-FORMACAO-HUMANA.md) orienta curadoria; RE-03 permite planejar livremente, não reabrir execução. Preservar GOV-JOG-28-02, PV3-01/02 e critérios do 19.

## 1. Catálogo real versionado

`apps/api/prisma/catalogos-oficiais.mjs` compõe catálogo; `catalogo-biblioteca-e4.mjs` contém 64 IDs, 60 ativos e quatro arquivados. Extração estática dos objetos: `ativo !== false`, interseção de idades quando intervalo da ficha cruza faixa. Contagens não representam banco/VPS nem títulos exclusivos por faixa.

| Categoria atual | Ativas únicas | 5–6 | 7–9 | 10–12 | Foco candidato |
|---|---:|---:|---:|---:|---|
| Memória e atenção | 7 | 6 | 5 | 5 | Recuperação e estratégia |
| Raciocínio | 8 | 5 | 5 | 6 | Classificar, planejar, testar |
| Linguagem | 9 | 5 | 6 | 7 | Comunicação, leitura, expressão |
| Criatividade | 8 | 7 | 6 | 6 | Criação e representação |
| Coordenação | 9 | 7 | 6 | 7 | Movimento e coordenação |
| Autonomia | 8 | 7 | 6 | 7 | Vida doméstica, autocuidado |
| Números | 11 | 8 | 8 | 6 | Contar, comparar, medir, orçamento |
| Total | 60 | 45 | 42 | 44 | Não somar faixas como títulos únicos |

Fatia 5–7: 48 fichas intersectam, 26 cobrem toda a faixa; opções por idade 5/6/7: 35/45/39. Dificuldade: 36 simples, 19 médias, 5 desafiadoras; duração 5–30 min, 33 internas, 26 ambos, 1 externa; 59 requerem no mínimo duas pessoas, uma três. Campos de passos, variações, adaptação sentada e segurança existem em todas as ativas, mas ficha completa e contagem não provam qualidade em uso. A contagem cumpre mínimos documentados M03 §15 (≥20/faixa, ≥3/célula, diferença ≤10). Categoria atual ≠ pilar/área/competência. Lacunas a investigar: emocional/social, cidadania digital, pensamento crítico, preparação adulta, práticas independentes e outras idades — não preencher por quota.

**Destinos candidatos:** conservar 60 ativas como baseline; todas as não selecionadas abaixo são manter como prática geral provisória até curadoria por ID/revisão; não vincular automaticamente a competência. Nenhuma nova retirada por leitura estática. Arquivadas D2: `desafio_cat_lista_compras_mental`, `desafio_cat_fotos_lembranca`, `desafio_cat_calendario_semana`, `desafio_cat_alongar_ombro`: manter fora da oferta; revisão específica antes de reativar.

| Grupo (prefixo de ID `desafio_cat_`) | Destino | Justificativa/prova |
|---|---|---|
| guardar_brinquedos, mesa_posta | Adaptar referência para SEQ-01 | 5–10/5–12; ordenar e recontar passos em contextos distintos, meio de expressão alternativo, evitar duplicação. |
| desenho_livre | Adaptar opcional | Variação de três quadros em ordem; não avaliar qualidade artística. |
| historia_juntos, preparar_lanche | Manter complementares/adaptar se necessário | Criação/piquenique não equivalem a reconto; 6–12 não cobre idade 5. |
| onde_mora + guardar_brinquedos | Adaptar sugestões | Classificação vs organização, testar diferença e repetição. |
| sombras_janela + sombra_de_quem | Adaptar sugestões | Criação vs inferência visual. |
| siga_ritmo + som_caseiro | Adaptar sugestões | Repetição/expansão vs criação de resposta. |

Sem IDs/nomes duplicados; proximidade temática não é redundância comprovada. Ficha B2 por ID/revisão, competência principal/complementar, motivo, idade/contexto/apoio, segurança, diversidade, revisão. Preservar Biblioteca livre; não clonar Desafio por trilha nem criar recompensa adicional. Feito registra participação; observação distinta quando útil; estrelas de participação seguem contratos vigentes.

## 2. Jogos digitais

16 ativos no catálogo oficial; 14 retirados da carga/código próprio no 14p, quatro conceitos P04 planejados. Não inferir estado de banco/VPS. A medição histórica em [Perfil mínimo §5](../../modulos/03-desenvolvimento-laurinha/PERFIL-MINIMO.md) indica que a curva atual ainda não se adequa à idade editorial por nível. Todos precisam verificação de adequação antes de oferta ampla. Destino abaixo é concepção, não aceite ou reabertura. Manter = conceito; adaptar = conservar mérito e revisar; reconstruir = reformular experiência ativa reaproveitando provas/motores/arte; adiar = pendência preservada.

| Jogo ativo | Objetivo candidato | Destino | Evidência histórica/lacuna |
|---|---|---|---|
| Memória de figuras | Memória visual, associação | Adaptar | 14c; Fácil F15 acima do teto, sombras/semelhança. |
| Caminhos e labirintos | Rota e bifurcações | Manter | 14d, dica/controle; comparar Entrega. |
| Entrega no jardim | Planejar ordem/rota de entrega | Adaptar | 14d; demonstrar diferencial do Labirinto e controles. |
| Histórias em cenas | Ordem causal/temporal | Manter | 14m; SEQ-01 opcional quando adequado. |
| Forme a palavra | Ordenar letras | Adaptar | 14e, leitura/distratores por nível. |
| Letra inicial | Discriminar som/letra | Manter | 14g; adequação fonológica. |
| Do menor ao maior | Ordenação numérica | Adaptar | 14e; Fácil inicial trivial e F15 alto demais. |
| Sudoku de figuras | Dedução por restrições | Adaptar | 14f; solução única, salto F6 e tempo. |
| Ligue os pontos | Sequência/busca espacial | Adaptar | 14n/m; decisão além de quantidade e alvos. |
| Feira do Quintal | Composição de pedidos | Manter | 14m; objetivo funcional distinto de ordenar números, provar dificuldade. |
| Canais do Jardim | Planejar água e comportas | Adaptar | 13 aceite histórico com ressalva, armadilha F8; verificar tema e calibração. |
| Quebra-cabeça da Clareira | Parte–todo, contornos | Adiar reaceite | 14/14o técnico, reprovação/reaceite pendente. |
| Jardim dos Cristais | Antecipar trocas/cascatas | Adaptar | 14h/14s, seis variantes com vitória em uma troca. |
| Orquestra do Bosque | Memória sequencial multimodal | Adaptar | 14i, ORQ03/amostras e áudio/acessibilidade. |
| Cobrinha — Nó de Saída | Dependências, saídas e escolhas | Reconstruir integração/experiência ativa (candidato) | 14l produção, 14x reprovado; **reutilizar 14y aprovado pelo humano no laboratório e aceito com ajustes L2**, sem gerar novas variantes agora; idade, densidade, toque. |
| Trilha das Estrelas | Percurso/ordem/obstáculos | Reconstruir candidato | 14a/k, 25 atalhos; 14v laboratório, validar barreiras, rota e janela de passagem. |

Resumo: 4 manter, 9 adaptar, 2 reconstruir com reaproveitamento, 1 adiar reaceite. As referências positivas do Presidente (Sudoku, Canais, Do menor ao maior, Memória) preservam mérito, adaptar não equivale a reprovar. Testar redundância Labirinto–Entrega prioritariamente; jogos de linguagem têm operações diferentes (fonema, palavra, ordem causal). Não retirar jogo ativo sem prova de pouco valor/redundância e autoridade adequada.

**Fora do catálogo:** 14p GOV-JOG-19-14: Ache o objeto escondido, Ache o intruso, Adivinha pela pista, Animais por habitat, Barquinho no rio, Caminho de cores, Conte e toque, Encontre as diferenças, Palavra e figura, Pares de sombras, Qual tem mais?, Robô com setas, Separar o lixo, Complete a sequência. Permanecer retirados; podem existir registros inativos no banco, sem DELETE. Mãe e filhote/Metades retirados antes; Oficina das Pontes reprovada, não reativar por hipótese. P04 15–18: Órbita das Bolhas (mira/ordem, distinguir Cristais), Farol da Clareira (reflexão, distinguir Canais), Tangram — Pipa do Céu (rotação/composição, distinguir Quebra-cabeça), Semente ao Vento (efeitos físicos e sequência). Quatro conceitos planejados, protótipos preservados, adiar execução, tickets não liberados.

## 3. Protocolo de qualidade e sequência

Usar [esteira de jogos](../../esteira/ESTEIRA-JOGOS.md) e perfil mínimo, B1/B2, PV3-05. Provar conceito em poucas fases representativas: decisão de jogador, solução, fase negativa contra vitória trivial, controles e acessibilidade; Auditor independente joga, QA verifica. Teste focal por mudança; expansão só após conceito estável; integral e integrada no fechamento. Não impor 15/120 em concepção futura; baseline vigente não muda sem especificação. Dificuldade pela complexidade da decisão real, não decoração/quantidade/tempo isolados. Identidade visual, instruções e controles comuns, alternativa offline, design original. Atividades reais: instrução, materiais, apoio, segurança, ação observável, variedade e pertinência; evidência de família/profissional quando aplicável.

B6/B7: comparar fatias por benefício, risco, dependência e esforço, não gerar volume de conteúdo/tickets pelo inventário. 14/14w BLOCKED, 19 dono provisório, PILOTO-01 adiado; não executar curadoria formal, não descartar critérios, não alterar estado. Nenhuma aprovação individual solicitada nesta etapa. Qualquer mudança de metodologia/faixa/nível/recompensa/escopo material ou nova execução será submetida conforme governança quando houver proposta concreta.
