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

## Entregas Sprint 2

- MVP funcional com autenticação, painel, produção/canteiros, estoque, eventos e fórum integrado.
- Containerização com `Dockerfile`, `compose.yaml` e Nginx.
- CI com lint, formatação, typecheck, testes e build.
- [Vídeo da Sprint 2](https://drive.google.com/drive/folders/14nq_p8HbBjqDbMLgD95W7aMuE1yCDItv?usp=sharing).
- [Uso de IA](docs/uso-de-ia.md).
- [Retrospectiva 02](docs/retrospectiva-02.md).
- [Diagrama EER do modelo de dados](docs/diagrama-eer.md).
- [Mapeamento de fluxo de valor — Sprint 2](docs/fluxo-de-valor.md).
- [Métricas DORA — Sprint 2](docs/metricas-02.md).
- [Licença MIT](LICENSE).

## Como rodar

### Validação rápida com Docker (recomendado para terceiros)

Pré-requisitos: Docker com Docker Compose.

```bash
git clone https://github.com/ypcrego/horta-comunitaria.git
cd horta-comunitaria
docker compose up --build
```

Acesse `http://localhost:8080`. Para usar outra porta, defina `APP_PORT` no ambiente. Para encerrar, execute `docker compose down`.

O roteiro abaixo foi desenhado para validar o MVP de ponta a ponta em menos de 10 minutos em uma máquina com Docker e conexão estável.

### Desenvolvimento local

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

Logins de demonstração (dados mock, sem banco de dados):

| Perfil      | E-mail              | Senha    |
| ----------- | ------------------- | -------- |
| Coordenador | coordenador@ufrn.br | senha123 |
| Voluntário  | voluntario@ufrn.br  | senha123 |

O que esperar: o Coordenador cadastra produção (em kg), agenda eventos, gerencia o cadastro de canteiros e o estoque (cadastro de ferramentas e devoluções). O Voluntário visualiza os dados, pode solicitar a retirada de ferramentas disponíveis e toda a equipe pode registrar plantio, manejo e colheita no mapa de canteiros. Os canteiros e o histórico de plantio ficam salvos no `localStorage` do navegador. O histórico pode ser filtrado por setor ou canteiro, aceita data retroativa e pode ser exportado em CSV. O Fórum aceita anexos de imagem nos tópicos e respostas, com visualização ampliada.

### Roteiro de validação do MVP

1. Entre como **Coordenador** e confira os indicadores do Painel.
2. Abra **Produção**, cadastre um canteiro e registre plantio, manejo ou colheita.
3. Abra **Estoque**, cadastre uma ferramenta e teste solicitação e devolução.
4. Abra **Eventos** e crie um evento.
5. Abra **Fórum**, publique um tópico e envie uma resposta.
6. Saia e entre como **Voluntário** para conferir as permissões de leitura e as ações permitidas.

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

O workflow [`CI`](.github/workflows/ci.yml) roda lint (`pnpm lint`), verificação de formatação (`pnpm format:check`), typecheck (`pnpm typecheck`), testes (`pnpm test --run`) e build (`pnpm build`) em todo push e pull request para a `main`.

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

## Checklist da Sprint 2

- [x] MVP funcional em `main`: autenticação, painel, produção/canteiros, estoque, eventos e fórum.
- [x] `Dockerfile`, `compose.yaml` e Nginx.
- [x] CI com lint, formatação, typecheck, testes e build.
- [x] Proteção da `main` com check obrigatório e revisão cruzada.
- [x] README com comandos Docker, credenciais e roteiro de validação.
- [x] Licença MIT.
- [x] `docs/proposta.md` com a stack web atualizada.
- [ ] Validação cronometrada por terceiro externo em menos de 10 minutos.

## Licença

Distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).
