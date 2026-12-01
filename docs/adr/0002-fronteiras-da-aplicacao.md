# ADR-0002: Fronteiras da aplicação

> Emendado pelo [ADR-0008](0008-emendas-pos-aceitacao.md).

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** RNF-02, RNF-03, NF-12, NF-13

## Contexto

Duas features (Dashboard e Lista) consomem a mesma API. O código será lido por um avaliador em revisão de código; o desafio pune tanto acoplamento quanto cerimônia.

## Opções

1. **Pastas por tipo** (`components/`, `hooks/`, `services/`): espalha cada funcionalidade por várias pastas.
2. **Por feature com `api` e `shared`**: coesão por funcionalidade; dependências visíveis.
3. **Camadas completas** (domain/application/infrastructure/presentation): abstrações sem conteúdo para 5 GETs.

## Decisão

Opção 2:

```
src/
  app/        composição: layout, menu, rotas, providers (QueryClient), error boundaries de rota (D-18)
  features/
    dashboard/   painéis, hooks de dados do dashboard, testes
    movies/      lista, filtros, paginação, estado de URL, testes
  api/        cliente HTTP, ApiError, schemas Zod, funções por endpoint, query keys, política de retentativa (D-10)
  shared/     funções puras usadas pelas duas features (ex.: yearInput)
  shared/ui/  componentes genuinamente reutilizados (DataTable, Panel, QueryState, Pagination)
  test/       setup, servidor MSW, fixtures
```

Regras de dependência:

```
app ──▶ features ──▶ api
  │        │
  └────────┴──────▶ shared (shared/ui e funções puras)
```

- `features/*` não importam outra feature.
- `api` não importa React nem UI (as funções por endpoint são puras e assíncronas). Os hooks `useQuery` ficam nas features.
- `shared/` (inclusive `shared/ui`) não conhece a API nem as features. Além dos componentes, `shared/` guarda funções puras, sem React, usadas pelas duas features — por exemplo, `shared/yearInput.ts`, que valida o ano de 4 dígitos da busca do Dashboard (D-07) e do filtro da lista (D-05).
- Regras impostas com `no-restricted-imports` no ESLint.

## Consequências

- (+) Cada feature é lida e testada isoladamente; o caminho dos dados (endpoint → schema → hook → componente) é explícito.
- (+) `api` é testável sem renderização.
- (−) Exige disciplina para que `shared/` só receba código com dois consumidores reais.
- Um componente entra em `shared/ui`, e uma função em `shared/`, só quando a segunda feature precisar dele.
