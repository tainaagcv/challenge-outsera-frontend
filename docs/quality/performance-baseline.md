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

## Relatórios brutos

Os JSON completos do Lighthouse ficaram fora do repositório (`lighthouse-reports/`, no `.gitignore`); este documento resume os números extraídos deles.
