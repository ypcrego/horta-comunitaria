# Retrospectiva — Sprint 2

**Data:** 30/11/2026 · **Participantes:** Georg Herison, Yves Rêgo  
**Período:** 01/11/2026 a 30/11/2026  
**Documentos relacionados:** [Retrospectiva 01](retrospectiva-01.md) · [Métricas DORA — PR #54](https://github.com/ypcrego/horta-comunitaria/pull/54) · [Fluxo de valor — PR #55](https://github.com/ypcrego/horta-comunitaria/pull/55) · [Uso de IA](uso-de-ia.md)

## 1. Fatos

**Entregue**

- MVP funcional com autenticação, painel, produção, canteiros, estoque, eventos, fórum com fotos e controle de acesso por permissões.
- Pipeline de CI com lint, formatação, typecheck, testes e build; branch `main` protegida e prova de bloqueio no PR #40.
- Containerização com `Dockerfile`, `compose.yaml` e Nginx.
- Relatório de métricas DORA (PR #54) e mapeamento de fluxo de valor (PR #55).
- **133 testes** passando e build de produção funcionando.

**Dados da Sprint 2**

- **16 PRs mergeados** (`#34`–`#53`), sendo **15 implantações com CI** e 1 merge pré-CI (`#34`).
- Lead time de PR (abertura → merge): mediana de **3,83 min**; por primeiro commit → merge: mediana de **7,28 min**.
- Taxa de falha de mudança: **0/15 = 0%** pela definição conservadora.
- Eficiência de fluxo no VSM: **12,9%** em média.
- As entregas se concentraram em **24, 25 e 29/11**: 10 das 15 implantações ocorreram em 29/11 (BRT).

## 2. Auditoria das ações da Retrospectiva 01

| Ação da Sprint 1                                                                           | Evidência verificada                                                                                                                        | Situação      |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Commitar ao fim de cada sessão de trabalho                                                 | `git log`: commits em 24, 25, 26 e 29/11; nenhum commit em 27–28/11; sessões noturnas e em lote                                             | **Concluída**   |
| Atualizar o quadro no mesmo dia em que o cartão muda de estado e conferir WIP ≤ 2 na Daily | Eventos de status no Projects em 25, 26, 29 e 30/11; board de 30/11 com 1 item em progresso (limite 2) e 1 em revisão                       | **Concluída**   |
| Configurar pipeline de CI com GitHub Actions (build e testes, com gate em PR)              | `.github/workflows/ci.yml` com lint, format, typecheck, testes e build; 16 runs verdes na `main`; branch protection ativa; PR #40 bloqueado | **Concluída** |

**Critério:** **Concluída** = há evidência de cumprimento contínuo; **Parcial** = foi feita em alguns momentos, mas não de forma consistente ou comprovável em todos os dias; **Não feita** = sem evidência.

### O que funcionou

- O CI foi concluído e virou gate real: nenhum merge com check vermelho entrou na `main`.
- O WIP ficou dentro do limite no fim da sprint: 1 item em progresso para um limite de 2.
- O quadro recebeu movimentações em vários dias, não apenas no último.

### O que não funcionou

- Os commits não foram estritamente diários.
- O trabalho periódico durante a sprint criou uma fila de revisão de ~92 h nos PRs #43 e #44.

## 3. Sprint 1 × Sprint 2

A Sprint 1 não teve métricas de fluxo representativas; a retrospectiva 01 registrou que os cartões foram criados e movidos no fim da sprint. A comparação abaixo usa os dados disponíveis e marca o que não foi medido.

| Indicador                               |            Sprint 1 |         Sprint 2 |
| --------------------------------------- | ------------------: | ---------------: |
| PRs mergeados                           |    2 (`#18`, `#19`) | 16 (`#34`–`#53`) |
| Implantações com CI                     |                   0 |               15 |
| Lead time de PR (mediana)               |             ~10,4 h |         3,83 min |
| Lead time por primeiro commit (mediana) |          não medido |         7,28 min |
| Taxa de falha de mudança                |          não medida |        0/15 = 0% |
| Eficiência de fluxo (VSM)               |          não medida |            12,9% |
| WIP em progresso                        |          não medido |           1 de 2 |
| Gate de CI na `main`                    |         não existia |            ativo |
| Dados de fluxo                          | não representativos |       DORA + VSM |

**Leitura:** a Sprint 2 ganhou automação, rastreabilidade e dados. O lead time mediano caiu de horas para minutos, mas a distribuição mostra uma cauda longa: os três PRs que esperaram revisão por ~92 h puxaram a média para ~18,7 h. A Sprint 1 não tinha como medir isso; a Sprint 2 tornou o gargalo visível.

## 4. Causas (5 porquês)

**Problema principal: o lead time ainda é dominado por espera, especialmente na revisão.**

1. Por quê? Os PRs #43 e #44 esperaram **92,51 h** e **92,36 h** por revisão, cerca de 78,6–78,7% do lead time.
2. Por quê? Os PRs foram abertos em lote em 26/11 e aprovados apenas em 29/11, minutos antes do merge.
3. Por quê? O trabalho ficou concentrado no fim da sprint e o quadro não foi atualizado todos os dias, apesar do acordo.
4. Por quê? As tarefas eram grandes, a IA acelerou a geração e a verificação/revisão ficou para o fim.
5. Por quê? O acordo já previa revisão cruzada e checagem diária do WIP, mas não definia prazo de revisão nem um mecanismo de cobrança; na prática, a prioridade foi terminar o código.

## 5. Ações para o próximo projeto (máximo 3)

| Ação                                                                                                                | Responsável  | Prazo                | Como verificar                                                      |
| ------------------------------------------------------------------------------------------------------------------- | ------------ | -------------------- | ------------------------------------------------------------------- |
| **SLA de revisão:** primeira revisão em até 8 h e PRs fatiados em incrementos menores                               | Georg e Yves | desde o primeiro PR  | `PR aberto → primeira revisão`; mediana e p90; meta < 8 h           |
| **Rotina diária do quadro:** atualizar o cartão no mesmo dia, conferir WIP ≤ 2 e registrar o tempo de processamento | Georg e Yves | diariamente          | eventos de status do Projects e WIP no fim do dia                   |
| **Protocolo de IA:** evidência antes de concluir, revisão humana de números e PRs pequenos                          | Georg e Yves | desde o primeiro uso | checklist de PR; números conferidos com `gh`/`git`; tamanho do diff |

**Tamanho da equipe (hipótese):** em uma dupla, a revisão fica concentrada em uma pessoa e o acordo depende só da cobrança mútua, sem um terceiro ou registro formal para sustentar a cadência. Um grupo maior poderia reduzir esse risco ao distribuir a revisão e dar mais visibilidade ao acordo — mas o ganho viria dos mecanismos (papéis, prazos e acompanhamento), não do tamanho em si.

## 6. Limitações

- A Sprint 1 não tinha lead time, cycle time, throughput ou WIP representativos; a comparação usa os dois PRs e o registro da retrospectiva 01.
- O histórico do quadro é parcial: os eventos mostram movimentos, mas não provam checagem diária.
- A amostra da Sprint 2 é pequena (15 implantações em 3 dias ativos).
- O tempo de processamento do VSM é estimado por tamanho de diff (150 linhas/h), não cronometrado.
- O uso de IA é autorrelatado; não houve instrumentação automática de tempo de geração versus tempo de revisão.
- As métricas DORA e o VSM estavam nos PRs #54/#55; os números usados são os desses documentos. O total de 16 PRs (`#34`–`#53`) não inclui esses dois PRs de documentação.

## 7. Conclusão

A Sprint 2 resolveu o problema da Sprint 1: agora existe CI, gate, dados e um mapa do fluxo. O problema que sobrou foi de **cadência**, com trabalho chegando em lote e esperando revisão. A melhoria com maior alavancagem é reduzir o tamanho dos PRs e revisar em até 8 h; a segunda é manter o quadro e o tempo de processamento atualizados diariamente. A IA ajudou a produzir, mas mostrou que a verificação humana e a revisão continuam sendo o caminho crítico.
