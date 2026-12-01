# Contratos da API

- **Status:** Aceito em 2026-11-30
- **Fontes:** OpenAPI `https://challenge.outsera.tech/v3/api-docs` (OpenAPI 3.1.0, "Golden Raspberry Awards API" v1); Swagger UI `https://challenge.outsera.tech/swagger-ui/index.html`; requisições GET reais.
- **Data da verificação:** 2026-11-30, ~19:08 UTC.
- **Como foi verificado:** o ambiente de nuvem do agente foi bloqueado (proxy 403 e `robots.txt`), então OpenAPI e chamadas foram feitos pelo navegador do computador da usuária, via `fetch` na origem da API e em uma origem externa (`https://example.com`). Somente leitura.
- **Credenciais:** a API é pública; nenhuma credencial foi necessária ou encontrada.
- Valores observados são amostras daquele momento e **não** são contrato: os testes usam fixtures próprias.

## 1. Endpoints

Base: `https://challenge.outsera.tech/api/movies`. Todos `GET`, resposta `application/json`.

| Endpoint | Parâmetros | 200 | Uso |
|---|---|---|---|
| `/api/movies` | `page` int32 **obrigatório**, `size` int32 **obrigatório**, `winner` boolean opcional, `year` int32 opcional | `PageMovieResponse` | Lista, paginação e filtros (RF-05) |
| `/api/movies/yearsWithMultipleWinners` | — | `{ years: [{ year, winnerCount }] }` | RF-04a |
| `/api/movies/studiosWithWinCount` | — | `{ studios: [{ name, winCount }] }` | RF-04b |
| `/api/movies/maxMinWinIntervalForProducers` | — | `{ min: [ProducerWithInterval], max: [ProducerWithInterval] }` | RF-04c |
| `/api/movies/winnersByYear` | `year` int32 **obrigatório** | `MovieResponse[]` | RF-04d |
| `/api/movies/{id}` | `id` int64 | `MovieResponse`; 404 se não existir | Não usado (fora de escopo) |

## 2. Schemas (OpenAPI)

```ts
MovieResponse        = { id: int64; year: int32; title: string; studios: string[]; producers: string[]; winner: boolean }
PageMovieResponse    = { content: MovieResponse[]; totalElements: int64; totalPages: int32; size: int32;
                         number: int32; numberOfElements: int32; first: boolean; last: boolean; empty: boolean;
                         sort: SortObject; pageable: PageableObject }
YearWithMultipleWinners = { year: int32; winnerCount: int64 }
StudioCountPerWin    = { name: string; winCount: int64 }
ProducerWithInterval = { producer: string; interval: int32; previousWin: int32; followingWin: int32 }
ApiErrorResponse     = { status: string /* ex.: "500 INTERNAL_SERVER_ERROR" */; timestamp: string /* "yyyy-MM-dd HH:mm" */; message: string }
```

O OpenAPI não marca propriedades como `required` nem declara nulabilidade. **Decisão (ADR-0004):** o cliente valida como obrigatórios apenas os campos que a UI consome e ignora os demais (`sort`, `pageable`).

## 3. Comportamento observado

### Paginação e filtros (`/api/movies`)

| Requisição | Resultado |
|---|---|
| `page=0&size=5` | 200; itens ordenados por `id` crescente. |
| `page=0&size=1000` | 200; 206 filmes, anos 1980–2019 (40 anos), 42 vencedores. |
| `winner=true&year=1980` | 200; 1 filme. Filtros combinam (AND). |
| `winner=true&year=1986` | 200; 2 filmes. |
| `winner=false` | 200; `totalElements` 164. |
| `year=1979` (sem dados) | 200; `content: []`, `empty: true`, `totalElements: 0`, `totalPages: 0`. |
| `page=999&size=15` | 200; `content: []`, `totalElements: 206`, `totalPages: 14`, `last: true`. |
| `size=100000` | 200; retorna tudo. **Não há limite de `size` no servidor.** |
| `sort=year,desc` | Ignorado; a ordem continua por `id`. |
| `winner=yes` | 200, tratado como `true`. Não depender disso: enviar só `true`/`false`. |
| sem `page` ou sem `size` | **400** `problem+json`: "Required parameter 'page' is not present." |
| `year=abc` | **400** `problem+json`: "Failed to convert 'year' with value: 'abc'". |
| `page=-1` | **500** `ApiErrorResponse`: "Page index must not be less than zero". |
| `size=0` | **500** `ApiErrorResponse`: "Page size must not be less than one". |

