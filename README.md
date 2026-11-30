# App Horta Comunitária - DIM0510 (Processos de Software)

**Equipe:**

- Georg Herison Maia Nunes (Matrícula: 20260001606 | GitHub: [Erigeo](https://github.com/Erigeo))
- Yves Rêgo (Matrícula: 20260001769 | GitHub: [ypcrego](https://github.com/ypcrego))

**Coorte:** B - Online

## Resumo

Repositório destinado à disciplina de Processos de Software. O foco deste projeto é aplicar práticas de engenharia de software (Integração Contínua, Kanban, Revisão de código e Métricas DORA) em um aplicativo de gestão de hortas comunitárias.

## Entregas Sprint 0

- [Proposta do Projeto](docs/proposta.md)
- [Quadro Kanban](https://github.com/users/ypcrego/projects/1)
- [Vídeo de Apresentação](https://drive.google.com/file/d/1wHzmSL-1D7iDGf4SEYK8pQOc51yhWb7s/view?usp=drive_link)

## Entregas Sprint 1

- Incremento: protótipo da horta modularizado em `src/features/*` e `src/shared/*`, com testes de caracterização.
- [Quadro Kanban](https://github.com/users/ypcrego/projects/1)
- [Retrospectiva 01](docs/retrospectiva-01.md)
- [Vídeo da Sprint 1](https://drive.google.com/file/d/1hdA38-KrGc8l4fvo7gj-1uLCanjATNtN/view?usp=drive_link)

## Como rodar

Pré-requisitos: Node 22 e pnpm 10 (versões em `.mise.toml`).

```bash
pnpm install
pnpm dev           # servidor de desenvolvimento
pnpm lint          # lint (Oxlint)
pnpm format:check  # verificação de formatação (Prettier)
pnpm typecheck     # verificação de tipos (TypeScript)
pnpm test          # testes (Vitest)
pnpm build         # build de produção
```

### Com Docker (sem Node/pnpm instalados)

```bash
docker compose up --build
```

Acesse `http://localhost:8080` (ou defina `APP_PORT` para outra porta).

Logins de demonstração (dados mock, sem banco de dados):

| Perfil      | E-mail              | Senha    |
| ----------- | ------------------- | -------- |
| Coordenador | coordenador@ufrn.br | senha123 |
| Voluntário  | voluntario@ufrn.br  | senha123 |

O que esperar: o Coordenador cadastra produção (em kg), agenda eventos, gerencia o cadastro de canteiros e o estoque (cadastro de ferramentas e devoluções). O Voluntário visualiza os dados, pode solicitar a retirada de ferramentas disponíveis e toda a equipe pode registrar plantio, manejo e colheita no mapa de canteiros. Os canteiros e o histórico de plantio ficam salvos no `localStorage` do navegador. O histórico pode ser filtrado por setor ou canteiro, aceita data retroativa e pode ser exportado em CSV. O Fórum aceita anexos de imagem nos tópicos e respostas, com visualização ampliada.

## Estrutura

```
src/
  features/   auth, dashboard, production, events, inventory, forum
  shared/     types, constants, utils, components
  App.tsx     composição (navegação e sessão)
```

## Prática XP da Sprint 1

**Refatoração com testes de caracterização.** Os testes de `src/App.test.tsx` foram escritos sobre o protótipo monolítico antes da modularização e passam sem alteração depois dela. Os dois PRs de refatoração descrevem isso.

## CI e proteção da main

O workflow [`CI`](.github/workflows/ci.yml) roda lint (`pnpm lint`), testes (`pnpm test --run`) e build (`pnpm build`) em todo push e pull request para a `main`.

A `main` exige o check **Build & Test** verde e uma revisão cruzada, e as regras valem também para administradores. A configuração pode ser conferida com:

```bash
gh api repos/ypcrego/horta-comunitaria/branches/main/protection
```

**Evidência de bloqueio:** [PR #40 — teste proposital quebrado](https://github.com/ypcrego/horta-comunitaria/pull/40). O CI falha e o merge permanece bloqueado pela proteção da branch.

## Checklist da Sprint 1

- [ ] Incremento funcional em main
- [ ] Kanban com WIP limits configurados
- [ ] Evidência de prática XP
- [ ] docs/retrospectiva-01.md com ações
- [ ] Vídeo 5 min
