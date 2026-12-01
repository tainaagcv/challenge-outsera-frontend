# challenge-outsera-frontend

Interface para consultar os indicados e vencedores da categoria **Pior Filme** do Golden Raspberry Awards, consumindo a API pública `https://challenge.outsera.tech/api/movies`. Desenvolvida como resposta ao desafio técnico de front-end da Outsera, com Spec-Driven Development, ADRs e registro do uso de IA.

Repositório: <https://github.com/tainaagcv/challenge-outsera-frontend>

## Funcionalidades

**Dashboard (`/`)** — quatro painéis independentes, cada um com carregamento, vazio, erro e "Try again" para falhas recuperáveis:

- anos com mais de um vencedor;
- os três estúdios com mais vitórias (empate desfeito por ordem alfabética);
- produtores com maior e menor intervalo entre vitórias (todas as linhas devolvidas pela API);
- vencedores de um ano, buscados por botão ou Enter (ano de 4 dígitos; campo em branco limpa a busca).

**Lista de filmes (`/movies`)**

- tabela com ID, ano, título e vencedor, 15 filmes por página;
- paginação com primeira, anterior, números, próxima e última;
- filtro por ano (aplicado 300 ms após a digitação) e por vencedor (Yes/No, Yes, No);
- página e filtros na URL: links compartilháveis, recarregar a página e voltar/avançar do navegador funcionam.

Um erro inesperado numa página mostra uma mensagem no lugar do conteúdo, com o menu ainda disponível, um link para o Dashboard e um botão para recarregar.

A interface é em inglês, como nos anexos do desafio, e foi feita para larguras a partir de 768 px.

## Stack

React 19 + Vite + TypeScript (`strict`), renderizado no cliente · React Router · TanStack Query · Zod · CSS Modules · Vitest + Testing Library + MSW + axe-core · Playwright · ESLint + Prettier · pnpm · GitHub Actions.

O motivo de cada escolha está nos [ADRs](docs/adr/).

## Pré-requisitos

- **Node.js 22.12 ou superior** (versão de referência em [`.nvmrc`](.nvmrc)).
- **pnpm** na versão fixada em `packageManager` no [`package.json`](package.json). Com o Corepack:

  ```sh
  corepack enable
  ```

  Nas versões do Node que não trazem o Corepack, instale-o antes com `npm install -g corepack`, ou instale o pnpm nessa versão por outro meio.

- Acesso à internet para rodar a aplicação: ela consulta a API pública diretamente do navegador. **Os testes não usam a API real.**

Nenhuma variável de ambiente ou credencial é necessária.

## Como rodar

```sh
git clone https://github.com/tainaagcv/challenge-outsera-frontend.git
cd challenge-outsera-frontend
pnpm install --frozen-lockfile
pnpm dev
```

Abra o endereço mostrado pelo Vite (normalmente <http://localhost:5173>).

### Build de produção

```sh
pnpm build      # gera dist/
pnpm preview    # serve dist/ em http://localhost:4173
```

O `dist/` é um site estático. Para publicá-lo, o servidor precisa redirecionar rotas desconhecidas para `index.html` (o `pnpm preview` já faz isso), senão abrir `/movies` diretamente devolve 404. Este projeto não tem deploy: a entrega é o repositório.

## Testes e verificações

| Comando              | O que faz                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm lint`          | ESLint (inclui as regras de fronteira entre módulos) e Prettier                               |
| `pnpm typecheck`     | TypeScript em modo `strict`                                                                   |
| `pnpm test`          | testes unitários e de componente (Vitest + Testing Library + MSW + axe-core)                  |
| `pnpm test:coverage` | idem, com cobertura mínima de 85% de linhas e de branches; relatório em `coverage/index.html` |
| `pnpm build`         | typecheck + build de produção                                                                 |
| `pnpm test:e2e`      | testes E2E (Playwright, Chromium) contra o build de produção servido pelo `pnpm preview`      |

Antes do primeiro `pnpm test:e2e`, instale o navegador do Playwright:

```sh
pnpm exec playwright install chromium
```

Nenhum teste acessa a API real: os testes unitários usam MSW e os E2E interceptam as requisições com fixtures. Os E2E cobrem navegação, Dashboard, lista, filtros, teclado e acessibilidade (axe-core no navegador, incluindo contraste) em 768×1280 e 1280×800.

O CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) roda, em todo push e pull request: instalação com `--frozen-lockfile`, lint, typecheck, testes com cobertura, build e E2E.

## Estrutura

```
src/
  app/        composição: layout, menu, rotas, QueryClient, error boundaries
  features/
    dashboard/  os quatro painéis e suas consultas
    movies/     lista, paginação, filtros e estado na URL
  api/        cliente HTTP (timeout de 10 s), erros, schemas Zod, endpoints, query keys, política de retentativa
  shared/     funções puras e componentes genéricos, sem regra de negócio (tabela, painel, estados, paginação)
  styles/     tokens CSS e estilos globais
  test/       setup, servidor MSW e fixtures
e2e/          testes Playwright
docs/         especificação, ADRs e registro de IA
```

`app` depende de `features`, que dependem de `api` e `shared`; uma feature não importa a outra. O ESLint barra imports que quebrem essas fronteiras ([ADR-0002](docs/adr/0002-fronteiras-da-aplicacao.md)). Um componente fica em `shared/ui` por ser genérico, mesmo que só uma feature o use ([ADR-0008](docs/adr/0008-emendas-pos-aceitacao.md)).

## Documentação

- [Requisitos e decisões complementares (D-01 a D-20)](docs/specs/requirements.md)
- [Requisitos não funcionais](docs/specs/non-functional-requirements.md)
- [Critérios de aceite](docs/specs/acceptance-criteria.md)
- [Contratos da API e comportamento observado](docs/specs/api-contracts.md)
- [Plano de implementação](docs/specs/implementation-plan.md)
- [ADRs](docs/adr/)
- [Baseline de desempenho (bundle e Lighthouse)](docs/quality/performance-baseline.md)

## Uso de IA

O desafio exige registrar o uso de IA. O registro cronológico está em [`docs/ai-usage.md`](docs/ai-usage.md): engenharia de requisitos e avaliação de arquitetura com o Codex (ChatGPT) e especificação, ADRs e implementação com o Claude, incluindo prompts, decisões, arquivos alterados e comandos executados com seus resultados.

## Limitações conhecidas

- **Empate no top 3:** um estúdio empatado com o terceiro lugar pode ficar de fora; o desempate é alfabético ([D-06](docs/specs/requirements.md)).
- **Erro ao trocar de página:** se a próxima página falhar, a paginação some até a nova tentativa, e o foco de quem estava num botão da paginação volta ao início da página.
- **API externa:** a aplicação depende da disponibilidade e da política de CORS da API pública; sem ela, cada painel e a lista mostram erro com nova tentativa.
