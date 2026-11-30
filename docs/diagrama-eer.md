# Diagrama EER — Modelo de Dados do App Horta Comunitária

**Issue:** [#9](https://github.com/ypcrego/horta-comunitaria/issues/9) · **Escopo:** MVP · **Modelo:** conceitual e lógico · **Atualizado em:** 29/11/2026

## 1. Objetivo e escopo

Este documento descreve o modelo **EER (Enhanced Entity-Relationship)** que sustenta o MVP do App Horta Comunitária. O modelo cobre os cinco domínios funcionais do produto:

- autenticação e controle de acesso por perfil e permissão;
- produção de alimentos e composto em kg;
- mapeamento de setores, canteiros e histórico de plantio;
- estoque de ferramentas, retiradas, aprovações e devoluções;
- eventos e fórum da comunidade.

O diagrama representa o **modelo-alvo normalizado**, independente da persistência atual em `localStorage`. Ele serve como referência para a evolução prevista na proposta do projeto: PostgreSQL e sincronização multiusuário.

**Fora do escopo:** gamificação e progressão de nível ([#5](https://github.com/ypcrego/horta-comunitaria/issues/5)), inscrição e presença em eventos, integração com sensores IoT, armazenamento externo de imagens, auditoria completa e sincronização em tempo real. Esses itens podem ser adicionados sem quebrar as entidades abaixo.

## 2. Convenções de notação

O diagrama usa a notação **crow's foot** (pé de galinha), suportada pelo Mermaid e renderizada diretamente pelo GitHub.

| Símbolo         | Significado                                     |
| --------------- | ----------------------------------------------- |
| `\|\|`          | exatamente um                                   |
| `\|o`           | zero ou um                                      |
| `o{`            | zero ou muitos                                  |
| `\|{`           | um ou muitos                                    |
| linha cheia     | relacionamento identificador (entidade depende) |
| linha tracejada | relacionamento não identificador                |

A cardinalidade é lida da primeira para a segunda entidade. Por exemplo, `SETOR ||..o{ CANTEIRO` significa que **um setor agrupa zero ou muitos canteiros** e que **cada canteiro pertence a exatamente um setor**.

Convenções adicionais:

- nomes de entidades em maiúsculas e sem acento, para compatibilidade com identificadores SQL;
- atributos em `snake_case`;
- `PK`, `FK` e `UK` indicam chave primária, chave estrangeira e chave única;
- datas sem hora usam `AAAA-MM-DD`; datas com hora usam ISO 8601 em UTC;
- comentários entre aspas descrevem domínio ou regra do atributo.

## 3. Diagramas

O modelo é apresentado em uma visão geral e em quatro recortes por domínio. A visão geral destaca as entidades e os relacionamentos; os recortes mostram atributos, chaves e cardinalidades em tamanho legível. Nos recortes, `USUARIO` aparece apenas com os atributos de identificação para reduzir o diagrama; o cadastro completo está na seção 3.2 e no dicionário da seção 4.2.

### 3.1 Visão geral

```mermaid
erDiagram
    direction LR
    USUARIO ||--o{ USUARIO_PERMISSAO : "recebe"
    PERMISSAO ||--o{ USUARIO_PERMISSAO : "concede"
    USUARIO ||--o| COORDENADOR : "especializa"
    USUARIO ||--o| VOLUNTARIO : "especializa"
    SETOR ||..o{ CANTEIRO : "agrupa"
    USUARIO ||..o{ CANTEIRO : "responde por"
    CANTEIRO ||..o{ REGISTRO_PLANTIO : "possui"
    USUARIO ||..o{ REGISTRO_PLANTIO : "registra"
    USUARIO ||..o{ PRODUCAO : "registra"
    ITEM_ESTOQUE ||..o{ MOVIMENTACAO_ESTOQUE : "sofre"
    USUARIO ||..o{ MOVIMENTACAO_ESTOQUE : "realiza"
    MOVIMENTACAO_ESTOQUE ||--o| RETIRADA : "especializa"
    MOVIMENTACAO_ESTOQUE ||--o| DEVOLUCAO : "especializa"
    MOVIMENTACAO_ESTOQUE ||--o| CADASTRO : "especializa"
    USUARIO |o..o{ RETIRADA : "aprova"
    RETIRADA ||..o| DEVOLUCAO : "origina"
    USUARIO ||..o{ EVENTO : "cria"
    USUARIO ||..o{ TOPICO : "publica"
    TOPICO ||--o{ RESPOSTA : "contém"
    USUARIO ||..o{ RESPOSTA : "escreve"
```

> O Mermaid não desenha o triângulo de generalização do modelo EER clássico. As especializações são representadas pelas relações `especializa` e estão detalhadas na seção 6.1.

### 3.2 Acesso e usuários

```mermaid
erDiagram
    direction LR
    USUARIO {
        int id PK
        string nome
        string email UK
        string senha_hash
        string papel "coordenador | voluntario"
        boolean ativo
        datetime criado_em
    }
    PERMISSAO {
        string codigo PK
        string descricao
        string grupo
    }
    USUARIO_PERMISSAO {
        int usuario_id PK, FK
        string permissao_codigo PK, FK
    }
    COORDENADOR {
        int usuario_id PK, FK
    }
    VOLUNTARIO {
        int usuario_id PK, FK
    }
    USUARIO ||--o{ USUARIO_PERMISSAO : "recebe"
    PERMISSAO ||--o{ USUARIO_PERMISSAO : "concede"
    USUARIO ||--o| COORDENADOR : "especializa"
    USUARIO ||--o| VOLUNTARIO : "especializa"
```

### 3.3 Produção e canteiros

```mermaid
erDiagram
    direction LR
    USUARIO {
        int id PK
        string nome
    }
    SETOR {
        int id PK
        string nome UK
    }
    CANTEIRO {
        int id PK
        int setor_id FK
        int responsavel_id FK
        string nome UK
        string cultura_atual "opcional"
        string status "3 estados"
        date plantado_em "opcional"
    }
    REGISTRO_PLANTIO {
        int id PK
        int canteiro_id FK
        int autor_id FK
        string tipo "plantio | manejo | colheita"
        string cultura
        date data
        decimal quantidade_kg "apenas colheita"
        text observacoes
        datetime criado_em
    }
    PRODUCAO {
        int id PK
        int registrado_por_id FK
        string tipo "6 categorias"
        decimal peso_kg
        date data
    }
    SETOR ||..o{ CANTEIRO : "agrupa"
    USUARIO ||..o{ CANTEIRO : "responde por"
    CANTEIRO ||..o{ REGISTRO_PLANTIO : "possui"
    USUARIO ||..o{ REGISTRO_PLANTIO : "registra"
    USUARIO ||..o{ PRODUCAO : "registra"
```

### 3.4 Estoque

```mermaid
erDiagram
    USUARIO {
        int id PK
        string nome
    }
    ITEM_ESTOQUE {
        int id PK
        string nome
        string categoria "4 categorias"
        int quantidade_total
        int quantidade_disponivel "derivada"
    }
    MOVIMENTACAO_ESTOQUE {
        int id PK
        int item_id FK
        int realizado_por_id FK
        string tipo "retirada | devolucao | cadastro"
        int quantidade
        datetime criado_em
    }
    RETIRADA {
        int movimentacao_id PK, FK
        string status "ativa | concluida"
        int aprovador_id FK "opcional"
        datetime aprovado_em "opcional"
    }
    DEVOLUCAO {
        int movimentacao_id PK, FK
        int retirada_id FK, UK
    }
    CADASTRO {
        int movimentacao_id PK, FK
    }
    ITEM_ESTOQUE ||..o{ MOVIMENTACAO_ESTOQUE : "sofre"
    USUARIO ||..o{ MOVIMENTACAO_ESTOQUE : "realiza"
    MOVIMENTACAO_ESTOQUE ||--o| RETIRADA : "especializa"
    MOVIMENTACAO_ESTOQUE ||--o| DEVOLUCAO : "especializa"
    MOVIMENTACAO_ESTOQUE ||--o| CADASTRO : "especializa"
    USUARIO |o..o{ RETIRADA : "aprova"
    RETIRADA ||..o| DEVOLUCAO : "origina"
```

### 3.5 Eventos e fórum

```mermaid
erDiagram
    direction LR
    USUARIO {
        int id PK
        string nome
    }
    EVENTO {
        int id PK
        int criado_por_id FK
        string titulo
        date data
        time hora
        int capacidade
        text descricao
    }
    TOPICO {
        int id PK
        int autor_id FK
        string titulo
        string categoria "4 categorias"
        text mensagem
        text imagem "opcional"
        boolean fixado
        datetime criado_em
    }
    RESPOSTA {
        int topico_id PK, FK
        int numero PK
        int autor_id FK
        text mensagem
        text imagem "opcional"
        datetime criado_em
    }
    USUARIO ||..o{ EVENTO : "cria"
    USUARIO ||..o{ TOPICO : "publica"
    TOPICO ||--o{ RESPOSTA : "contém"
    USUARIO ||..o{ RESPOSTA : "escreve"
```

## 4. Entidades e atributos

### 4.1 Visão geral

| Entidade                            | Papel no domínio                                  | Onde existe hoje                           |
| ----------------------------------- | ------------------------------------------------- | ------------------------------------------ |
| `USUARIO`                           | Pessoa autenticada, com perfil e permissões       | `horta-comunitaria:users:v1`               |
| `PERMISSAO`                         | Catálogo de ações autorizáveis                    | Constante `PERMISSION_DEFINITIONS`         |
| `USUARIO_PERMISSAO`                 | Permissões efetivas de cada usuário               | Campo `permissions` dentro de cada usuário |
| `COORDENADOR`, `VOLUNTARIO`         | Especializações de `USUARIO`                      | Campo `role`                               |
| `SETOR`                             | Agrupamento ecológico de canteiros                | Texto `sector` em canteiros e registros    |
| `CANTEIRO`                          | Área de cultivo com cultura, status e responsável | `horta-comunitaria:canteiros:v1`           |
| `REGISTRO_PLANTIO`                  | Histórico de plantio, manejo e colheita           | `horta-comunitaria:canteiros:v1`           |
| `PRODUCAO`                          | Registro agregado de produção em kg               | Estado React em `App.tsx` (não persistido) |
| `ITEM_ESTOQUE`                      | Ferramenta ou material disponível                 | `horta-comunitaria:inventory:v1`           |
| `MOVIMENTACAO_ESTOQUE`              | Retirada, devolução ou cadastro de item           | `horta-comunitaria:inventory:v1`           |
| `RETIRADA`, `DEVOLUCAO`, `CADASTRO` | Especializações de movimentação                   | Campo `type`                               |
| `EVENTO`                            | Visita guiada, oficina ou ação externa            | Estado React em `App.tsx` (não persistido) |
| `TOPICO`                            | Publicação do fórum                               | `horta-comunitaria:forum:v1`               |
| `RESPOSTA`                          | Resposta a um tópico do fórum                     | Array `replies` dentro do tópico           |

### 4.2 Dicionário de dados

| Entidade               | Atributo                | Tipo e domínio                                                   | Restrições e observações                                                         |
| ---------------------- | ----------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `USUARIO`              | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `USUARIO`              | `nome`                  | texto                                                            | obrigatório; nome de exibição                                                    |
| `USUARIO`              | `email`                 | texto                                                            | obrigatório; UK; comparação sem diferenciar maiúsculas de minúsculas             |
| `USUARIO`              | `senha_hash`            | texto                                                            | obrigatório; no MVP atual a senha é armazenada em texto puro, dívida a corrigir  |
| `USUARIO`              | `papel`                 | `coordenador` ou `voluntario`                                    | obrigatório; discriminador da especialização                                     |
| `USUARIO`              | `ativo`                 | booleano                                                         | obrigatório; usuário inativo não autentica                                       |
| `USUARIO`              | `criado_em`             | data e hora                                                      | obrigatório; ISO 8601                                                            |
| `PERMISSAO`            | `codigo`                | texto                                                            | PK; um dos nove códigos de permissão do sistema                                  |
| `PERMISSAO`            | `descricao`             | texto                                                            | obrigatório; texto para a interface                                              |
| `PERMISSAO`            | `grupo`                 | texto                                                            | obrigatório; agrupamento visual (Produção, Estoque, Eventos, Fórum, Equipe)      |
| `USUARIO_PERMISSAO`    | `usuario_id`            | inteiro                                                          | PK e FK para `USUARIO`; remoção em cascata                                       |
| `USUARIO_PERMISSAO`    | `permissao_codigo`      | texto                                                            | PK e FK para `PERMISSAO`; remoção em cascata                                     |
| `COORDENADOR`          | `usuario_id`            | inteiro                                                          | PK e FK para `USUARIO`; subclasse sem atributos próprios                         |
| `VOLUNTARIO`           | `usuario_id`            | inteiro                                                          | PK e FK para `USUARIO`; subclasse sem atributos próprios                         |
| `SETOR`                | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `SETOR`                | `nome`                  | texto                                                            | obrigatório; UK; ex.: `Setor A — Hortaliças`                                     |
| `CANTEIRO`             | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `CANTEIRO`             | `setor_id`              | inteiro                                                          | FK obrigatória para `SETOR`                                                      |
| `CANTEIRO`             | `responsavel_id`        | inteiro                                                          | FK obrigatória para `USUARIO`                                                    |
| `CANTEIRO`             | `nome`                  | texto                                                            | obrigatório; UK sem diferenciar maiúsculas de minúsculas                         |
| `CANTEIRO`             | `cultura_atual`         | texto                                                            | opcional; vazio em canteiro recém-preparado                                      |
| `CANTEIRO`             | `status`                | `em-cultivo`, `em-preparo` ou `em-descanso`                      | obrigatório; estado atual do canteiro                                            |
| `CANTEIRO`             | `plantado_em`           | data                                                             | opcional; data do último plantio                                                 |
| `REGISTRO_PLANTIO`     | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `REGISTRO_PLANTIO`     | `canteiro_id`           | inteiro                                                          | FK obrigatória para `CANTEIRO`                                                   |
| `REGISTRO_PLANTIO`     | `autor_id`              | inteiro                                                          | FK obrigatória para `USUARIO`; quem registrou a atividade                        |
| `REGISTRO_PLANTIO`     | `tipo`                  | `plantio`, `manejo` ou `colheita`                                | obrigatório; define o efeito sobre o canteiro                                    |
| `REGISTRO_PLANTIO`     | `cultura`               | texto                                                            | obrigatório; no manejo e na colheita pode ser herdada da cultura atual           |
| `REGISTRO_PLANTIO`     | `data`                  | data                                                             | obrigatório; não pode ser futura                                                 |
| `REGISTRO_PLANTIO`     | `quantidade_kg`         | decimal                                                          | opcional; maior que zero; usada apenas em colheita                               |
| `REGISTRO_PLANTIO`     | `observacoes`           | texto                                                            | obrigatório; pode ser vazio                                                      |
| `REGISTRO_PLANTIO`     | `criado_em`             | data e hora                                                      | obrigatório; ISO 8601                                                            |
| `PRODUCAO`             | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `PRODUCAO`             | `registrado_por_id`     | inteiro                                                          | FK obrigatória para `USUARIO`                                                    |
| `PRODUCAO`             | `tipo`                  | `Raízes`, `Folhas`, `Frutos`, `Sementes`, `Flores` ou `Composto` | obrigatório; `Composto` não é alimento                                           |
| `PRODUCAO`             | `peso_kg`               | decimal                                                          | obrigatório; maior que zero                                                      |
| `PRODUCAO`             | `data`                  | data                                                             | obrigatório; data do registro                                                    |
| `ITEM_ESTOQUE`         | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `ITEM_ESTOQUE`         | `nome`                  | texto                                                            | obrigatório; UK combinada com `categoria`                                        |
| `ITEM_ESTOQUE`         | `categoria`             | texto                                                            | obrigatório; `Ferramentas de cultivo`, `Irrigação`, `Transporte` ou `Proteção`   |
| `ITEM_ESTOQUE`         | `quantidade_total`      | inteiro                                                          | obrigatório; maior ou igual a zero                                               |
| `ITEM_ESTOQUE`         | `quantidade_disponivel` | inteiro                                                          | derivada; entre zero e `quantidade_total`                                        |
| `MOVIMENTACAO_ESTOQUE` | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `MOVIMENTACAO_ESTOQUE` | `item_id`               | inteiro                                                          | FK obrigatória para `ITEM_ESTOQUE`                                               |
| `MOVIMENTACAO_ESTOQUE` | `realizado_por_id`      | inteiro                                                          | FK obrigatória para `USUARIO`; solicitante, doador ou responsável pela devolução |
| `MOVIMENTACAO_ESTOQUE` | `tipo`                  | `retirada`, `devolucao` ou `cadastro`                            | obrigatório; discriminador da especialização                                     |
| `MOVIMENTACAO_ESTOQUE` | `quantidade`            | inteiro                                                          | obrigatório; maior que zero                                                      |
| `MOVIMENTACAO_ESTOQUE` | `criado_em`             | data e hora                                                      | obrigatório; ISO 8601                                                            |
| `RETIRADA`             | `movimentacao_id`       | inteiro                                                          | PK e FK para `MOVIMENTACAO_ESTOQUE`                                              |
| `RETIRADA`             | `status`                | `ativa` ou `concluida`                                           | obrigatório; `concluida` após a devolução                                        |
| `RETIRADA`             | `aprovador_id`          | inteiro                                                          | FK opcional para `USUARIO`; quem aprovou a retirada                              |
| `RETIRADA`             | `aprovado_em`           | data e hora                                                      | opcional; preenchida junto com `aprovador_id`                                    |
| `DEVOLUCAO`            | `movimentacao_id`       | inteiro                                                          | PK e FK para `MOVIMENTACAO_ESTOQUE`                                              |
| `DEVOLUCAO`            | `retirada_id`           | inteiro                                                          | FK obrigatória e única para `RETIRADA`; uma retirada tem no máximo uma devolução |
| `CADASTRO`             | `movimentacao_id`       | inteiro                                                          | PK e FK para `MOVIMENTACAO_ESTOQUE`; subtipo sem atributos próprios              |
| `EVENTO`               | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `EVENTO`               | `criado_por_id`         | inteiro                                                          | FK obrigatória para `USUARIO`                                                    |
| `EVENTO`               | `titulo`                | texto                                                            | obrigatório                                                                      |
| `EVENTO`               | `data`                  | data                                                             | obrigatório                                                                      |
| `EVENTO`               | `hora`                  | hora                                                             | obrigatório; formato `HH:MM`                                                     |
| `EVENTO`               | `capacidade`            | inteiro                                                          | obrigatório; maior que zero; informativa, sem controle de inscrições             |
| `EVENTO`               | `descricao`             | texto                                                            | obrigatório; pode ser vazio                                                      |
| `TOPICO`               | `id`                    | inteiro                                                          | PK; identificador substituto                                                     |
| `TOPICO`               | `autor_id`              | inteiro                                                          | FK obrigatória para `USUARIO`                                                    |
| `TOPICO`               | `titulo`                | texto                                                            | obrigatório                                                                      |
| `TOPICO`               | `categoria`             | `Comunicados`, `Mutirões`, `Dúvidas` ou `Plantio e manejo`       | obrigatório                                                                      |
| `TOPICO`               | `mensagem`              | texto                                                            | obrigatório                                                                      |
| `TOPICO`               | `imagem`                | texto                                                            | opcional; data URL de imagem de até 5 MB antes da compressão                     |
| `TOPICO`               | `fixado`                | booleano                                                         | obrigatório; padrão falso; controla a ordenação                                  |
| `TOPICO`               | `criado_em`             | data e hora                                                      | obrigatório; ISO 8601                                                            |
| `RESPOSTA`             | `topico_id`             | inteiro                                                          | PK e FK para `TOPICO`; remoção em cascata                                        |
| `RESPOSTA`             | `numero`                | inteiro                                                          | PK; sequencial dentro do tópico                                                  |
| `RESPOSTA`             | `autor_id`              | inteiro                                                          | FK obrigatória para `USUARIO`                                                    |
| `RESPOSTA`             | `mensagem`              | texto                                                            | obrigatório                                                                      |
| `RESPOSTA`             | `imagem`                | texto                                                            | opcional; data URL                                                               |
| `RESPOSTA`             | `criado_em`             | data e hora                                                      | obrigatório; ISO 8601                                                            |

## 5. Relacionamentos e cardinalidades

| Relacionamento          | Entidades                                                      | Cardinalidade | Participação               | Regra                                                         |
| ----------------------- | -------------------------------------------------------------- | ------------- | -------------------------- | ------------------------------------------------------------- |
| `recebe` / `concede`    | `USUARIO` — `USUARIO_PERMISSAO` — `PERMISSAO`                  | N:N           | total                      | Todo usuário tem um conjunto explícito de permissões efetivas |
| `especializa` (usuário) | `USUARIO` — `COORDENADOR` / `VOLUNTARIO`                       | 1:0..1        | total e disjunta           | Todo usuário é exatamente um coordenador ou um voluntário     |
| `agrupa`                | `SETOR` — `CANTEIRO`                                           | 1:N           | total do lado canteiro     | Todo canteiro pertence a exatamente um setor                  |
| `responde por`          | `USUARIO` — `CANTEIRO`                                         | 1:N           | total do lado canteiro     | Todo canteiro tem exatamente um responsável                   |
| `possui`                | `CANTEIRO` — `REGISTRO_PLANTIO`                                | 1:N           | total do lado registro     | Todo registro pertence a exatamente um canteiro               |
| `registra` (plantio)    | `USUARIO` — `REGISTRO_PLANTIO`                                 | 1:N           | total do lado registro     | Todo registro tem exatamente um autor                         |
| `registra` (produção)   | `USUARIO` — `PRODUCAO`                                         | 1:N           | total do lado produção     | Toda produção tem exatamente um responsável pelo registro     |
| `sofre`                 | `ITEM_ESTOQUE` — `MOVIMENTACAO_ESTOQUE`                        | 1:N           | total do lado movimentação | Toda movimentação referencia exatamente um item               |
| `realiza`               | `USUARIO` — `MOVIMENTACAO_ESTOQUE`                             | 1:N           | total do lado movimentação | Toda movimentação tem exatamente um responsável               |
| `especializa` (estoque) | `MOVIMENTACAO_ESTOQUE` — `RETIRADA` / `DEVOLUCAO` / `CADASTRO` | 1:0..1        | total e disjunta           | Toda movimentação é exatamente um dos três subtipos           |
| `aprova`                | `USUARIO` — `RETIRADA`                                         | 1:N           | parcial do lado retirada   | Uma retirada pode ou não ter sido aprovada                    |
| `origina`               | `RETIRADA` — `DEVOLUCAO`                                       | 1:0..1        | parcial do lado devolução  | Uma retirada tem no máximo uma devolução                      |
| `cria`                  | `USUARIO` — `EVENTO`                                           | 1:N           | total do lado evento       | Todo evento tem exatamente um criador                         |
| `publica`               | `USUARIO` — `TOPICO`                                           | 1:N           | total do lado tópico       | Todo tópico tem exatamente um autor                           |
| `contém`                | `TOPICO` — `RESPOSTA`                                          | 1:N           | total do lado resposta     | Toda resposta pertence a exatamente um tópico                 |
| `escreve`               | `USUARIO` — `RESPOSTA`                                         | 1:N           | total do lado resposta     | Toda resposta tem exatamente um autor                         |

## 6. Elementos do modelo EER

### 6.1 Generalização e especialização

**Usuário.** `USUARIO` é especializado em `COORDENADOR` e `VOLUNTARIO` pelo atributo discriminador `papel`. A especialização é **total** (todo usuário é de um dos dois tipos) e **disjunta** (um usuário não pode ser os dois ao mesmo tempo). As subclasses não acrescentam atributos; a distinção existe porque o perfil define o conjunto padrão de permissões e o comportamento inicial da interface.

O modelo de autorização não é estritamente hierárquico: as permissões efetivas ficam em `USUARIO_PERMISSAO` e podem ser personalizadas. Assim, um voluntário pode receber uma permissão normalmente atribuída a coordenadores, e um coordenador pode ter uma permissão removida. As relações `aprova`, `cria`, `publica` e `registra` são, portanto, limitadas por **permissão**, não pelo perfil em si.

**Movimentação de estoque.** `MOVIMENTACAO_ESTOQUE` é especializada em `RETIRADA`, `DEVOLUCAO` e `CADASTRO` pelo atributo `tipo`. A especialização é **total** e **disjunta**. Ela se justifica porque cada subtipo tem atributos e relações próprios:

- `RETIRADA` tem `status`, `aprovador_id` e `aprovado_em`;
- `DEVOLUCAO` referencia a retirada que está sendo devolvida;
- `CADASTRO` não tem atributos adicionais.

### 6.2 Entidade fraca

`RESPOSTA` é modelada como **entidade fraca** de `TOPICO`. Uma resposta não existe sem o tópico e é identificada pela chave composta `(topico_id, numero)`, em que `numero` é a chave parcial sequencial dentro do tópico. O relacionamento `contém` é identificador e a remoção do tópico remove suas respostas em cascata.

A implementação atual usa um `id` inteiro global para respostas e as armazena dentro do objeto do tópico. O mapeamento para o modelo lógico pode manter um `id` substituto como chave alternativa, mas a chave natural continua sendo `(topico_id, numero)`.

### 6.3 Atributo multivalorado

O conjunto de permissões de um usuário é, conceitualmente, um **atributo multivalorado** de `USUARIO`. Para atender à Primeira Forma Normal (1NF), ele foi convertido na entidade associativa `USUARIO_PERMISSAO`, que relaciona usuários e permissões sem repetir grupos de valores.

O mesmo raciocínio não se aplica às imagens do fórum: cada tópico ou resposta tem no máximo uma imagem, então `imagem` é um atributo opcional simples.

### 6.4 Atributos derivados

| Atributo derivado                     | Entidade           | Fórmula / regra                                                                   |
| ------------------------------------- | ------------------ | --------------------------------------------------------------------------------- |
| `quantidade_disponivel`               | `ITEM_ESTOQUE`     | `quantidade_total − soma das retiradas com status ativa`                          |
| `status` do item                      | `ITEM_ESTOQUE`     | `solicitada` se houver retirada ativa ou disponibilidade zero; senão `disponivel` |
| `ultima_atividade`                    | `TOPICO`           | maior valor entre `TOPICO.criado_em` e `RESPOSTA.criado_em` do tópico             |
| total produzido, alimentos e composto | `PRODUCAO`         | agregações de `peso_kg` por tipo                                                  |
| total colhido                         | `REGISTRO_PLANTIO` | soma de `quantidade_kg` dos registros do tipo `colheita`                          |
| unidades em uso                       | `RETIRADA`         | soma de `quantidade` das retiradas com status ativa                               |

No MVP, `quantidade_disponivel` é materializada no `localStorage` para simplificar a leitura. Em um banco relacional, ela pode ser calculada por consulta ou mantida por transação, desde que a invariante `0 ≤ quantidade_disponivel ≤ quantidade_total` seja preservada.

## 7. Regras de negócio e integridade

### 7.1 Acesso e usuários

- O e-mail é único sem diferenciar maiúsculas de minúsculas.
- A senha tem pelo menos 6 caracteres no cadastro; o MVP a armazena em texto puro e deve migrar para hash com salt.
- Usuário inativo não autentica.
- O perfil define as permissões padrão, mas a autorização efetiva usa a lista explícita de permissões do usuário.
- Um usuário não pode remover a própria permissão `users:manage` nem desativar a própria conta.
- Deve existir pelo menos um coordenador ativo com `users:manage`; essa invariante ainda não é garantida pelo código e deve ser validada em uma evolução com banco de dados.
- Usuários não são excluídos fisicamente; são desativados para preservar o histórico.

### 7.2 Produção e canteiros

- O nome do canteiro é único sem diferenciar maiúsculas de minúsculas.
- Todo canteiro tem setor e responsável; o setor é obrigatório.
- O status do canteiro é um dos três valores do domínio.
- Um registro do tipo `plantio` atualiza a cultura atual, o status para `em-cultivo`, o responsável e a data de plantio.
- Um registro do tipo `manejo` atualiza a cultura atual e o responsável, sem mudar o status.
- Um registro do tipo `colheita` coloca o canteiro em `em-descanso` e pode informar `quantidade_kg`.
- A data do registro não pode ser futura (validação da interface).
- `quantidade_kg`, quando informada, deve ser maior que zero e só é capturada pela interface no tipo `colheita`.
- O registro de produção em kg é independente do registro de colheita. Hoje os dois coexistem e podem representar o mesmo fato; a evolução deve escolher uma fonte única ou vincular a produção a um registro de colheita.

### 7.3 Estoque

- A combinação `(nome, categoria)` do item é única; o nome é comparado sem diferenciar maiúsculas de minúsculas.
- Quantidades são inteiras e maiores que zero nas movimentações.
- Uma retirada só pode ser solicitada se houver quantidade disponível suficiente.
- Uma retirada pode ser aprovada ou não; a aprovação exige a permissão `inventory:manage`.
- Uma retirada tem no máximo uma devolução, com a mesma quantidade retirada.
- A devolução soma novamente a quantidade ao disponível, limitada ao total.
- O status de uma retirada passa de `ativa` para `concluida` quando a devolução é registrada.
- O cadastro de um item existente soma a quantidade ao total e ao disponível.
- Itens e movimentações não são excluídos no MVP; o histórico é preservado.

### 7.4 Eventos e fórum

- A capacidade do evento é maior que zero e é apenas informativa; não há inscrição nem lista de presença.
- Todo evento tem um criador com a permissão `events:create`.
- Tópicos e respostas exigem autor com a permissão `forum:participate`.
- Título, mensagem e categoria do tópico são obrigatórios; a categoria pertence ao domínio fixo de quatro valores.
- Fixar e remover tópicos ou respostas exige a permissão `forum:moderate`.
- A remoção de um tópico remove suas respostas em cascata.
- Imagens são opcionais, validadas até 5 MB e redimensionadas para no máximo 1280 px antes de serem gravadas como data URL.
- A última atividade de um tópico é derivada da maior data entre o tópico e suas respostas.

### 7.5 Integridade referencial

- `USUARIO_PERMISSAO` usa chave composta e remove as concessões em cascata quando o usuário ou a permissão é removida.
- `CANTEIRO.setor_id`, `CANTEIRO.responsavel_id`, `REGISTRO_PLANTIO.canteiro_id` e `REGISTRO_PLANTIO.autor_id` são obrigatórios.
- `DEVOLUCAO.retirada_id` é obrigatória e única; a retirada referenciada deve ser do mesmo item e ter a mesma quantidade.
- `RESPOSTA.topico_id` remove as respostas em cascata.
- O mapeamento em tabelas de subtipo para `RETIRADA`, `DEVOLUCAO` e `CADASTRO` permite que a chave estrangeira de `DEVOLUCAO` referencie apenas retiradas, e não qualquer movimentação.

## 8. Mapeamento relacional

O mapeamento abaixo é lógico e usa tipos genéricos. Em PostgreSQL, `id` pode ser `integer generated always as identity`, textos podem usar `varchar` ou `text`, e datas com hora podem usar `timestamptz`.

| Tabela                 | Chave primária                   | Chaves estrangeiras                                                | Observações                                                     |
| ---------------------- | -------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| `usuario`              | `id`                             | —                                                                  | `email` UK; `papel` com `CHECK`; especialização em tabela única |
| `permissao`            | `codigo`                         | —                                                                  | catálogo fixo de nove permissões                                |
| `usuario_permissao`    | `(usuario_id, permissao_codigo)` | `usuario_id → usuario`, `permissao_codigo → permissao`             | concessões efetivas; cascata na remoção                         |
| `setor`                | `id`                             | —                                                                  | `nome` UK                                                       |
| `canteiro`             | `id`                             | `setor_id → setor`, `responsavel_id → usuario`                     | `nome` UK; `status` com `CHECK`                                 |
| `registro_plantio`     | `id`                             | `canteiro_id → canteiro`, `autor_id → usuario`                     | `tipo` com `CHECK`; `quantidade_kg` só para colheita            |
| `producao`             | `id`                             | `registrado_por_id → usuario`                                      | `tipo` com `CHECK`; `peso_kg > 0`                               |
| `item_estoque`         | `id`                             | —                                                                  | `(nome, categoria)` UK; `quantidade_total ≥ 0`                  |
| `movimentacao_estoque` | `id`                             | `item_id → item_estoque`, `realizado_por_id → usuario`             | `tipo` com `CHECK`; base da especialização                      |
| `retirada`             | `movimentacao_id`                | `movimentacao_id → movimentacao_estoque`, `aprovador_id → usuario` | `status` com `CHECK`; aprovação opcional                        |
| `devolucao`            | `movimentacao_id`                | `movimentacao_id → movimentacao_estoque`, `retirada_id → retirada` | `retirada_id` UK; uma devolução por retirada                    |
| `cadastro`             | `movimentacao_id`                | `movimentacao_id → movimentacao_estoque`                           | subtipo sem atributos próprios                                  |
| `evento`               | `id`                             | `criado_por_id → usuario`                                          | `capacidade > 0`                                                |
| `topico`               | `id`                             | `autor_id → usuario`                                               | `categoria` com `CHECK`; `fixado` com padrão falso              |
| `resposta`             | `(topico_id, numero)`            | `topico_id → topico`, `autor_id → usuario`                         | chave da entidade fraca; cascata a partir do tópico             |

**Decisões de mapeamento:**

- A especialização de `USUARIO` foi colapsada em uma única tabela com o discriminador `papel`, porque `COORDENADOR` e `VOLUNTARIO` não têm atributos próprios. Se surgirem atributos específicos, vale criar tabelas de subtipo com `usuario_id` como PK e FK.
- A especialização de `MOVIMENTACAO_ESTOQUE` foi mantida em tabelas de subtipo porque `RETIRADA` e `DEVOLUCAO` têm atributos e relações próprios. Isso permite que `DEVOLUCAO.retirada_id` referencie apenas `retirada`, preservando a integridade.
- `RESPOSTA` usa a chave composta da entidade fraca. Um `id` global pode ser adicionado como chave alternativa, mas não é necessário para a identidade.
- As imagens do fórum ficam como texto (data URL) no MVP. Em produção, o campo deve virar uma referência para um armazenamento de objetos, mantendo no banco apenas metadados como tipo, tamanho e URL.

## 9. Mapeamento para a implementação atual

| Conceito do modelo EER              | Implementação atual                                                                     | Observações                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `USUARIO`, `USUARIO_PERMISSAO`      | `horta-comunitaria:users:v1`, array `users`; `permissions` dentro do usuário            | senha em texto puro; permissões materializadas por usuário              |
| `COORDENADOR`, `VOLUNTARIO`         | campo `role` de cada usuário                                                            | sem tabelas de subtipo                                                  |
| `SETOR`                             | string `sector` em `CANTEIRO` e nos registros                                           | não há cadastro central de setores                                      |
| `CANTEIRO`                          | `horta-comunitaria:canteiros:v1`, array `canteiros`                                     | nomes de responsável em texto, não FK                                   |
| `REGISTRO_PLANTIO`                  | `horta-comunitaria:canteiros:v1`, array `records`                                       | snapshots de `canteiroName`, `sector` e `actor` para exibição histórica |
| `PRODUCAO`                          | estado React em `App.tsx`, semeado por `INITIAL_PRODUCTIONS`                            | não persiste; recarregar a página perde os registros novos              |
| `ITEM_ESTOQUE`                      | `horta-comunitaria:inventory:v1`, array `items`                                         | `availableQuantity` materializada                                       |
| `MOVIMENTACAO_ESTOQUE`              | `horta-comunitaria:inventory:v1`, array `movements`                                     | `type` como discriminador; `itemName` é snapshot                        |
| `RETIRADA`, `DEVOLUCAO`, `CADASTRO` | mesmo array `movements`, com `status`, `relatedMovementId`, `approvedBy` e `approvedAt` | sem tabelas de subtipo; integridade validada em código                  |
| `EVENTO`                            | estado React em `App.tsx`, semeado por `INITIAL_EVENTS`                                 | não persiste; recarregar a página perde os registros novos              |
| `TOPICO`                            | `horta-comunitaria:forum:v1`, array `topics`                                            | autor em texto; imagem como data URL                                    |
| `RESPOSTA`                          | array `replies` dentro de cada tópico                                                   | `id` global; autor em texto; imagem como data URL                       |

**Consequências diretas:**

- A ausência de FKs para usuário faz com que nomes de responsáveis, autores e aprovadores não sejam atualizados quando o usuário muda de nome. Por outro lado, os snapshots preservam o histórico como ele era na época.
- Os dados iniciais de canteiros incluem responsáveis que não existem no cadastro de usuários (`Mariana Alves` e `João Pedro Santos`). Uma migração para o modelo com FK precisa criar esses usuários, associá-los a um registro genérico ou tornar o responsável opcional.
- `PRODUCAO` e `EVENTO` vivem apenas em memória. O modelo EER já os representa como entidades persistíveis, mas o MVP ainda não as grava.
- O `localStorage` tem cota limitada e as imagens são embutidas como data URL. O limite de 5 MB por imagem e o redimensionamento reduzem o risco, mas não substituem armazenamento externo.
- As permissões são copiadas para cada usuário no cadastro. Se uma nova permissão for criada, usuários existentes não a recebem automaticamente; o modelo com `PERMISSAO` e `USUARIO_PERMISSAO` torna essa decisão explícita.

## 10. Consultas e indicadores suportados

| Indicador                 | Fonte                 | Fórmula                                                      |
| ------------------------- | --------------------- | ------------------------------------------------------------ |
| Total produzido           | `PRODUCAO`            | `SUM(peso_kg)`                                               |
| Alimentos produzidos      | `PRODUCAO`            | `SUM(peso_kg)` com `tipo <> 'Composto'`                      |
| Composto produzido        | `PRODUCAO`            | `SUM(peso_kg)` com `tipo = 'Composto'`                       |
| Eventos futuros           | `EVENTO`              | `COUNT(*)` com `data >= CURRENT_DATE`                        |
| Canteiros por status      | `CANTEIRO`            | `COUNT(*)` agrupado por `status`                             |
| Registros no histórico    | `REGISTRO_PLANTIO`    | `COUNT(*)`                                                   |
| Total colhido             | `REGISTRO_PLANTIO`    | `SUM(quantidade_kg)` com `tipo = 'colheita'`                 |
| Unidades disponíveis      | `ITEM_ESTOQUE`        | `SUM(quantidade_disponivel)`                                 |
| Unidades em uso           | `RETIRADA`            | `SUM(quantidade)` com `status = 'ativa'`                     |
| Retiradas ativas          | `RETIRADA`            | `COUNT(*)` com `status = 'ativa'`                            |
| Itens solicitados         | `RETIRADA`            | `COUNT(DISTINCT item_id)` com `status = 'ativa'`             |
| Última atividade do fórum | `TOPICO` e `RESPOSTA` | maior data entre `TOPICO.criado_em` e as respostas do tópico |

## 11. Decisões, lacunas e evolução

| Lacuna atual                                             | Impacto                                                               | Evolução sugerida                                                                  |
| -------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Produção em kg e colheita registram o mesmo tipo de fato | risco de totais divergentes entre painel e histórico de canteiros     | vincular `PRODUCAO` a `REGISTRO_PLANTIO` do tipo colheita ou unificar os conceitos |
| Autores e responsáveis são nomes em texto                | falta de integridade referencial e dificuldade de renomear usuários   | usar FKs para `USUARIO` e manter snapshots apenas quando o histórico exigir        |
| Setor é texto livre                                      | nomes duplicados, grafias divergentes e ausência de gestão de setores | cadastrar `SETOR` e usar `setor_id` em canteiros e registros                       |
| Senha em texto puro                                      | risco de segurança                                                    | armazenar hash com salt (bcrypt, scrypt ou Argon2)                                 |
| Permissões materializadas por usuário                    | novas permissões não são herdadas automaticamente                     | separar permissões padrão do perfil e concessões explícitas                        |
| Eventos sem inscrição                                    | capacidade não é controlada                                           | criar `INSCRICAO` (N:N entre `USUARIO` e `EVENTO`)                                 |
| Imagens como data URL                                    | consumo da cota do navegador e do documento                           | armazenar em object storage e guardar apenas metadados/URL                         |
| Gamificação fora do MVP                                  | o modelo não tem XP, nível ou medalhas                                | adicionar `PROGRESSAO` ou `CONQUISTA` quando a issue #5 for priorizada             |
| Sem backend ou sincronização                             | dados isolados por navegador e sem concorrência                       | PostgreSQL + API, com controle de concorrência e migrações                         |

## 12. Como visualizar e validar

- No GitHub, os blocos `mermaid` da seção 3 são renderizados automaticamente.
- Em editores locais, use a extensão de Mermaid do VS Code ou cole o bloco no [Mermaid Live Editor](https://mermaid.live/).
- A fonte de verdade dos tipos atuais está em `src/shared/types/*.ts`; as regras de persistência estão em `src/features/*/lib/*Storage.ts`.
- Sempre que uma entidade, atributo ou cardinalidade mudar no código, atualize este documento e o diagrama na mesma alteração.

## 13. Referências

- ELMASRI, Ramez; NAVATHE, Shamkant B. **Fundamentals of Database Systems**. 7. ed. Pearson, 2016. (modelo EER, generalização/especialização e entidade fraca)
- MERMAID. **Entity Relationship Diagrams**. Disponível em: <https://mermaid.js.org/syntax/entityRelationshipDiagram.html>. Acesso em: 29 nov. 2026.
- HORTA COMUNITÁRIA. **Proposta do Projeto**. `docs/proposta.md`.
- HORTA COMUNITÁRIA. **Tipos e persistência do MVP**. `src/shared/types` e `src/features/*/lib`.
