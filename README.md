# challenge-outsera-frontend

Interface para consultar indicados e vencedores da categoria Pior Filme do Golden Raspberry Awards, consumindo a API pública `https://challenge.outsera.tech/api/movies`.

> **Status:** incremento 1 — base do projeto (tooling, testes, E2E e CI). As funcionalidades entram a partir do incremento 2.

## Pré-requisitos

- Node.js 22.12 ou superior (versão de referência em `.nvmrc`).
- pnpm na versão definida em `packageManager` no `package.json` (`corepack enable` instala a versão correta).

## Instalação e execução

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Verificações

```sh
pnpm lint            # ESLint + Prettier
pnpm typecheck       # TypeScript strict
pnpm test            # testes unitários e de componente (Vitest + Testing Library + MSW)
pnpm test:coverage   # idem, com cobertura mínima de 85% de linhas e branches
pnpm build           # build de produção em dist/
pnpm exec playwright install chromium   # uma vez, para os testes E2E
pnpm test:e2e        # E2E (Playwright) contra o preview local do build
```

Nenhum teste acessa a API real: os testes unitários usam MSW e os E2E interceptam as requisições com `page.route`.

## Documentação

- Requisitos: [docs/specs/requirements.md](docs/specs/requirements.md)
- Requisitos não funcionais: [docs/specs/non-functional-requirements.md](docs/specs/non-functional-requirements.md)
- Critérios de aceite: [docs/specs/acceptance-criteria.md](docs/specs/acceptance-criteria.md)
- Contratos da API: [docs/specs/api-contracts.md](docs/specs/api-contracts.md)
- Plano de implementação: [docs/specs/implementation-plan.md](docs/specs/implementation-plan.md)
- ADRs: [docs/adr/](docs/adr/)
- Registro de uso de IA: [docs/ai-usage.md](docs/ai-usage.md)
