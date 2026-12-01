# ADR-0003: Estado do servidor e estado da URL

> Emendado pelo [ADR-0008](0008-emendas-pos-aceitacao.md).

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** RF-04, RF-05, CA-10 a CA-14, CA-41 a CA-54, NF-51, D-03, D-05, D-10

## Contexto

- 4 painéis com estados independentes (carregando, sucesso, vazio, erro, retentativa).
- Lista paginada com filtros: risco de respostas fora de ordem, requisições intermediárias e "piscar" ao trocar de página.
- `StrictMode` executa efeitos duas vezes em desenvolvimento.
- Com hooks próprios, o ciclo assíncrono (cancelamento, obsolescência, retentativa) tende a se repetir em cada view e a inflar os componentes de página.

## Opções — estado do servidor

| Opção | Prós | Contras |
|---|---|---|
| `useEffect` + `fetch` direto | Zero dependências | Race conditions, duplicação, sem cache |
| Hook próprio com `AbortController` | Zero dependências; controle total | Reimplementar e testar cancelamento, obsolescência, retentativa e cache |
| **TanStack Query** | Cancelamento, deduplicação, cache, retentativa e `placeholderData` prontos; menos código para revisar | Dependência (~13 kB gzip); padrões precisam ser configurados de propósito; `QueryClient` novo por teste |
| Redux Toolkit / RTK Query | Robusto | Store global sem necessidade |

## Opções — filtros e página

| Opção | Prós | Contras |
|---|---|---|
| Estado local do React | Simples | Perde estado no reload; sem link compartilhável nem voltar/avançar |
| **Search params da URL** | Reload, compartilhamento e histórico funcionam; fonte de verdade única | Exige parse e normalização na leitura |
| Store global | — | Desnecessário para estado de uma única view |

## Decisão

**Estado do servidor com TanStack Query v5**, com padrões explícitos num único `QueryClient`:

| Opção | Valor | Motivo |
|---|---|---|
| `retry` | `false` | D-10: retentativa **somente manual**; nenhuma automática |
| `refetchOnWindowFocus` | `false` | Dataset estático; evitar requisições surpresa |
| `staleTime` | 5 min | Voltar a uma view ou página não refaz a requisição (NF-51) |
| `placeholderData` (lista) | `keepPreviousData` | CA-53: sem "piscar" entre páginas |

- Query keys centralizadas em `api/queryKeys.ts` (ex.: `['movies', { page, size, year, winner }]`).
- Retentativa manual via `refetch()` no botão "Try again", exibido só quando `ApiError.retryable` (rede, timeout, 408, 429, 5xx).
- O `signal` do TanStack Query é repassado ao `fetch` (cancelamento real).

**Filtros e página na URL** (`?page=&year=&winner=`), lidos por uma função pura `parseMovieListParams(searchParams)` que normaliza valores inválidos (CA-51). A página é 1-based na URL e convertida para índice 0 na API (D-03). Mudar filtro grava filtros + `page` removido numa única navegação (CA-49). O texto digitado no campo de ano é estado local até passar no debounce de 300 ms e na validação (D-05); entrada inválida não altera a URL, então a query e os resultados exibidos continuam os do último filtro aplicado.

Sem store global.

## Consequências

- (+) Cada painel vira um hook pequeno (`useYearsWithMultipleWinners()` etc.); a página de lista fica com lógica de dados num único `useMovies(params)`.
- (+) Race conditions e respostas obsoletas são resolvidas pela chave da query, não por código próprio.
- (−) Dependência a mais e conceitos a conhecer (stale, gc, placeholder).
- (−) Testes precisam de `QueryClient` isolado por teste.
- Reavaliar se o projeto ganhar escrita remota (mutations e invalidação).