### Agregados

| Requisição | Resultado em 2026-11-30 |
|---|---|
| `yearsWithMultipleWinners` | 1986, 1990, 2015 (2 vencedores cada). |
| `studiosWithWinCount` | 28 estúdios, ordenados por `winCount` desc. Top 5: Columbia 7, Paramount 6, Warner Bros. 5, 20th Century Fox 4, MGM 3. Nenhum com 0. |
| `maxMinWinIntervalForProducers` | `min`: Joel Silver, 1 (1990→1991). `max`: Matthew Vaughn, 13 (2002→2015). |
| `winnersByYear?year=1990` | Array com 2 filmes. |
| `winnersByYear?year=2007` | Ano com indicados e **sem vencedor** (derivado da lista completa). |
| `winnersByYear?year=1900` | `[]`. |
| `winnersByYear` sem `year` / `year=abc` | 400 `problem+json`. |
| `/api/movies/999999` | 404 `ApiErrorResponse`. |

## 4. Formatos de erro

A API usa **dois formatos**:

1. **RFC 9457 `application/problem+json`** (400 de parâmetro ausente ou não convertível):
   `{ "type"?, "title": "Bad Request", "status": 400, "detail": "...", "instance": "/api/movies" }`
2. **`ApiErrorResponse` `application/json`** (404 e 500):
   `{ "status": "500 INTERNAL_SERVER_ERROR", "timestamp": "2026-11-30 19:08", "message": "..." }`

**Decisão (ADR-0004):** o cliente HTTP normaliza ambos (e falhas de rede, timeout e JSON/contrato inválido) num único `ApiError` com `kind` (`http` | `network` | `timeout` | `contract`), `status?` e `retryable` (verdadeiro só para rede, timeout, 408, 429 e 5xx — D-10). Cancelamento pelo chamador não vira `ApiError` (D-16). A UI nunca mostra `message`/`detail` crus da API.

## 5. Infraestrutura e limites

- Atrás de Cloudflare; sem `Cache-Control` nas respostas; `Vary: Origin, Access-Control-Request-Method, Access-Control-Request-Headers`.
- **CORS:** `fetch` a partir de `https://example.com` funcionou, inclusive com preflight (header customizado). `localhost` **não foi testado**; verificar no incremento 1. Os testes (unitários e E2E) não dependem disso, pois interceptam a API.
- Latência observada: ~50–130 ms por requisição.
- Nenhum rate limit observado ou documentado.

## 6. Regras do cliente

| Regra | Motivo |
|---|---|
| Nunca enviar `page < 0` nem `size < 1`; limitar `size` a no máximo 100 (a lista usa 15 — D-02). | O servidor responde 500 e não limita `size`. |
| Enviar `year` apenas se for inteiro de 4 dígitos. | 400 em valores não numéricos. |
| Enviar `winner` apenas como `true`/`false`; omitir para "todos". | Evitar coerções do servidor. |
| Validar toda resposta com schema na fronteira (Zod). | DV-01 prova que o documento não é confiável; dados externos chegam como `unknown`. |
| Timeout de **10 s** por requisição, com abort real da chamada; distinto de cancelamento por navegação/desmontagem (D-16). Implementado no incremento 2 (`src/api/httpClient.ts`). | Sem timeout, uma requisição pendurada mantém a UI em loading indefinidamente. |

## 7. Riscos

- Dados mutáveis: top 3, intervalos e anos podem mudar. Testes não dependem da API real.
- Divergência entre documento e comportamento (DV-01, 500 para entrada inválida).
- CORS e disponibilidade não têm garantia; a UI precisa de estados de erro com retentativa.
