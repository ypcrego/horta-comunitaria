# Métricas DORA — Sprint 2 · Horta Comunitária

> **Período analisado:** 2026-09-15 → 2026-11-29 (horário de referência: BRT / `UTC-3`)
> **Branch de referência:** `main` do repositório `ypcrego/horta-comunitaria`
> **Coleta executada em:** 2026-11-29T21:43-03:00 (`2026-11-30T00:43Z`)

---

## 1. Definição de Implantação

> **1 implantação = 1 merge na branch `main` com CI verde.**

Critérios aplicados sobre o histórico do repositório:

- **Total de PRs mergeados na `main`:** 18 PRs (`#18`, `#19`, `#34`, `#35`, `#36`, `#38`, `#41`–`#44`, `#46`–`#53`).
- **Implantações estritas (com CI verde na `main`):** **16 implantações** (`#34`–`#36`, `#38`, `#41`–`#44`, `#46`–`#53`), ocorridas a partir da introdução do workflow de CI no GitHub Actions em 2026-11-24 (`#34`/`#35`). Os 16 runs do workflow na branch `main` terminaram com `conclusion = success`.
- Os PRs `#18` e `#19` (Sprint 1, em 2026-10-16) foram mergeados antes da existência do CI automatizado; commits diretos iniciais na `main` (documentação/setup sem PR) também ficam fora da contagem de implantações.

---

## 2. Comandos de Coleta (Reprodutíveis)

Qualquer pessoa com acesso ao repositório pode reproduzir exatamente os números deste relatório executando os comandos abaixo via `git` e `gh` (ou via API REST pública do GitHub com `curl`).

### 2.1 — Histórico de commits na `main`

```bash
git fetch origin main
git log --pretty=format:"%H|%ad|%s" --date=iso-strict origin/main
```

### 2.2 — PRs mergeados na `main` (Frequência e Lead Time)

Com `gh` CLI:

```bash
gh pr list \
  --repo ypcrego/horta-comunitaria \
  --base main \
  --state merged \
  --limit 50 \
  --json number,title,createdAt,mergedAt,headRefName \
  --jq 'sort_by(.number)[] | [.number, .createdAt, .mergedAt, .headRefName, .title] | @tsv'
```

Alternativa equivalente sem `gh` (via API pública do GitHub):

```bash
curl -s "https://api.github.com/repos/ypcrego/horta-comunitaria/pulls?state=closed&base=main&per_page=50" \
  | python3 -c "import sys, json; data = json.load(sys.stdin); print('\n'.join(f'#{p[\"number\"]}|{p[\"created_at\"]}|{p[\"merged_at\"]}|{p[\"head\"][\"ref\"]}|{p[\"title\"]}' for p in sorted(data, key=lambda x: x['number']) if p.get('merged_at')))"
```

### 2.3 — Status do CI na branch `main`

Com `gh` CLI:

```bash
gh run list \
  --repo ypcrego/horta-comunitaria \
  --branch main \
  --limit 50 \
  --json databaseId,conclusion,event,createdAt,headSha
```

Saída observada na coleta (16 runs na `main`):

```text
Counter({'success': 16})
Total runs fetched: 16
```

### 2.4 — Identificar PRs de correção (Taxa de Falha de Mudança)

```bash
git log --pretty=format:"%ad|%s" --date=iso-strict origin/main \
  | grep -iE "fix/|revert|hotfix"
```

Saída observada:

```text
2026-11-24T23:39:03-03:00|Merge pull request #34 from ypcrego/fix/fix/33-stabilize-event-test-dates
2026-11-24T23:35:43-03:00|feat:  fix test timer mock date
```

---

## 3. Métricas DORA

### Métrica 1 — Frequência de Implantação (Deployment Frequency)

**Definição:** Número de implantações (`merge` na `main` com CI verde) agrupadas por semana ISO (`UTC-3`).

#### Distribuição por semana

| Semana ISO (BRT) | Período       | Implantações (CI verde) | Merges sem CI (pré-CI) | PRs mergeados                                                                                                  |
| ---------------- | ------------- | :---------------------: | :--------------------: | -------------------------------------------------------------------------------------------------------------- |
| `2026-W38`–`W41` | 15/09 – 11/10 |            0            |           0            | Setup e protótipo inicial sem PR                                                                               |
| `2026-W42`       | 12/10 – 18/10 |            0            |           2            | `#18`, `#19`                                                                                                   |
| `2026-W43`–`W47` | 19/10 – 22/11 |            0            |           0            | Período entre sprints                                                                                          |
| `2026-W48`       | 23/11 – 29/11 |         **16**          |           0            | `#34`, `#35`, `#36`, `#38`, `#41`, `#42`, `#43`, `#44`, `#46`, `#47`, `#48`, `#49`, `#50`, `#51`, `#52`, `#53` |
| **Total**        | **75 dias**   |         **16**          |         **2**          | **18 PRs no histórico**                                                                                        |

