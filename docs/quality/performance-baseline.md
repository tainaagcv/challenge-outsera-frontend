# Baseline de desempenho (NF-50)

- **Objetivo:** registrar o ponto de partida. Conforme o NF-50 e o RNF-06, **não há metas** nem alegação de ganho; mudanças futuras devem ser comparadas com este baseline no mesmo processo de medição.
- **Data:** 2026-11-30 (America/Sao_Paulo).
- **Código medido:** commit `7f74df9` (incremento 8), sem code splitting.

## Bundle de produção

Saída do `pnpm build` (Vite) no clone limpo do incremento 8:

| Arquivo | Tamanho | gzip |
|---|---:|---:|
| `dist/index.html` | 0,40 kB | 0,27 kB |
| `dist/assets/index-*.css` | 5,88 kB | 1,64 kB |
| `dist/assets/index-*.js` | 449,02 kB | 138,14 kB |

Um único chunk de JavaScript, compartilhado pelas duas rotas (React, React Router, TanStack Query, Zod e o código da aplicação).

## Lighthouse

**Como foi medido:** Lighthouse 13.5.0 no DevTools do Chrome 158 (macOS), janela anônima sem extensões, modo *Navigation*, sobre `pnpm build && pnpm preview` (`http://localhost:4173`). Throttling simulado pelos padrões do Lighthouse: Mobile com CPU 4× e rede lenta (RTT 150 ms, ~1,6 Mbps); Desktop sem lentidão de CPU (RTT 40 ms, ~10 Mbps). A emulação de tela foi feita pelo DevTools. **Uma execução por combinação** — números sujeitos à variação entre execuções. A aplicação consultou a **API real** durante a medição; a latência dela entra nos resultados.

### Pontuações

| Página | Dispositivo | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| `/` (Dashboard) | Mobile | 92 | 100 | 96 | 82 |
| `/` (Dashboard) | Desktop | 97 | 100 | 96 | 82 |
| `/movies` | Mobile | 99 | 100 | 96 | 82 |
| `/movies` | Desktop | 100 | 100 | 96 | 82 |

### Métricas

| Página | Dispositivo | FCP | LCP | TBT | CLS | Speed Index | Transferido |
|---|---|---:|---:|---:|---:|---:|---:|
| `/` | Mobile | 1,7 s | 1,7 s | 0 ms | 0,164 | 1,7 s | 139 KiB |
| `/` | Desktop | 0,4 s | 0,4 s | 0 ms | 0,101 | 0,4 s | 139 KiB |
| `/movies` | Mobile | 1,7 s | 1,7 s | 0 ms | 0,001 | 1,7 s | 138 KiB |
| `/movies` | Desktop | 0,4 s | 0,4 s | 0 ms | 0,009 | 0,4 s | 138 KiB |

## Achados registrados (sem correção neste incremento)

| Achado | Onde | Origem |
|---|---|---|
| **CLS do Dashboard** acima de 0,1 (0,164 Mobile; 0,101 Desktop). O deslocamento é do painel de intervalos de produtores (`<section>`), empurrado quando os painéis acima trocam "Loading…" pelas tabelas. Na lista, o CLS fica em 0,001–0,009. | `/` | Painéis sem altura reservada durante o carregamento |
| **Erro no console:** `GET /favicon.ico` 404 (Best Practices). | ambas | Não há favicon no projeto |
| **`robots.txt` inválido** (SEO): o `pnpm preview` devolve o `index.html` para `/robots.txt` por causa do fallback de rotas. | ambas | Não há `robots.txt`; SEO não é requisito |
| **Sem meta description** (SEO). | ambas | SEO não é requisito |

Correções desses itens, se desejadas, devem ser decididas e medidas contra este baseline.

## Correções após o baseline

Decididas pela usuária depois desta medição:

| Achado | Correção | Verificação |
|---|---|---|
| CLS do Dashboard | Painéis mostram um esqueleto de tabela (`TableSkeleton`, mesma estrutura e estilos do `DataTable`, oculto da árvore de acessibilidade) enquanto carregam; "Loading…" continua anunciado. Meta NF-52: CLS < 0,1. | E2E `e2e/layout-stability.spec.ts` (API com atraso de 400 ms, 412 px e 1280 px) e nova medição Lighthouse do Dashboard |
| `favicon.ico` 404 | `public/favicon.svg` e `<link rel="icon">` no `index.html`. | E2E em `e2e/smoke.spec.ts`: nenhuma mensagem de erro no console |

