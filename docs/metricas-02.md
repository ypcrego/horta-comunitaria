# Métricas DORA — Sprint 2 · Horta Comunitária

> **Período:** 2026-11-01 00:00 → 2026-11-30 23:59 (America/Fortaleza, UTC-3)
> **Repositório:** [ypcrego/horta-comunitaria](https://github.com/ypcrego/horta-comunitaria)
> **Branch de referência:** `main`
> **Snapshot:** `43614cc` (último merge da janela: #52, em 2026-11-30T00:37:28Z)
> **Coleta:** 2026-11-30T00:43Z (2026-11-29 21:43 BRT)
> **Cálculos:** timestamps em UTC; semanas e dias em BRT.

## Resumo executivo

| Métrica                   | Valor                                                                           | Leitura                                         |
| ------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------- |
| Frequência de Implantação | 15 implantações; **0,50/dia** na Sprint 2; **2,14/dia** na W48; **5/dia** ativo | Toda a entrega se concentrou na última semana   |
| Lead Time for Changes     | mediana **7,28 min**; média **18,69 h**; p90 **92,37 h**                        | Mediana curta, mas 3 PRs esperaram ~92–95 h     |
| Taxa de Falha de Mudança  | **0/15 = 0%**; sensibilidade **1/15 = 6,7%**                                    | Zero estrutural; sem produção ou incidentes     |
| Tempo de Recuperação      | N/D                                                                             | Sem execuções vermelhas na `main` ou incidentes |

## 1. Definição de implantação e janela

> **Neste projeto, uma implantação é 1 merge na `main` com o check `Build & Test` verde.** Como o MVP ainda não está no ar, essa é a definição equivalente à de implantação em produção.

A janela é a **Sprint 2**, definida no cronograma da disciplina como **01/11/2026 a 30/11/2026** (BRT/UTC-3). Em UTC, a janela vai de `2026-11-01T03:00:00Z` a `2026-12-01T02:59:59Z`.

Na Sprint 2:

- **16 PRs mergeados:** `#34` a `#53`.
- **15 implantações com CI:** `#35`, `#36`, `#38`, `#41`–`#44`, `#46`–`#53`.
- **1 merge pré-CI:** `#34`.
- **0 implantações** entre 01/11 e 23/11; as 15 ocorreram entre 24/11 e 29/11 (BRT).
- **Eventos vs. linhagem atual:** os 15 eventos incluem `#36` e `#38`, que foram mergeados com CI verde, mas foram removidos da linhagem atual da `main` por uma reescrita em 25/11; o `#41` reaplicou as mudanças. O `git log` atual da Sprint 2 mostra **14 commits**: 13 implantações com CI + o `#34` pré-CI.

### Fora da contagem

| Item                                     | Motivo                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `#34`                                    | Merge da Sprint 2, mas **sem CI**: o workflow foi introduzido no `#35`, um minuto depois. Entra como PR mergeado, não como implantação. |
| `#18`, `#19`                             | Sprint 1, fora da janela. Aparecem apenas no contexto do projeto.                                                                       |
| PRs de teste intencional com CI vermelho | Não foram mergeados; existem para provar a proteção da `main`.                                                                          |
| Commits diretos de setup                 | Não passaram por PR nem por CI; não são implantações.                                                                                   |

O snapshot foi coletado às `2026-11-30T00:43Z`, seis minutos depois do merge do `#52`. Se houver novos merges até `30/11/2026 23:59 BRT`, os números precisam ser recalculados. O último merge considerado é `#52`, em `2026-11-30T00:37:28Z`.

## 2. Comandos de coleta

Os comandos usam `gh` e `git`. Os blocos estão em bash; no PowerShell, adapte o loop e preserve as aspas internas do `--jq`.

### 2.0 — Conferência do histórico com `git`

```bash
git fetch origin main
git log origin/main --first-parent \
  --since="2026-11-01 00:00:00 -0300" \
  --until="2026-11-30 23:59:59 -0300" \
  --pretty=format:'%h%x09%ad%x09%s' --date=iso-strict
```

Resultado esperado: **14 linhas** — 13 implantações com CI (`#35`, `#41`–`#44`, `#46`–`#53`) e o `#34` pré-CI. O `#36` e o `#38` foram mergeados com CI verde em 25/11, mas não estão na linhagem atual da `main`: uma reescrita em 25/11 os removeu, e o `#41` reaplicou as mudanças. Eles contam como **eventos de implantação** (a execução do CI na `main` existiu), mas não aparecem no `git log` atual. O branch remoto `test/blocked-pr-proof` preserva os commits.

### 2.1 — PRs mergeados na Sprint 2

```bash
REPO="ypcrego/horta-comunitaria"

gh pr list --repo "$REPO" --base main --state merged --limit 100 \
  --json number,title,mergedAt,mergeCommit \
  --jq '.[] | select(.mergedAt >= "2026-11-01T03:00:00Z" and .mergedAt <= "2026-12-01T02:59:59Z") | [.number, .mergedAt, .mergeCommit.oid, .title] | @tsv'
```

Resultado esperado: **16 linhas**, de `#34` a `#53`.

### 2.2 — CI de cada PR

```bash
for n in 34 35 36 38 41 42 43 44 46 47 48 49 50 51 52 53; do
  gh pr view "$n" --repo "$REPO" \
    --json number,mergedAt,mergeCommit,statusCheckRollup \
    --jq '[.number, .mergedAt, .mergeCommit.oid,
          ([.statusCheckRollup[] | select(.name == "Build & Test") | .conclusion] | unique | join(","))] | @tsv'
done
```

Resultado esperado: `#34` com a última coluna vazia; `#35` a `#53` com `SUCCESS`.

### 2.3 — Execuções do CI na `main`, sem duplicar runs

```bash
gh run list --repo "$REPO" --branch main --limit 100 \
  --json headSha,conclusion \
  --jq 'group_by(.headSha) | map({
    sha: .[0].headSha,
    runs: length,
    conclusions: ([.[].conclusion] | unique)
  })'
```

Resultado esperado: **15 headShas distintos**. O commit `404ed83` (`#35`) tem **2 runs**; todos os runs terminam com `success`. O commit `3c3b03b` (`#34`) **não aparece**, porque não teve CI.

### 2.4 — Lead time: primeiro commit até o merge

```bash
for n in 35 36 38 41 42 43 44 46 47 48 49 50 51 52 53; do
  gh pr view "$n" --repo "$REPO" --json number,mergedAt,commits \
    --jq '[.number, ([.commits[].authoredDate] | min), .mergedAt,
          (((.mergedAt | fromdateiso8601) - (([.commits[].authoredDate] | min) | fromdateiso8601)) / 3600)] | @tsv'
done
```

O comando retorna horas. A tabela abaixo converte para minutos os valores menores que 1 h.

### 2.5 — Commits de correção dentro dos PRs

O assunto do commit squash não mostra os commits internos. Para achar `fix:`/`revert:`/`hotfix:` dentro de cada PR:

```bash
gh pr view 46 --repo "$REPO" --json number,commits \
  --jq '.number as $n | .commits[] |
        select(.messageHeadline | test("^(fix|revert|hotfix):"; "i")) |
        [$n, .oid, .messageHeadline] | @tsv'
```

Resultado esperado para o `#46`:

```text
46	166bd0a...	fix: generate record ids from maximum id
```

Nos outros 14 PRs de implantação, o comando não retorna linhas.

### 2.6 — CI pós-merge na `main`

```bash
gh run list --repo "$REPO" --branch main --limit 100 \
  --json headSha,conclusion,createdAt,displayTitle
```

Resultado esperado: **16 runs**, **15 commits distintos**, todos com `success`. O run duplicado do `#35` é uma reexecução do mesmo commit; não é uma nova implantação.

## 3. Dataset das implantações

Os horários estão em UTC. O lead time é `primeiro commit (authoredDate mínimo) → mergedAt`.

| PR                                                          | Tipo     | Primeiro commit (UTC) | Merge (UTC)         | Lead time | Merge commit |
| ----------------------------------------------------------- | -------- | --------------------- | ------------------- | --------: | ------------ |
| [#35](https://github.com/ypcrego/horta-comunitaria/pull/35) | ci       | 2026-11-25 02:38:49   | 2026-11-25 02:40:18 |  1,48 min | `404ed83`    |
| [#36](https://github.com/ypcrego/horta-comunitaria/pull/36) | ci       | 2026-11-25 02:51:49   | 2026-11-25 02:53:33 |  1,73 min | `73044fa`    |
| [#38](https://github.com/ypcrego/horta-comunitaria/pull/38) | docs     | 2026-11-25 02:55:07   | 2026-11-25 02:55:39 |  0,53 min | `f0333bf`    |
| [#41](https://github.com/ypcrego/horta-comunitaria/pull/41) | ci       | 2026-11-25 03:28:42   | 2026-11-25 03:39:50 | 11,13 min | `f769a68`    |
| [#42](https://github.com/ypcrego/horta-comunitaria/pull/42) | feat     | 2026-11-25 19:10:04   | 2026-11-25 19:19:23 |  9,32 min | `0c88da0`    |
| [#43](https://github.com/ypcrego/horta-comunitaria/pull/43) | feat     | 2026-11-26 01:01:15   | 2026-11-29 23:42:40 |   94,69 h | `180def9`    |
| [#44](https://github.com/ypcrego/horta-comunitaria/pull/44) | feat     | 2026-11-26 03:24:13   | 2026-11-29 23:46:24 |   92,37 h | `1df22a6`    |
| [#46](https://github.com/ypcrego/horta-comunitaria/pull/46) | ci       | 2026-11-26 03:43:44   | 2026-11-29 23:40:05 |   91,94 h | `439dffa`    |
| [#47](https://github.com/ypcrego/horta-comunitaria/pull/47) | refactor | 2026-11-29 23:51:15   | 2026-11-30 00:00:25 |  9,17 min | `82cce1b`    |
| [#48](https://github.com/ypcrego/horta-comunitaria/pull/48) | feat     | 2026-11-29 23:58:11   | 2026-11-30 00:01:32 |  3,35 min | `b041680`    |
| [#49](https://github.com/ypcrego/horta-comunitaria/pull/49) | refactor | 2026-11-29 23:59:58   | 2026-11-30 00:03:07 |  3,15 min | `8c3565b`    |
| [#50](https://github.com/ypcrego/horta-comunitaria/pull/50) | chore    | 2026-11-30 00:05:16   | 2026-11-30 00:07:59 |  2,72 min | `ae9f357`    |
| [#51](https://github.com/ypcrego/horta-comunitaria/pull/51) | feat     | 2026-11-30 00:18:18   | 2026-11-30 00:22:09 |  3,85 min | `f60e0cb`    |
| [#52](https://github.com/ypcrego/horta-comunitaria/pull/52) | feat     | 2026-11-30 00:09:23   | 2026-11-30 00:37:28 | 28,08 min | `43614cc`    |
| [#53](https://github.com/ypcrego/horta-comunitaria/pull/53) | docs     | 2026-11-30 00:22:40   | 2026-11-30 00:29:57 |  7,28 min | `80b3de0`    |

**Total:** 15 implantações com CI, 16 PRs mergeados na Sprint 2 (incluindo o `#34`, pré-CI).

## 4. Frequência de Implantação

**Definição:** número de implantações por período. Cada implantação é um merge na `main` com CI verde; runs duplicados do mesmo commit não contam.

### Distribuição por semana (BRT)

| Semana (BRT) | Período         | PRs mergeados | Implantações com CI |        Pré-CI |
| ------------ | --------------- | ------------: | ------------------: | ------------: |
| W44          | 26/10–01/11     |             0 |                   0 |             0 |
| W45          | 02/11–08/11     |             0 |                   0 |             0 |
| W46          | 09/11–15/11     |             0 |                   0 |             0 |
| W47          | 16/11–22/11     |             0 |                   0 |             0 |
| **W48**      | **23/11–29/11** |        **16** |              **15** | **1 (`#34`)** |
| W49          | 30/11–06/12     |             0 |                   0 |             0 |
| **Total**    | **01/11–30/11** |        **16** |              **15** |         **1** |

A W44 é parcial: a Sprint 2 começa em 01/11. A W49 também é parcial: só 30/11 está dentro da Sprint 2. A tabela conta **eventos de implantação**; a linhagem atual da `main` tem 13 implantações com CI + o `#34`, porque `#36` e `#38` foram removidos na reescrita de 25/11.

### Distribuição por dia (BRT)

| Data        | Implantações | PRs                                                                  |
| ----------- | -----------: | -------------------------------------------------------------------- |
| 24/11       |            3 | `#35`, `#36`, `#38`                                                  |
| 25/11       |            2 | `#41`, `#42`                                                         |
| 26/11–28/11 |            0 | —                                                                    |
| 29/11       |           10 | `#43`, `#44`, `#46`, `#47`, `#48`, `#49`, `#50`, `#51`, `#52`, `#53` |
| **Total**   |       **15** |                                                                      |

### Cálculo

- **Sprint 2:** `15 ÷ 30 dias = 0,50 implantação/dia`.
- **W48:** `15 ÷ 7 dias = 2,14 implantações/dia`.
- **Dias ativos:** 24/11, 25/11 e 29/11; `15 ÷ 3 = 5 implantações/dia ativo`.
- **Primeiros 23 dias:** 0 implantações. **Últimos 7 dias:** 15.
- **Somente features:** 6 implantações; `6 ÷ 30 = 0,20/dia` na Sprint 2 e `6 ÷ 7 = 0,86/dia` na W48.

A média da Sprint 2 (`0,50/dia`) esconde o padrão: a entrega foi concentrada em três dias, com **10 das 15 implantações em 29/11 BRT**. O número é alto na semana ativa, mas não representa fluxo contínuo.

### Composição por tipo

| Tipo       | PRs                                      | Quantidade |
| ---------- | ---------------------------------------- | ---------: |
| `feat`     | `#42`, `#43`, `#44`, `#48`, `#51`, `#52` |          6 |
| `ci`       | `#35`, `#36`, `#41`, `#46`               |          4 |
| `docs`     | `#38`, `#53`                             |          2 |
| `refactor` | `#47`, `#49`                             |          2 |
| `chore`    | `#50`                                    |          1 |
| **Total**  |                                          |     **15** |

Nove das 15 implantações são de processo, infraestrutura, documentação ou refatoração. A frequência de implantação não é a mesma coisa que frequência de entrega de valor ao usuário.

## 5. Lead Time for Changes

**Definição:** tempo entre o **primeiro commit** do PR (`authoredDate` mínimo) e o **merge** na `main` (`mergedAt`). Como a implantação é o merge com CI verde, o lead time termina no merge; a execução pós-merge do CI leva cerca de 30 s e não está incluída.

### Estatísticas

| Estatística  |                        Valor |
| ------------ | ---------------------------: |
| Implantações |                           15 |
| Mediana      |      **7,28 min** (`0,12 h`) |
| Média        | **18,69 h** (`1.121,45 min`) |
| P90          |                  **92,37 h** |
| Mínimo       |             0,53 min (`#38`) |
| Máximo       |              94,69 h (`#43`) |

Para comparação, usando a **abertura do PR** em vez do primeiro commit:

| Base                    |      Mediana |       Média |
| ----------------------- | -----------: | ----------: |
| Primeiro commit → merge | **7,28 min** | **18,69 h** |
| Abertura do PR → merge  |     3,83 min |     18,52 h |

A diferença entre as duas bases é pequena na mediana porque a abertura do PR ocorre próxima do primeiro commit na maior parte da amostra. Em features com desenvolvimento local mais longo, como o `#52`, a diferença aparece: **28,08 min** pelo primeiro commit contra **15,7 min** pela abertura do PR.

### Distribuição por faixa

| Faixa     |    PRs | Percentual |
| --------- | -----: | ---------: |
| < 10 min  |     10 |      66,7% |
| 10–60 min |      2 |      13,3% |
| 1–24 h    |      0 |         0% |
| > 24 h    |      3 |      20,0% |
| **Total** | **15** |   **100%** |

### Os três outliers

| PR    | Aberto (UTC)        | Aprovado (UTC)      | Merge (UTC)         | Aberto → aprovação |
| ----- | ------------------- | ------------------- | ------------------- | -----------------: |
| `#43` | 2026-11-26 03:09:58 | 2026-11-29 23:40:38 | 2026-11-29 23:42:40 |            92,51 h |
| `#44` | 2026-11-26 03:24:32 | 2026-11-29 23:46:16 | 2026-11-29 23:46:24 |            92,36 h |
| `#46` | 2026-11-26 03:43:52 | 2026-11-29 23:39:54 | 2026-11-29 23:40:05 |            91,93 h |

Os três foram abertos em 26/11 e aprovados apenas em 29/11, minutos antes do merge. O gargalo foi **espera por revisão/aprovação**, não codificação.

### Lead time por tipo

| Tipo       |   n |   Mediana |    Média |
| ---------- | --: | --------: | -------: |
| `feat`     |   6 | 18,70 min |  31,30 h |
| `ci`       |   4 |  6,43 min |  23,04 h |
| `docs`     |   2 |  3,91 min | 3,91 min |
| `refactor` |   2 |  6,16 min | 6,16 min |
| `chore`    |   1 |  2,72 min | 2,72 min |

As features têm a maior mediana e a maior média, puxadas pelos três outliers. Documentação, refactor e chore foram integrados em minutos; o grupo `ci` tem mediana de 6,43 min, mas média de 23,04 h por causa do `#46`.

### Limitações da medição

- O primeiro commit ainda não inclui trabalho local não commitado antes dele.
- O intervalo inclui espera por revisão e merge; não separa codificação de revisão.
- A execução pós-merge do CI (~30 s) não está incluída.
- `authoredDate` é a data de autoria; rebases preservam essa data, mas reescritas de histórico podem alterá-la.
- Nem todos os PRs têm revisão registrada; a análise de aprovação cobre os três outliers.

## 6. Taxa de Falha de Mudança

**Definição:** fração das implantações que exigiram intervenção imediata depois da implantação, como rollback, hotfix ou correção emergencial.

### Como foi apurado

1. **CI pós-merge:** os 16 runs na `main` terminaram com `success`; são 15 commits distintos. Nenhuma execução vermelha.
2. **Reverts/hotfixes:** não há PRs de `revert`, `hotfix` ou correção emergencial depois das implantações.
3. **Commits internos dos PRs:** o `#46` contém `fix: generate record ids from maximum id`, mas foi mergeado **antes** de `#43` e `#44` e corrige um bug latente de geração de IDs. Não é uma correção emergencial pós-implantação.
4. **`#34`:** é um PR de correção, mas foi mergeado **antes** do workflow de CI e não é uma implantação com CI. Portanto, não entra como falha pós-implantação.

### Cálculo

| Definição                              | Numerador | Denominador |      CFR |
| -------------------------------------- | --------: | ----------: | -------: |
| Correção emergencial pós-implantação   |         0 |          15 |   **0%** |
| Incluindo qualquer commit `fix:` no PR | 1 (`#46`) |          15 | **6,7%** |
| Execuções vermelhas na `main`          |         0 |     16 runs |   **0%** |

A leitura principal é **0/15 = 0%**. A sensibilidade de **1/15 = 6,7%** existe apenas se o fix interno do `#46` for tratado como falha, o que não é o caso: ele foi preventivo e anterior às features que poderiam ser afetadas.

### Por tipo

| Recorte                      | Falhas | Implantações | CFR |
| ---------------------------- | -----: | -----------: | --: |
| Todas as implantações        |      0 |           15 |  0% |
| Somente features             |      0 |            6 |  0% |
| Processo/infra/docs/refactor |      0 |            9 |  0% |

O denominador de 15 inclui 9 mudanças que não alteram o comportamento do produto. Para uma leitura de risco de produto, o recorte relevante é **0/6 features**.

### Limitações

- O projeto não tem produção, usuários reais ou monitoramento de incidentes. A CFR mede apenas o que o CI e o GitHub registram.
- A proteção da `main` exige `Build & Test` verde; um merge com CI vermelho é estruturalmente impossível. Uma CFR baseada em CI vermelho é 0 por construção, não por qualidade.
- O squash esconde os commits internos; uma busca apenas pelo assunto do commit não encontra o `fix:` do `#46`.
- Não há processo de rollback nem marcação de implantações por incidente, então a taxa de retrabalho não foi calculada.

## 7. Tempo de Recuperação e retrabalho

- **Tempo de recuperação (MTTR/failed deployment recovery time):** N/D. Não há execução vermelha na `main` nem incidente com abertura e resolução registradas. Se houver, a medida correta é da execução vermelha até a próxima verde.
- **Taxa de retrabalho:** não calculada. Exigiria marcar cada implantação como planejada ou decorrente de incidente, o que o projeto ainda não faz.

## 8. Interpretação crítica

1. **A Sprint 2 foi batch, não fluxo contínuo.** As 15 implantações ocorreram entre 24/11 e 29/11 BRT; nos primeiros 23 dias da sprint, houve zero. A média de `0,50/dia` esconde que 10 das 15 aconteceram em uma única noite (29/11).
2. **A mediana curta não conta a história toda.** A mediana de `7,28 min` é excelente, mas o p90 de `92,37 h` mostra que 3 PRs esperaram quase quatro dias por aprovação. O gargalo está na revisão/merge, não no desenvolvimento.
3. **Lead time curto não é necessariamente qualidade.** Doze dos 15 PRs foram mergeados em menos de 1 h. Isso pode significar mudanças pequenas e rápidas, mas também revisão superficial. O material da disciplina alerta: o número melhora quando se pula uma etapa.
4. **CFR de 0% é estrutural.** A `main` protegida impede merge com CI vermelho, e não há produção/incidentes. O 0% não deve ser lido como “qualidade alta”; é ausência de dados de falha. O recorte de features também é 0/6, mas a amostra é pequena.
5. **A frequência é inflada por mudanças de processo.** Nove das 15 implantações são CI, docs, refactor ou chore. A frequência de entrega de funcionalidades é menor: 6 features, `0,20/dia` na Sprint 2 e `0,86/dia` na W48.
6. **O fuso importa.** Em UTC, 8 implantações caem na W48 e 7 na W49; em BRT, todas as 15 caem na W48. O relatório usa BRT para a distribuição semanal e UTC para os timestamps, porque a sprint é definida no calendário local.
7. **A amostra é pequena.** 15 implantações em 3 dias ativos não permitem tendência estatística. O valor está em mostrar o padrão de batching e o gargalo de revisão, não em comparar com outras equipes.
8. **A `main` foi reescrita uma vez.** `#36` e `#38` foram mergeados com CI verde e depois removidos da linhagem; contam como eventos, mas o `git log` atual não os mostra. A contagem de implantações deve vir dos PRs/CI, não apenas do `git log`.

## 9. Limitações

- **Snapshot:** a coleta foi em `2026-11-30T00:43Z`; o último merge é `#52`, em `00:37:28Z`. Merges depois disso, até `30/11 23:59 BRT`, exigem recálculo.
- **Sem produção:** `main` é o artefato implantável (Docker/Nginx), mas não há usuários, incidentes ou rollback. CFR e MTTR são proxies.
- **Proteção da `main`:** o gate de CI torna a CFR baseada em CI vermelho estruturalmente 0.
- **Squash merge:** os commits internos não aparecem no assunto do commit; a CFR por título de PR subestimaria correções internas.
- **Reescrita da `main`:** `#36` e `#38` foram mergeados com CI verde e depois removidos da linhagem atual; contam como eventos históricos, mas o `git log` atual mostra 13 CI + `#34`, não 15.
- **Lead time:** primeiro commit → merge não inclui trabalho não commitado anterior nem a execução pós-merge do CI.
- **Revisão:** nem todos os PRs têm revisão registrada; a análise de espera por aprovação cobre os três outliers.
- **Faixas DORA:** o relatório não converte os valores em faixas de maturidade. O material da disciplina não as exige, e as faixas variam entre edições e fontes.
- **Ruído de denominador:** 9 das 15 implantações são de processo/infra/docs; a CFR e a frequência incluem mudanças que não afetam o produto.

## 10. Próximos passos

1. **Criar um SLA de revisão:** medir `PR aberto → primeira revisão` e acompanhar o p90. Os três outliers mostram que a espera por aprovação é o maior gargalo.
2. **Evitar o batch de fim de sprint:** integrar PRs pequenos ao longo da sprint, em vez de concentrar 10 merges em uma noite.
3. **Adicionar verificação pós-deploy e registro de incidentes:** sem isso, CFR e MTTR continuam proxies. Definir o que conta como falha e como registrar rollback/hotfix.
4. **Separar produto de processo:** acompanhar frequência e lead time apenas de features, além do total, para não confundir atividade de infraestrutura com entrega de valor.
5. **Automatizar a coleta:** um script ou job mensal pode gerar a tabela e evitar erro manual de contagem de runs.

## 11. Reprodutibilidade

Checklist para outra pessoa chegar aos mesmos números:

1. `gh auth status` deve estar autenticado no repositório.
2. Rode o comando 2.0: **14 linhas** (13 CI + `#34`); `#36` e `#38` não aparecem na linhagem atual.
3. Rode o comando 2.1: devem aparecer **16 PRs** (`#34`–`#53`).
4. Rode o comando 2.2: **15 PRs** com `Build & Test = SUCCESS`; `#34` sem check.
5. Rode o comando 2.3: **16 runs**, **15 headShas distintos**; `404ed83` com 2 runs.
6. Rode o comando 2.4: mediana **7,28 min**, média **18,69 h**, p90 **92,37 h**.
7. Rode o comando 2.5: apenas `#46` retorna um commit `fix:`.
8. Rode o comando 2.6: todos os runs da `main` com `success`.
9. Confira o snapshot: `main` em `43614cc`; janela `2026-11-01T03:00:00Z`–`2026-12-01T02:59:59Z`.

Notas de método:

- Não use `gh pr list --json commits` para todos os PRs de uma vez: a consulta pode estourar o limite de nós do GraphQL. Faça um `gh pr view` por PR.
- `git log --merges` não lista os squash merges. Use `git log --first-parent` e os títulos com `(#N)`.
- Datas do GitHub são UTC. A distribuição semanal usa BRT (UTC-3); não misture as duas bases na mesma tabela.

## 12. Contexto do projeto inteiro

Para comparar com o histórico completo, e não com a Sprint 2:

| Janela                 | PRs | Implantações com CI |                  Pré-CI |                          Frequência |
| ---------------------- | --: | ------------------: | ----------------------: | ----------------------------------: |
| Projeto (15/09–29/11)  |  18 |                  15 | 3 (`#18`, `#19`, `#34`) | 15 ÷ 10,7 semanas ≈ **1,40/semana** |
| Sprint 2 (01/11–30/11) |  16 |                  15 |               1 (`#34`) |         15 ÷ 30 dias = **0,50/dia** |

O projeto inteiro tem 75 dias e 10,7 semanas, incluindo cinco semanas sem atividade entre as sprints. A média de 1,40 implantação/semana é contexto; a métrica da Sprint 2 é a da seção 4. Na linhagem atual da `main`, a Sprint 2 tem 14 commits: 13 implantações com CI + `#34` (pré-CI). Os 15 eventos de CI incluem `#36` e `#38`, que não estão mais nessa linhagem.