#### Cálculo

- **Janela total do projeto (10,7 semanas):** `16 implantações ÷ 10,7 semanas ≈ 1,5 implantações/semana` (ou `18 ÷ 10,7 ≈ 1,7 PRs/semana` considerando pré-CI).
- **Janela ativa da Sprint 2 (`2026-W48`):** `16 implantações` em 1 semana (`~2,3 implantações/dia`).

> **Classificação DORA:** **"Medium" a "High"** na média global do projeto (entre 1 por semana e 1 por mês, puxado pelas 5 semanas sem atividade entre sprints) e **"Elite"** durante a semana ativa da Sprint 2 (múltiplas implantações por dia em `24–25/11` e `29/11`).

---

### Métrica 2 — Lead Time for Changes

**Definição:** Tempo decorrido entre a abertura do Pull Request (`createdAt`) e o merge na `main` (`mergedAt`).

#### Distribuição por PR

| PR  | Branch                                  | Criado (UTC)         | Mergeado (UTC)       | Lead Time                 |
| --- | --------------------------------------- | -------------------- | -------------------- | ------------------------- |
| #18 | `feat/auth-dashboard`                   | 2026-10-16T03:30:18Z | 2026-10-17T00:15:18Z | 20h 45m (`1245,0 min`)    |
| #19 | `feat/production-events`                | 2026-10-17T00:18:52Z | 2026-10-17T00:21:38Z | 2,8 min                   |
| #34 | `fix/fix/33-stabilize-event-test-dates` | 2026-11-25T02:38:00Z | 2026-11-25T02:39:03Z | 1,1 min                   |
| #35 | `ci/20-github-actions-workflow`         | 2026-11-25T02:39:34Z | 2026-11-25T02:40:18Z | 0,7 min                   |
| #36 | `ci/lint-and-branch-protection`         | 2026-11-25T02:51:51Z | 2026-11-25T02:53:33Z | 1,7 min                   |
| #38 | `docs/blocked-pr-evidence`              | 2026-11-25T02:55:11Z | 2026-11-25T02:55:39Z | 0,5 min                   |
| #41 | `ci/21-lint-and-evidence`               | 2026-11-25T03:28:41Z | 2026-11-25T03:39:50Z | 11,2 min                  |
| #42 | `feat/inventory-tools`                  | 2026-11-25T19:16:28Z | 2026-11-25T19:19:23Z | 2,9 min                   |
| #43 | `feat/garden-mapping`                   | 2026-11-26T03:09:58Z | 2026-11-29T23:42:40Z | 3d 20h 33m (`5552,7 min`) |
| #44 | `feat/forum`                            | 2026-11-26T03:24:32Z | 2026-11-29T23:46:24Z | 3d 20h 22m (`5541,9 min`) |
| #46 | `refactor/typecheck-and-ids`            | 2026-11-26T03:43:52Z | 2026-11-29T23:40:05Z | 3d 19h 56m (`5516,2 min`) |
| #47 | `refactor/storage-layer`                | 2026-11-29T23:51:17Z | 2026-11-30T00:00:25Z | 9,1 min                   |
| #48 | `feat/22-docker-compose`                | 2026-11-29T23:59:55Z | 2026-11-30T00:01:32Z | 1,6 min                   |
| #49 | `refactor/ui-primitives`                | 2026-11-30T00:00:13Z | 2026-11-30T00:03:07Z | 2,9 min                   |
| #50 | `chore/formatting-gate`                 | 2026-11-30T00:05:14Z | 2026-11-30T00:07:59Z | 2,8 min                   |
| #51 | `feat/forum-photos`                     | 2026-11-30T00:18:19Z | 2026-11-30T00:22:09Z | 3,8 min                   |
| #52 | `feat/23-role-access-control`           | 2026-11-30T00:21:46Z | 2026-11-30T00:37:28Z | 15,7 min                  |
| #53 | `docs/license-readme`                   | 2026-11-30T00:22:38Z | 2026-11-30T00:29:57Z | 7,3 min                   |

