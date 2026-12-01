# ADR-0006: Estratégia de testes e CI

> Emendado pelo [ADR-0008](0008-emendas-pos-aceitacao.md).

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** RF-06, CA-70, CA-73, CA-76, NF-31, NF-32, NF-45, D-13, D-14, D-15

## Contexto

O PDF pede "testes unitários de todas as funcionalidades". A API é externa e mutável. As funcionalidades são, em boa parte, comportamento de interface dependente de rede, URL e tamanho de tela.

## Opções

| Opção | Prós | Contras |
|---|---|---|
| Só testes de funções puras | Rápidos | Não cobrem o comportamento das telas |
| Funções puras + componentes com MSW | Testam o que o usuário vê; mock na fronteira HTTP | Não testam o navegador real (rotas no build, responsividade) |
| **+ E2E Playwright de fumaça, com API interceptada** | Navegador real, build de produção, determinístico | Mais configuração e tempo de CI |
| E2E contra a API real | Valida a integração de verdade | Instável e dependente de rede e dos dados atuais |

## Decisão

**Unidade e componente**
- Vitest + Testing Library + user-event + MSW + axe-core, em `jsdom`. O axe-core é chamado diretamente por um helper de teste (`src/test/accessibility.ts`), sem wrapper de matcher (alteração registrada na Interação 13 do `ai-usage.md`).
- Funções puras (`selectTopStudios`, `parseMovieListParams`, normalização de erros, schemas) testadas isoladamente.
- Componentes testados pelo comportamento observável: sucesso, vazio, erro, retentativa manual, validação, debounce, filtros, paginação, respostas fora de ordem, timeout e cancelamento.
- Fixtures em `src/test/fixtures`, derivadas dos payloads reais de 2026-11-30, incluindo os dois formatos de erro e um payload fora do contrato. Compartilhadas com o E2E.
- MSW com `onUnhandledRequest: 'error'`; `QueryClient` novo por teste.

**E2E (D-14)**
- Playwright em `e2e/`, configuração em `playwright.config.ts` com caminhos relativos ao repositório.
- `webServer` executa o build e o preview local (`pnpm build && pnpm preview --port 4173 --strictPort`); `baseURL` = `http://localhost:4173`.
- Toda chamada a `https://challenge.outsera.tech/api/**` é interceptada com `page.route` e respondida com as fixtures; requisição à API sem handler correspondente falha o teste. Nenhuma dependência de rede externa.
- Testes de fumaça: Dashboard com os 4 painéis, busca por ano, lista com paginação, filtros combinados na URL, reload preservando o estado e ausência de rolagem horizontal em 768×1280 e 1280×800 (CA-70).
- Acessibilidade no navegador real: o `axe-core` (já usado nos testes unitários) é injetado na página com `page.addScriptTag`, sem dependência nova; cobre o contraste, que o jsdom não calcula (NF-46). Teclado: ordem de foco e ativação por Enter/setas.
- Chromium no CI; Firefox e WebKit podem rodar localmente.

**Cobertura (D-15, NF-32)**
- Vitest v8, `include: ['src/**/*.{ts,tsx}']`, limite de **85% de linhas e de branches**; arquivos sem teste contam como 0%.
- Exclusões justificadas: arquivos `*.test.*`, `src/test/**` (infraestrutura de teste), `src/main.tsx` (montagem no DOM, coberta pelo E2E) e `*.d.ts` (só tipos). `e2e/` e configs ficam fora de `src`.

**CI (GitHub Actions, em push e pull request)**
`pnpm install --frozen-lockfile` → `pnpm lint` → `pnpm typecheck` → `pnpm test:coverage` → `pnpm build` → `pnpm exec playwright install --with-deps chromium` → `pnpm test:e2e`. Relatório do Playwright publicado como artefato em caso de falha.

## Consequências

- (+) Suítes determinísticas; o build de produção é exercitado em todo push.
- (+) Responsividade e roteamento real verificados automaticamente.
- (−) CI mais lento por causa da instalação do navegador e do build.
- (−) Se a API real mudar, os testes continuam verdes; a detecção fica para os schemas Zod em runtime.
