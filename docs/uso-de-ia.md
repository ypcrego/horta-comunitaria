# Uso de IA no projeto — Sprint 2

**Projeto:** App Horta Comunitária  
**Período:** Sprint 2 (01/11/2026 a 30/11/2026)  
**Ferramentas:** agentes de codificação OpenCode e Antigravity, usados pelos dois desenvolvedores  
**Instruções:** `AGENTS.md` local (não versionado) e `CLAUDE.md` (versionado, que referencia o `AGENTS.md`)

## 1. Como a IA foi usada

A IA foi usada como apoio de implementação, testes, documentação e revisão, sempre com uma pessoa responsável por aceitar ou rejeitar a mudança. A equipe usou dois agentes, **OpenCode** e **Antigravity**, em frentes diferentes, com o mesmo fluxo de revisão humana. O fluxo foi:

1. Uma issue descrevia o comportamento esperado.
2. O agente propunha o plano e implementava em uma branch curta.
3. A pessoa revisava o diff, rodava a validação e ajustava o que faltava.
4. Um segundo integrante revisava o PR; a IA não aprovava nem fazia merge.

As regras do `AGENTS.md` orientavam idioma, commits em inglês, branches curtas, revisão cruzada, qualidade, testes e validação antes do PR. O `CLAUDE.md` apenas aponta para esse arquivo.

## 2. Onde a IA ajudou

- **Código:** implementação das features de canteiros (#43), fórum (#44), estoque (#42), fotos (#51) e controle de acesso (#52).
- **Refatorações:** centralização do `localStorage` (#47), componentes compartilhados (#49), Prettier (#50) e correções de IDs (#46).
- **Testes:** criação e ampliação da suíte Vitest, incluindo casos de borda, persistência e permissões. A suíte chegou a **133 testes**.
- **CI e Docker:** workflow do GitHub Actions (#35, #36, #41), typecheck (#46), `Dockerfile` e `compose.yaml` (#48).
- **Documentação:** README, proposta, diagrama EER (#9), métricas DORA (#54) e fluxo de valor (#55).
- **Revisão e análise:** leitura de diffs, identificação de conflitos de rebase e conferência de números antes de publicar.

O ganho maior foi em trabalho repetitivo e de volume: testes, documentação, extração de componentes e ajustes de configuração. Isso liberou tempo para decisões de produto e revisão.

## 3. Onde a IA atrapalhou

- **Números plausíveis, mas errados.** O primeiro rascunho do relatório DORA contou **16 implantações** em vez de 15: incluiu o #34, que não tinha CI, e confundiu 16 execuções de CI com 16 commits. A correção exigiu conferir PRs, runs e `git log`.
- **PRs grandes e em lote.** A facilidade de gerar código incentivou mudanças grandes (#43 teve 3.279 linhas alteradas; #44, 1.718; #52, 1.869). Isso aumentou o custo de revisão e contribuiu para a fila de revisão.
- **Excesso de confiança em documentação gerada.** Textos e tabelas pareciam prontos, mas precisavam de verificação de fonte, unidade e data. A estimativa de processamento do VSM, por exemplo, precisou de uma premissa explícita (150 linhas/hora).
- **Atrito de ferramenta.** Rebase interativo abriu um editor no meio do processo, e o shell do Windows exigiu cuidado com aspas e encoding. Nada disso era regra de negócio, mas consumiu tempo.
- **Escopo.** O agente às vezes propunha mais do que o card pedia; foi preciso cortar e manter o PR focado.

## 4. O que faríamos diferente

1. **Evidência antes da conclusão.** Para qualquer número, rodar o comando e mostrar a saída antes de escrever o texto. Foi o que corrigiu a contagem de implantações.
2. **PRs menores.** Dividir features grandes em incrementos revisáveis; o custo de revisão cresce mais que o de geração.
3. **Revisão humana obrigatória de dados e decisões de processo.** A IA pode sugerir, mas a equipe define definição de implantação, metas e prioridades.
4. **Medir o efeito da IA.** Comparar tempo de geração com tempo de revisão e retrabalho, em vez de olhar só para a velocidade de escrita.

## 5. Conclusão

A IA acelerou a entrega e ajudou a manter testes e documentação em um nível que a equipe dificilmente teria tempo de produzir manualmente. O custo apareceu na **verificação** e na **revisão**: números errados, PRs grandes e a necessidade de conferir cada comando.

O uso foi positivo com guardrails: branch curta, revisão cruzada, validação automatizada e uma pessoa responsável por cada merge. Sem esses limites, a velocidade de geração teria virado retrabalho.
