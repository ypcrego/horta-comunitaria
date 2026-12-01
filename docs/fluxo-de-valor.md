# Mapeamento de Fluxo de Valor — Sprint 2 · Horta Comunitária

> **Período:** Sprint 2 — 2026-11-01 a 2026-11-30 (America/Fortaleza, UTC-3)
> **Repositório:** [ypcrego/horta-comunitaria](https://github.com/ypcrego/horta-comunitaria)
> **Snapshot:** `main` em `43614cc`
> **Coleta:** 2026-11-30
> **Unidade:** horas corridas (24 h/dia); CI em segundos
> **Premissa de processamento:** 150 linhas alteradas por hora

## Resumo

| Item         | Lead time | Processamento estimado | Maior espera      | Eficiência de fluxo |
| ------------ | --------: | ---------------------: | ----------------- | ------------------: |
| #24 / PR #43 |  117,49 h |                21,87 h | Revisão: 92,51 h  |           **18,6%** |
| #26 / PR #44 |  117,54 h |                11,46 h | Revisão: 92,36 h  |            **9,7%** |
| #23 / PR #52 |  118,42 h |                12,47 h | Backlog: 105,69 h |           **10,5%** |

**Eficiência média:** `(18,6 + 9,7 + 10,5) ÷ 3 ≈ 12,9%`.

Ou seja: em média, **~87% do tempo foi espera**, não trabalho. O maior gargalo depois que o item começa é a **fila de revisão**: 92,4 h em média nos itens #24 e #26. Depois da melhoria, a mediana de espera por revisão caiu para **22,92 h**; o #57, aberto após o acordo, foi revisado em **18 min**. O resultado completo está na seção 8.

## 1. Como ler

| Termo                  | Definição neste documento                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| Tempo de processamento | Estimativa de trabalho efetivo no item: `(linhas adicionadas + removidas) ÷ 150`, mais a duração do CI. |
| Tempo de espera        | Tempo em que o item ficou parado: no backlog, aguardando revisão ou aguardando merge.                   |
| Lead time              | Da criação da issue até o merge na `main`.                                                              |
| Eficiência de fluxo    | `tempo de processamento ÷ lead time × 100`.                                                             |
| Gargalo                | A etapa que concentra a maior espera e limita o fluxo.                                                  |

Todos os tempos são em **horas corridas**, incluindo noites e fins de semana. O projeto não registra jornada de trabalho, então horas úteis não seriam reproduzíveis.

## 2. Itens analisados

| Item                             | Issue                                                         | PR                                                          | Por que foi escolhido                         |
| -------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------- |
| Canteiros e histórico de plantio | [#24](https://github.com/ypcrego/horta-comunitaria/issues/24) | [#43](https://github.com/ypcrego/horta-comunitaria/pull/43) | Feature grande; espera longa por revisão      |
| Fórum integrado                  | [#26](https://github.com/ypcrego/horta-comunitaria/issues/26) | [#44](https://github.com/ypcrego/horta-comunitaria/pull/44) | Feature grande; espera longa por revisão      |
| Controle de acesso               | [#23](https://github.com/ypcrego/horta-comunitaria/issues/23) | [#52](https://github.com/ypcrego/horta-comunitaria/pull/52) | Mesmo lead time, mas a espera está no backlog |

Os três foram concluídos na Sprint 2 e tiveram a issue fechada no merge. A issue é o início do fluxo; o merge na `main` é o fim, porque o projeto não tem produção separada.

## 3. Diagrama do fluxo

```mermaid
flowchart LR
  A["Backlog<br/>3,1–105,7 h"] --> B["Em progresso<br/>11,5–21,9 h"]
  B --> C["Em revisão<br/>0,02–92,5 h"]
  C --> D["CI<br/>23–27 s"]
  D --> E["Merge na main<br/>(implantação)<br/>0–0,24 h"]
```

O fluxo real tem duas filas principais: **revisão de PR** e **merge**. O CI é rápido; o tempo relevante está nas esperas.

## 4. Linha do tempo

Horários em UTC. A Sprint 2 é definida em BRT (UTC-3); a conversão não altera a ordem dos eventos.

| Item         | Issue criada        | PR aberto           | Aprovação           | Merge               |
| ------------ | ------------------- | ------------------- | ------------------- | ------------------- |
| #24 / PR #43 | 2026-11-25 02:12:59 | 2026-11-26 03:09:58 | 2026-11-29 23:40:38 | 2026-11-29 23:42:40 |
| #26 / PR #44 | 2026-11-25 02:14:14 | 2026-11-26 03:24:32 | 2026-11-29 23:46:16 | 2026-11-29 23:46:24 |
| #23 / PR #52 | 2026-11-25 02:12:32 | 2026-11-30 00:21:46 | 2026-11-30 00:22:51 | 2026-11-30 00:37:28 |

## 5. Composição do tempo

| Item         | Processamento (dev + CI) | Espera antes do PR | Espera de revisão | Espera de merge | Lead time | Eficiência |
| ------------ | -----------------------: | -----------------: | ----------------: | --------------: | --------: | ---------: |
| #24 / PR #43 |                  21,87 h |             3,09 h |       **92,51 h** |          0,03 h |  117,49 h |  **18,6%** |
| #26 / PR #44 |                  11,46 h |            13,72 h |       **92,36 h** |          0,00 h |  117,54 h |   **9,7%** |
| #23 / PR #52 |                  12,47 h |       **105,69 h** |            0,02 h |          0,24 h |  118,42 h |  **10,5%** |

Pequenas diferenças de 0,01 h vêm do arredondamento. O CI foi incluído no processamento: 23 s, 24 s e 27 s.

### 5.1 Estimativa de processamento

O GitHub não registra horas trabalhadas. Para estimar, usei o tamanho do diff:

```text
processamento_dev = (linhas adicionadas + linhas removidas) ÷ 150
```

| Item         | Linhas adicionadas | Linhas removidas | Total | Processamento estimado |   CI | Processamento total |
| ------------ | -----------------: | ---------------: | ----: | ---------------------: | ---: | ------------------: |
| #24 / PR #43 |              3.268 |               11 | 3.279 |                21,86 h | 23 s |             21,87 h |
| #26 / PR #44 |              1.716 |                2 | 1.718 |                11,45 h | 24 s |             11,46 h |
| #23 / PR #52 |              1.773 |               96 | 1.869 |                12,46 h | 27 s |             12,47 h |

A taxa de **150 linhas alteradas por hora** inclui código e testes. É uma premissa declarada, não uma medição.

**Por que 150?** A janela entre a issue e o PR do #24 é de 24,95 h. A 100 linhas/h, o processamento estimado seria 32,79 h, maior que a janela disponível. A 150 linhas/h, o #24 fica com 21,86 h e sobram 3,09 h de espera antes do PR. A taxa de 150 é uma premissa redonda acima do mínimo de ~131 linhas/h exigido pelo #24.

**Sensibilidade:** a 200 linhas/h, a eficiência cai para aproximadamente 14,0%, 7,3% e 7,9%. Mesmo nesse cenário, a espera continua dominando o lead time.

A espera antes do PR é derivada:

```text
espera_antes_do_pr = (PR aberto − issue criada) − processamento_dev
```

Ela inclui backlog e trabalho ainda não commitado; por isso é uma estimativa, não uma medição exata.

## 6. Eficiência de fluxo

```text
#24: 21,87 ÷ 117,49 × 100 ≈ 18,6%
#26: 11,46 ÷ 117,54 × 100 ≈ 9,7%
#23: 12,47 ÷ 118,42 × 100 ≈ 10,5%
```

Média: **12,9%**.

Isso significa que, para cada 100 horas de lead time, apenas **9,7 a 18,6 horas** foram trabalho estimado. O restante foi fila.

## 7. Gargalo principal

### Fila de revisão

- #24: **92,51 h** de espera por revisão, **78,7%** do lead time.
- #26: **92,36 h** de espera por revisão, **78,6%** do lead time.
- Média dos dois: **92,44 h**.

Os dois PRs foram abertos em 26/11 e aprovados em 29/11, minutos antes do merge. O trabalho já estava pronto; o item ficou parado esperando alguém revisar.

### Backlog

- #23: **105,69 h** antes do PR, **89,3%** do lead time.
- A revisão foi quase imediata (0,02 h), mas o item começou tarde.

O gargalo principal **depois que o trabalho começa** é a fila de revisão. O backlog do #23 é uma espera anterior, de planejamento; entra como achado secundário.

## 8. Melhoria aplicada e resultado (#30)

| Campo         | Definição                                                                        |
| ------------- | -------------------------------------------------------------------------------- |
| Ação          | SLA de revisão: cada PR aberto recebe a primeira revisão em até **8 h corridas** |
| Responsável   | Georg e Yves                                                                     |
| Prazo         | a partir do próximo PR; medição na #30                                           |
| Métrica-alvo  | espera mediana `PR aberto → primeira revisão` **< 8 h** nos PRs medidos na #30   |
| Linha de base | 92,51 h (#24) e 92,36 h (#26); média 92,44 h                                     |
| Como medir    | `gh pr view <n> --json createdAt,reviews`                                        |
| Depois        | mediana **22,92 h**; 1 de 3 PRs abaixo de 8 h; detalhes em 8.1                   |

### 8.1 — Resultado medido

| PR  | Criado (UTC)        | Primeira revisão (UTC) |     Espera | Meta < 8 h? |
| --- | ------------------- | ---------------------- | ---------: | ----------- |
| #54 | 2026-11-30 01:11:11 | 2026-12-01 00:17:11    |    23,10 h | Não         |
| #55 | 2026-11-30 01:22:31 | 2026-12-01 00:17:25    |    22,92 h | Não         |
| #57 | 2026-12-01 00:09:00 | 2026-12-01 00:26:58    | **0,30 h** | **Sim**     |

- **Antes:** média de 92,44 h (#24 e #26).
- **Depois:** mediana de 22,92 h e média de 15,44 h.
- **Redução:** 75,2% na mediana e 83,3% na média.
- **Meta de 8 h:** atingida em 1 de 3 PRs (33,3%).
- **#57:** aberto depois do acordo e revisado em **18 min**.
- **#54 e #55:** já estavam abertos quando o SLA foi combinado; ainda assim, ficaram em ~23 h, uma redução grande contra as 92 h anteriores.

A melhoria ataca a fila que concentrava 78,6–78,7% do lead time dos dois itens de revisão. O resultado é positivo, mas a amostra é pequena e de PRs de documentação; não é possível isolar o efeito do SLA do efeito do tamanho ou do tipo de PR.

## 9. Limitações

- **Processamento estimado:** 150 linhas/h é uma premissa; a faixa de sensibilidade é 150–200 linhas/h. O tempo de trabalho real não foi cronometrado.
- **Início do backlog:** usei a criação da issue, não o campo Início do GitHub Projects. Os campos Início/Fim do quadro não foram usados na coleta; o board foi consultado como contexto, e a fonte de datas é a issue e o PR.
- **Espera antes do PR:** é derivada do processamento estimado; inclui backlog e trabalho não commitado.
- **Horas corridas:** noites e fins de semana entram no cálculo. O projeto não registra jornada.
- **Sem produção:** o fluxo termina no merge na `main`; não há deploy separado, usuários ou incidentes.
- **Amostras pequenas:** três itens no “antes” e três PRs no “depois”; o resultado mostra um padrão, não uma tendência estatística.
- **Amostra “depois”:** os PRs #54, #55 e #57 são de documentação, menores que as features do “antes”; não é possível isolar o efeito do SLA do efeito do tamanho ou do tipo de PR.
- **#54 e #55 antes do acordo:** já estavam abertos quando o SLA foi combinado; o #57 é a amostra mais limpa do “depois”.
- **Aprovação e CI:** a aprovação é o primeiro review registrado; o CI foi medido separadamente e incluído no processamento.
- **Diff:** as linhas incluem testes e boilerplate; a taxa de 150 linhas/h já considera esse conjunto.

## 10. Reprodutibilidade

### 10.1 — Datas da issue e do PR

```bash
REPO="ypcrego/horta-comunitaria"

gh issue view 24 --repo "$REPO" --json number,createdAt,closedAt
gh pr view 43 --repo "$REPO" --json number,createdAt,mergedAt,reviews,additions,deletions,headRefOid
```

Repita para os pares `26/44` e `23/52`.

### 10.2 — Duração do CI

```bash
SHA=$(gh pr view 43 --repo "$REPO" --json headRefOid --jq .headRefOid)
gh api "repos/$REPO/commits/$SHA/check-runs" \
  --jq '.check_runs[] | select(.name == "Build & Test") |
        {started_at, completed_at, conclusion}'
```

### 10.3 — Cálculo

```text
processamento_dev = (additions + deletions) ÷ 150
processamento_total = processamento_dev + duração_do_CI_em_horas
espera_antes_do_pr = (PR.createdAt − issue.createdAt) − processamento_dev
espera_de_revisao = primeiro_review.submittedAt − PR.createdAt
espera_de_merge = PR.mergedAt − primeiro_review.submittedAt
lead_time = PR.mergedAt − issue.createdAt
eficiência = processamento_total ÷ lead_time × 100
```

### 10.4 — Valores esperados

| Item         | Processamento | Espera antes do PR | Espera de revisão | Espera de merge | Lead time | Eficiência |
| ------------ | ------------: | -----------------: | ----------------: | --------------: | --------: | ---------: |
| #24 / PR #43 |       21,87 h |             3,09 h |           92,51 h |          0,03 h |  117,49 h |      18,6% |
| #26 / PR #44 |       11,46 h |            13,72 h |           92,36 h |          0,00 h |  117,54 h |       9,7% |
| #23 / PR #52 |       12,47 h |           105,69 h |            0,02 h |          0,24 h |  118,42 h |      10,5% |

### 10.5 — Depois da melhoria

```bash
for n in 54 55 57; do
  gh pr view "$n" --repo "$REPO" --json number,createdAt,reviews \
    --jq '[.number, .createdAt, .reviews[0].submittedAt,
          (((.reviews[0].submittedAt | fromdateiso8601) - (.createdAt | fromdateiso8601)) / 3600)] | @tsv'
done
```

| PR  | Espera por revisão | Meta < 8 h? |
| --- | -----------------: | ----------- |
| #54 |            23,10 h | Não         |
| #55 |            22,92 h | Não         |
| #57 |             0,30 h | Sim         |

Os timestamps do GitHub estão em UTC. O documento mantém UTC nas tabelas e usa BRT apenas para contextualizar a Sprint 2.
