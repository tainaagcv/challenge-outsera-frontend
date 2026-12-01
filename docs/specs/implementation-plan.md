# Plano de implementação

- **Status:** Aceito em 2026-11-30. Todos os ADRs (0001–0007) estão `Accepted`; o ADR-0008 (aceito no incremento 9) reúne as emendas feitas depois.
- **Estado atual:** incrementos 0 a 9 concluídos (API, shell, Dashboard, lista paginada, filtros, acessibilidade e responsividade, README e baseline, autorrevisão).

## Definition of Done comum a todo incremento

1. `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` (≥ 85% de linhas e branches, escopo em NF-32), `pnpm build` e `pnpm test:e2e` passam localmente e no CI (a partir do incremento 1).
2. Os critérios de aceite citados têm teste automatizado: unitário/componente e, quando o comportamento depende do navegador real, E2E.
3. Nenhum teste acessa a API real (MSW nos testes unitários; `page.route` com fixtures no E2E).
4. `docs/ai-usage.md` atualizado com objetivo, decisões, arquivos e comandos realmente executados com seus resultados.
5. Commits pequenos no padrão Conventional Commits, citando os CA.
6. Nenhuma dependência fora dos ADRs aceitos.

## Incrementos

| # | Incremento | Critérios | DoD específico / verificações |
|---|---|---|---|
| 0 | **Documentação SDD**: specs, ADRs, plano, `ai-usage.md`, README inicial | — | Specs, decisões D-01 a D-16 e ADRs 0001–0007 aceitos |
| 1 | **Base do projeto**: Vite + React + TS (`strict` + `noUncheckedIndexedAccess`), pnpm com lockfile e `packageManager`, ESLint (com regras de fronteira) + Prettier, Vitest + Testing Library + MSW + axe-core, cobertura v8 com `include`/exclusões de NF-32 e limite de 85%, Playwright com `webServer` no preview local, CI (GitHub Actions) com todas as etapas de D-15, `.nvmrc`, `.editorconfig` | CA-73, CA-76 (estrutura) | CI verde com 1 teste unitário e 1 E2E de fumaça (app carrega no preview); `pnpm install --frozen-lockfile` num clone limpo; configuração do Playwright sem caminhos absolutos. **Concluído** (commit `6b1b7c6`; CI verde no GitHub). O teste manual de CORS a partir de `localhost` passou para o incremento 2, quando o app passa a chamar a API |
| 2 | **Camada de API**: `httpClient` com **timeout de 10 s (D-16)**, `ApiError`, schemas Zod, funções por endpoint, fixtures compartilhadas com o E2E. Query keys ficam para o incremento 3, junto do primeiro `useQuery` (sem consumidor antes disso). **Concluído** (CORS em `localhost` confirmado; 39 testes; cobertura 100%) | CA-60 a **CA-64** | **Teste manual de CORS a partir de `localhost`** registrado; testes com fixtures de sucesso, `problem+json`, `ApiErrorResponse`, rede, payload inválido; **timeout comprovado** com handler MSW pendente + fake timers, verificando `request.signal.aborted` em 9 999 ms (`false`) e 10 000 ms (`true`); cancelamento pelo chamador não vira erro nem timeout (CA-64); tamanho do bundle registrado (adiado para o incremento 3: a camada ainda não entra no bundle) |
| 3 | **Shell da aplicação**: layout (barra superior + menu lateral), rotas `/`, `/movies`, 404, `QueryClientProvider` (`retry: false`, D-10), query keys; componentes `Panel`, `DataTable`, `QueryState` (retentativa manual só para erro recuperável) | CA-01 a CA-04, CA-10 a CA-13 | axe sem violações no shell; E2E de navegação pelo menu. **Concluído** (62 testes; cobertura 100%; bundle 106,79 kB gzip) |
| 4a | Painel **anos com múltiplos vencedores** | CA-20, CA-10 a CA-14 | — |
| 4b | Painel **top 3 estúdios** | CA-21 a CA-23 | Teste unitário de `selectTopStudios` com empate no 3º lugar (D-06) |
| 4c | Painel **intervalos de produtores** | CA-24, CA-25 | Fixture com múltiplos produtores (D-11) |
| 4d | Painel **vencedores por ano** | CA-26 a CA-29 | Contagem de requisições = 0 para entrada inválida (D-07); E2E da busca. **Incremento 4 concluído** (106 testes; cobertura 100%; bundle 136,18 kB gzip) |
| 5 | **Lista paginada**: tabela, `Pagination`, estado na URL (`parseMovieListParams`), `placeholderData` | CA-40 a CA-43, CA-50 a CA-54 | Teste de respostas fora de ordem; E2E de paginação e reload. CA-50: filtros da URL já são lidos e enviados à API; os campos que os exibem entram no incremento 6. **Concluído** (161 testes; cobertura 100%; bundle 137,48 kB gzip) |
| 6 | **Filtros**: ano (debounce 300 ms, validação, mantém último resultado aplicado) e vencedor; reset de página atômico | CA-44 a CA-49 | Fake timers (299 ms → 0 requisições; 300 ms → 1); entrada inválida mantém tabela e URL; E2E de filtros combinados na URL. **Concluído** (181 testes; cobertura 100%; bundle 138,05 kB gzip) |
| 7 | **Acessibilidade e responsividade** | CA-70 a CA-72 | axe em todos os estados; teclado; E2E sem rolagem horizontal em 768×1280 e 1280×800. Pendências anotadas na revisão do incremento 5: (a) ~~mensagem própria para página inexistente~~ — feito ("Page N does not exist."); (b) ~~mover o aviso "Updating…" para fora do contêiner com `aria-busy`~~ — feito no incremento 6 (`aria-busy` só no `<tbody>`) **Concluído** (187 testes; E2E 23; cobertura 100%; bundle 138,14 kB gzip) |
| 8 | **README final e publicação** | CA-74, CA-77 | Clone limpo seguindo só o README; repositório público (D-12); baseline de bundle e Lighthouse (NF-50). Sem deploy (decisão da usuária). **Concluído** (clone limpo OK; baseline em `docs/quality/performance-baseline.md`) |
| 9 | **Autorrevisão** com checklist de code review; revisão final dos ADRs | Todos | Limitações conhecidas no README (ex.: empate no top 3, D-06) **Concluído** em duas rodadas de autorrevisão (Interações 34 e 35 do registro de IA); emendas aos ADRs no ADR-0008; D-20. |

## Limitações conhecidas (para o README do incremento 9)

- **Timeout HTTP (D-16):** implementado no incremento 2 (CA-63, CA-64); não é mais trabalho futuro.
- **Erro ao trocar de página:** se a requisição da próxima página falhar, a paginação some (o erro substitui o conteúdo do `QueryState`) e o foco de quem estava num botão da paginação vai para o `<body>`.
- **Empate no top 3 (D-06):** um estúdio empatado com o 3º lugar pode ficar de fora.

## Dependências

`0 → 1 → 2 → 3 → {4a, 4b, 4c, 4d} → 5 → 6 → 7 → 8 → 9`. Os painéis 4a–4d são independentes entre si.