`robots.txt` e meta description não foram alterados nesta etapa (SEO não é requisito); veja "Correções de SEO" abaixo.

Depois, a usuária pediu também `React.lazy` na `/movies`, para o item "Reduza o JavaScript não usado" (economia estimada de 76–79 KiB).

## Medição depois das correções

Mesmo método da seção "Lighthouse" (Lighthouse 13.5.0, Chrome 158, janela anônima, `pnpm preview`, uma execução por combinação, API real). Build com esqueleto, favicon e `React.lazy` na `/movies`.

### Bundle

| Arquivo | Antes (gzip) | Depois (gzip) |
|---|---:|---:|
| JS inicial (`index-*.js`) | 138,14 kB | 137,83 kB |
| JS da lista (`MoviesPage-*.js`, só ao abrir `/movies`) | — | 2,10 kB |
| CSS inicial | 1,64 kB | 1,44 kB |
| CSS da lista (`MoviesPage-*.css`) | — | 0,48 kB |

### Lighthouse

| Página | Disp. | Perf. | Best Pr. | LCP | CLS | JS transferido | JS não usado (estimado) | Erros no console |
|---|---|---|---|---|---|---|---|---|
| `/` | Mobile | 92 → 99 | 96 → 100 | 1,7 → 1,7 s | 0,164 → 0 | 133,9 → 133,6 KiB | 79 → 77 KiB | 1 → 0 |
| `/` | Desktop | 97 → 100 | 96 → 100 | 0,4 → 0,4 s | 0,101 → 0 | 133,9 → 133,6 KiB | 76 → 75 KiB | 1 → 0 |
| `/movies` | Mobile | 99 → 98 | 96 → 100 | 1,7 → 2,0 s | 0,001 → 0,001 | 133,9 → 136,0 KiB (2 arquivos) | 77 → 73 KiB | 1 → 0 |
| `/movies` | Desktop | 100 → 100 | 96 → 100 | 0,4 → 0,4 s | 0,009 → 0,009 | 133,9 → 136,0 KiB (2 arquivos) | 77 → 73 KiB | 1 → 0 |

Accessibility continuou 100 e SEO 82 em todas as combinações.

### Leitura

- **CLS:** resolvido no Dashboard (0 em Mobile e Desktop), também confirmado pelo E2E `layout-stability` (NF-52).
- **Favicon:** sem erro no console; Best Practices 100.
- **`React.lazy` na `/movies`:** o JS inicial do Dashboard caiu cerca de 0,3 KiB transferido (0,48 kB gzip no build), e o "JS não usado" estimado variou 1–2 KiB — dentro da variação entre execuções. O restante (~75 KiB) é código das bibliotecas usadas pelas duas rotas, que o code splitting por rota não remove. Na `/movies` há uma requisição a mais (2,4 KiB), e o LCP Mobile foi de 1,7 s para 2,0 s numa única execução, o que pode ser variação ou o custo da requisição extra.

**Decisão:** a usuária decidiu **reverter o `React.lazy`**, porque a medição não mostrou ganho e a mudança acrescentava `Suspense`, um estado de carregamento e uma requisição extra. O build final volta a ter um único chunk de JavaScript; o esqueleto e o favicon permanecem.

## Relatórios brutos

Os JSON completos do Lighthouse ficaram fora do repositório (`lighthouse-reports/`, no `.gitignore`); este documento resume os números extraídos deles.

## Correções de SEO

SEO continua fora de escopo. Por decisão da usuária, só dois achados do Lighthouse foram corrigidos, por serem rápidos e sem efeito no restante da aplicação:

| Achado | Correção |
|---|---|
| `robots.txt` inválido (o preview devolvia o `index.html` por causa do fallback de rotas) | `public/robots.txt` liberando tudo (`User-agent: *` / `Allow: /`) |
| Sem meta description | `<meta name="description">` no `index.html`, em inglês, com uma frase sobre o app |

Open Graph, sitemap, canonical e demais itens de SEO não foram adicionados. Verificação automática: E2E em `e2e/smoke.spec.ts` (`robots.txt` como texto e meta description presente).

Resultado do Lighthouse depois dessas correções: **SEO 100** (82 antes), informado pela usuária. Os relatórios JSON desta medição não foram salvos em `lighthouse-reports/`, então as demais métricas não foram registradas aqui; os números da seção "Medição depois das correções" continuam sendo os de referência.