#### Estatísticas resumidas

- **Mediana (16 implantações com CI):** `3,4 min` (mediana global dos 18 PRs: também `3,4 min`)
- **Média (16 implantações com CI):** `17,4 horas` (`1042,0 min`) — média global dos 18 PRs: `16,6 horas` (`995,5 min`)
- **Mínimo:** `0,5 min` (PR `#38`)
- **Máximo:** `3d 20h 33m` (PR `#43`)

#### Distribuição por faixa de Lead Time

```text
< 10 min    ████████████  12 PRs (66,7%)
10–60 min   ██             2 PRs (11,1%)
1h–24h      █              1 PR  ( 5,6%)
> 1 dia     ███            3 PRs (16,7%)
```

> **Classificação DORA:** **"Elite"** pela mediana (`3,4 min` < 1 hora), mas com distribuição bimodal: 14 dos 18 PRs foram mergeados em menos de 20 minutos, enquanto 3 PRs (`#43`, `#44`, `#46`) ficaram aguardando quase 4 dias entre abertura e merge.

---

### Métrica 3 — Taxa de Falha de Mudança (Change Failure Rate)

**Definição:** Proporção de implantações que exigiram correção imediata via PR de `fix/`, `hotfix/` ou `revert` após o merge na `main`.

#### Análise

- **Implantações com CI verde na `main`:** `16`
- **PRs de correção identificados na `main`:** `1` (`#34` — `fix/fix/33-stabilize-event-test-dates`, que estabilizou mocks de data nos testes de eventos antes da ativação completa do pipeline).
- **Reverts na `main`:** `0`

#### Cálculo

$$\text{CFR} = \frac{1}{16} = 6{,}25\% \quad (\text{ou } \frac{1}{18} \approx 5{,}6\% \text{ considerando todos os 18 PRs})$$

> **Classificação DORA:** **"Elite"** (< 15%). A única correção registrada foi de estabilidade de teste automatizado, sem regressão funcional em produção.

---

## 4. Resumo Executivo

| Métrica DORA              | Valor medido                                  | Classificação DORA                      |
| ------------------------- | --------------------------------------------- | --------------------------------------- |
| Frequência de Implantação | 1,5/semana (global) · 16 na semana `2026-W48` | Medium–High (global) / Elite (Sprint 2) |
| Lead Time for Changes     | Mediana: `3,4 min` · Média: `17,4 h`          | Elite (mediana)                         |
| Taxa de Falha de Mudança  | `6,25%` (1 de 16 implantações com CI)         | Elite                                   |
| MTTR                      | N/D (sem incidentes de produção registrados)  | —                                       |

---

## 5. Interpretação Crítica e Limitações

1. **Concentração temporal em rajadas (batching):** Das 16 implantações com CI, 11 ocorreram em uma única janela noturna (`2026-11-29` BRT). Embora a mediana de Lead Time (`3,4 min`) e a frequência na `W48` pareçam de nível _Elite_, isso reflete sessões concentradas de integração de sprint, e não um fluxo contínuo uniforme ao longo das 10 semanas.
2. **Diferença extrema entre mediana e média no Lead Time:** A mediana de `3,4 min` contrasta com a média de `17,4 h` porque 3 PRs (`#43`, `#44`, `#46`) ficaram abertos por ~3 dias e 20 horas esperando revisão/merge antes da rodada final de integração.
3. **Medição restrita de `Lead Time`:** A coleta mede `PR createdAt → mergedAt`, ignorando o tempo de codificação local antes da abertura do PR (`first commit → PR createdAt`). Features grandes como controle de acesso (`#52`) levaram apenas `15,7 min` no PR, mas tiveram desenvolvimento prévio local mais longo.
4. **Limitação da Taxa de Falha de Mudança (CFR):** Como o sistema ainda é um protótipo acadêmico sem usuários reais em produção e sem monitoramento de incidentes/rollbacks em produção, a CFR captura apenas falhas corrigidas via branches `fix/` ou `revert` no GitHub, podendo subestimar defeitos latentes não detectados por testes.
5. **Ausência de `MTTR`:** Não há incidentes de produção documentados com timestamp de abertura e resolução, inviabilizando o cálculo objetivo do _Mean Time to Restore_.
6. **Evolução do CI no meio do histórico:** Os PRs `#18` e `#19` ocorreram antes do workflow de CI (`#35`), portanto o critério estrito (`merge na main com CI verde`) só se aplica plenamente a partir de `2026-11-24`.
