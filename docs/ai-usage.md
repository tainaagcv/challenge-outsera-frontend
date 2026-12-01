# Registro de uso de IA

- **Agentes utilizados:**
  - Codex (ChatGPT) — 27/11/2026: engenharia de requisitos e avaliação de arquitetura.
  - Claude (Cowork, modelo Claude Opus 5.5) — a partir de 30/11/2026: investigação da API, especificação, ADRs, plano e implementação. Executa em ambiente de nuvem com acesso ao computador da usuária via app desktop.
- **Regras deste registro:** ordem cronológica; prompts na íntegra quando relevantes, resumidos nos demais casos; somente ações e comandos realmente executados, com seus resultados; nada inventado; nenhum segredo. Horários em America/Sao_Paulo (UTC−3), salvo indicação.

---

## 2026-11-27 — Interação 1 (Codex): engenharia de requisitos

**Prompt (íntegra):**

> Vamos desenvolver o desafio técnico presente no PDF localizado no diretório docs, utilizando Spec-Driven Development (SDD) e uma abordagem de desenvolvimento incremental.
>
> Nesta primeira etapa, quero trabalhar exclusivamente na engenharia de requisitos.
>
> Analise integralmente o documento, incluindo os anexos visuais, e:
>
> - Identifique os requisitos funcionais e não funcionais.
> - Atribua identificadores únicos aos requisitos (RF-001, RNF-001 etc.).
> - Defina critérios de aceite objetivos e verificáveis.
> - Analise os contratos da API e confronte a documentação com o comportamento real dos endpoints.
> - Identifique ambiguidades, inconsistências, restrições e edge cases.
> - Diferencie requisitos obrigatórios de possíveis melhorias.
> - Identifique os cenários de falha que precisam ser considerados.
> - Registre dúvidas e premissas que precisam de validação.
>
> Gere os seguintes documentos:
>
> - `docs/specs/requirements.md`
> - `docs/specs/acceptance-criteria.md`
> - `docs/specs/api-contracts.md`
>
> Como o desafio exige o registro das interações com inteligência artificial, mantenha um arquivo `docs/ai-usage.md` com o registro fiel dos prompts, decisões, ações executadas e resultados obtidos.
>
> Não defina a arquitetura, não escolha bibliotecas, não inicialize frameworks e não implemente código nesta etapa.
>
> As decisões arquiteturais serão definidas por mim após a validação dos requisitos.
>
> Ao finalizar, apresente um resumo dos documentos produzidos, das inconsistências encontradas e das decisões que dependem da minha aprovação.

**Conclusões do agente:** `winnersByYear` retorna lista, não objeto como no PDF; a API responde HTTP 500 para página negativa ou tamanho zero; há formatos diferentes de erro; os exemplos de paginação do PDF são ilustrativos. Pendências levantadas: interpretação de 768×1280, tamanho e comportamento da paginação, desempate do top 3, combinação e estado inicial dos filtros, estados vazios e falhas.

## 2026-11-27 — Interação 2 (Codex): decisões funcionais

**Decisões da usuária:**
- 768 px como largura mínima suportada; abaixo disso, preservar usabilidade sem layout mobile dedicado.
- 15 itens por página; paginação 1-based na interface, convertida para o índice 0 da API.
- Filtros de ano e vencedor combinados (AND), sem filtro inicial; mudar filtro volta à página 1 sem requisições intermediárias.
- Top 3 de estúdios: vitórias decrescentes, desempate alfabético.
- Painéis com estados independentes; falha em um não bloqueia os outros; retentativa para falhas recuperáveis (rede, timeout, 408, 429, 5xx), sem retry automático para os demais 4xx; mensagens sem detalhes internos da API ("No results found", "Unable to load data. Please try again", adaptadas ao contexto).
- Busca por ano no Dashboard por botão ou Enter, aceitando inteiro positivo de 4 dígitos; entrada inválida não gera requisição.
- Preservar todos os produtores empatados em mínimo e máximo, sem recalcular no cliente.
- Interface em inglês; anexos orientam a estrutura, sem pixel perfect.
- OpenAPI prevalece sobre o PDF em caso de divergência.
- Sem metas de performance antes de uma baseline; HTML semântico e teclado desde o início.

## 2026-11-27 — Interação 3 (Codex): avaliação de renderização

**Prompt (resumo):** comparar React + Vite (CSR), Next.js App Router com SSR e Next.js com static export, considerando renderização, infraestrutura, TTFB/LCP, bundle e hidratação, CORS, cache, testabilidade, manutenção e evolução. Hipótese da usuária: CSR basta (duas views, alta interatividade, API externa, sem SEO nem autenticação). Não presumir ganhos de performance sem evidência; verificar se a API aceita consumo direto pelo navegador.

**Conclusões do agente:** CSR é suficiente; SSR adicionaria runtime e fronteira servidor/cliente sem requisito que os justifique; static export não elimina a busca de dados no cliente. CORS verificado: GET e preflight com `Access-Control-Allow-Origin: *`.

**Decisão da usuária:** React + Vite com CSR, priorizando menor complexidade arquitetural e operacional, sem presumir ganhos de performance.

## 2026-11-27 — Interação 4 (Codex): arquitetura interna

**Decisões da usuária:**
- TypeScript strict; arquitetura por features com fronteiras `app` / `features` / `shared` (`shared` não depende das outras; features não acessam internals umas das outras).
- HTTP client agnóstico ao domínio, com cancelamento por `AbortSignal` e erros normalizados; dados externos tratados como `unknown` até validação.
- URL search params (`page`, `year`, `winner`) como fonte de verdade da listagem; `winner=false` distinto de ausência; debounce no ano e aplicação imediata do vencedor.
- Naquele momento: custom hooks com estado local, validação manual sem Zod, Tailwind CSS e componentes próprios. Esses três pontos foram reavaliados na Interação 7.

---

## 2026-11-30 — Interação 5 (Claude): descoberta, especificação e arquitetura

**Prompt (resumo):** atuar como Staff Engineer de front-end e desenvolver o desafio usando SDD, ADRs e registro de IA. Nesta etapa: ler o PDF inteiro (inclusive anexos), separar requisitos explícitos, decisões em aberto e recomendações; investigar a API e o OpenAPI antes de fixar contratos; comparar tecnologias sem assumir Angular só pelo texto do mockup; escrever ADRs `Proposed`; propor plano incremental e ambiente isolado. Não implementar.

**Ações e resultados:**

1. Leitura do PDF anexado ao projeto Claude: só o texto foi extraído; as imagens dos anexos não vieram nessa leitura.
2. `curl` para `https://challenge.outsera.tech/v3/api-docs` no ambiente de nuvem → `CONNECT tunnel failed, response 403` (proxy). WebFetch → bloqueado por `robots.txt`.
3. OpenAPI lido pelo navegador do app desktop no computador da usuária (`/v3/api-docs`, OpenAPI 3.1.0).
4. Requisições GET de leitura via `fetch` no navegador, a partir da origem da API, ~19:08 UTC: paginação, filtros, limites (`page=-1`, `size=0`, `size=100000`, `page=999`), parâmetros ausentes ou inválidos, os 4 endpoints agregados e `/api/movies/{id}` com id válido, inexistente e inválido. Resultados em `docs/specs/api-contracts.md`.
5. Lista completa (`size=1000`): 206 filmes, 1980–2019, 42 vencedores, 2007 sem vencedor, ordem por `id`, parâmetro `sort` ignorado.
6. CORS: `fetch` a partir de `https://example.com` (inclusive com header customizado, forçando preflight) → sucesso.
7. Nenhuma credencial necessária ou encontrada.

**Entrega:** resumo, requisitos, ambiguidades, resultado da API, comparação de stacks (recomendação: React + Vite + TS), rascunhos de ADRs, plano e proposta de diretório. Nenhum arquivo criado.

## 2026-11-30 — Interação 6 (Claude): anexos visuais

**Ação:** cópia local do PDF transferida para o ambiente de nuvem e páginas 5–6 renderizadas como imagem; descrição dos anexos em `docs/specs/requirements.md` §5. Confirmados: 15 linhas por página, colunas das tabelas, filtros no cabeçalho da lista, interface em inglês e título "Frontend Angular Test" nos mockups.

## 2026-11-30 — Interação 7 (Claude): reavaliação de decisões

**Decisões da usuária:**
- Manter React.
- Nome do diretório e repositório: `challenge-outsera-frontend`.
- Usar TanStack Query, após comparação de prós e contras com hooks próprios.
- Usar Zod, após comparação com validação manual (orientação do agente: a escolha só agrega se justificada em ADR, não por repertório).

**O que mudou em relação à Interação 4 e por quê:**

| Tema | Antes | Agora | Motivo |
|---|---|---|---|
| Estado do servidor | Custom hooks | TanStack Query (ADR-0003) | Cancelamento, descarte de respostas obsoletas, cache e retentativa prontos, em vez de reimplementar o mesmo ciclo em cada view |
| Validação | Guards manuais | Zod (ADR-0004) | Schema e tipo numa definição só, menos código e diagnóstico por campo; a divergência PDF × API mostra que a fronteira precisa de validação de qualquer forma |
| Estilos | Tailwind | CSS Modules (ADR-0005, decidido na Interação 11) | Escopo pequeno; suporte nativo do Vite |

Mantidos: React + Vite com CSR, fronteiras por feature, URL como estado da lista, `unknown` + validação na fronteira e as decisões funcionais da Interação 2 (registradas como decisões D-02 a D-11 em `docs/specs/requirements.md`).

**Ações:**
1. Pedido de acesso à pasta `~/Projects` para criar o diretório → negado pelo sistema de permissões.
2. Documentos do incremento 0 escritos no ambiente de nuvem e enviados à usuária num zip para revisão: `docs/specs/*` (5 arquivos), `docs/adr/0001` a `0007` (todos `Proposed`) e este registro.

## 2026-11-30 — Interação 8 (Claude): criação do repositório

**Ação da usuária:** criou `~/Projects/challenge-outsera-frontend` e conectou a pasta à sessão.

**Ações do agente:**
1. Conferido que a pasta estava vazia e fora de qualquer repositório git.
2. Os 13 documentos do incremento 0 gravados em `docs/`.
3. `git init -b main` → "Initialized empty Git repository" (shell local do app; git 2.34.1).
4. Criados `.gitignore` e `README.md` inicial (só links para a documentação).
5. Verificado que o shell local não tem `user.name`/`user.email` configurados no git. Nenhum commit feito.

## 2026-11-30 — Interação 9 (Claude): organização deste registro

**Pedido da usuária:** reunir neste registro, em ordem cronológica, as interações com o Codex sobre requisitos e arquitetura, para mostrar a origem do raciocínio.
**Ações:** transcrição compartilhada da sessão do Codex lida pelo navegador do app desktop; interações 1 a 4 resumidas a partir dela; tabela de mudanças incluída na Interação 7.

## 2026-11-30 — Interação 10 (Claude): fechamento das decisões e aceite

**Prompt (resumo):** corrigir os documentos e aceitar:
- D-01 a D-15 devem deixar claro o que foi decidido, sem "em aberto" onde já há decisão, com status, justificativa e consequências.
- D-05: filtro de ano da lista aplicado após debounce de 300 ms; entrada inválida não gera requisição, mostra validação e mantém os resultados do último filtro aplicado; diferenciar debounce de timeout HTTP.
- D-10: retentativa somente manual para falhas recuperáveis (rede, timeout, 408, 429, 5xx); sem retry automático.
- Timeout HTTP de 10 s: a aplicação deve impor o prazo, cancelar a chamada ao expirar e distinguir timeout de cancelamento por navegação/desmontagem; um teste que só injeta um erro chamado `TimeoutError` não comprova o timeout. Sem código de aplicação ainda, registrar como trabalho futuro nos critérios e no plano.
- D-12: repositório público; deploy opcional.
- D-13: pnpm, com lockfile.
- D-14: suíte Playwright portátil com E2E de fumaça no CI, iniciando o preview local do build e interceptando a API com fixtures, sem rede nem API real e sem caminhos absolutos.
- D-15: CI com cobertura mínima de 85% de linhas e branches, escopo de arquivos explícito e exclusões justificadas; CI com lint, typecheck, testes com cobertura, build e E2E.
- Reavaliar o contexto de decisões anteriores em vez de copiá-las; manter as que fazem sentido e atualizar as que não correspondem ao projeto aprovado.

**Ações:**
1. `docs/specs/requirements.md`: seção 7 reescrita como "Decisões complementares" (D-01 a D-16, todas aceitas, com justificativa e consequências); D-16 criada para o timeout HTTP.
2. `docs/specs/acceptance-criteria.md`: CA-13 (retentativa só manual), CA-44/CA-46 (debounce de 300 ms; entrada inválida mantém resultados e URL), CA-63 reescrito e CA-64 criado (timeout real e cancelamento, marcados como pendentes), CA-70 (E2E), CA-73 (etapas do CI e 85%), CA-76 (E2E portátil) e CA-77 (repositório público).
3. `docs/specs/non-functional-requirements.md`: NF-30, NF-31 e NF-32 (escopo e exclusões da cobertura).
4. `docs/specs/api-contracts.md`: regras do cliente passam de proposta a decisão; timeout de 10 s com implementação pendente.
5. `docs/specs/implementation-plan.md`: reescrito com pnpm, Playwright e CI no incremento 1, timeout no incremento 2 e seção de trabalho futuro.
6. ADRs 0001, 0002, 0003, 0004, 0006 e 0007 → `Accepted`. ADR-0003: `retry: false`. ADR-0004: desenho do timeout e distinção de cancelamento. ADR-0006 reescrito (E2E, cobertura e CI). **ADR-0005 (estilos) permanece `Proposed`**: não houve decisão sobre CSS Modules × Tailwind.
7. Reavaliação de decisões anteriores: mantidas as decisões funcionais (Interação 2) e as fronteiras (Interação 4); atualizadas a retentativa (proposta de "1 automática + manual" da Interação 5 → só manual), o gerenciador de pacotes (npm → pnpm) e o E2E (opcional → obrigatório no CI).
8. `README.md`: status atualizado.

## 2026-11-30 — Interação 11 (Claude): estilos

**Decisão da usuária:** CSS Modules, com tokens CSS globais e componentes HTML semânticos. Justificativa: duas views, tabelas, filtros e alguns estados visuais; escopo pequeno; o Vite suporta CSS Modules nativamente.
**Arquivos alterados:** `docs/adr/0005-estilos-e-componentes.md` (→ `Accepted`), `docs/specs/implementation-plan.md`, `README.md`, este registro.

## 2026-11-30 — Interação 12 (Claude): primeiro commit

**Pedido da usuária:** fazer o commit do incremento 0 com a identidade git informada por ela.
**Ações:**
1. Identidade configurada só neste repositório (`git config user.name` / `user.email`).
2. Permissão de exclusão concedida pela usuária para a pasta do projeto (necessária para o git remover seus arquivos de trava).
3. `git add -A` e `git commit -m "docs: SDD specs, ADRs 0001-0007 and AI usage log (increment 0)"`.

**Resultado:** commit `8a0254b` na branch `main` (15 arquivos).

## 2026-11-30 — Interação 13 (Claude): incremento 1 — base do projeto

**Pedido da usuária:** "autorizo o incremento 1".

**Bloqueio de rede:** o registro do npm não estava acessível em nenhum dos ambientes do agente:
- nuvem: `npm view vite version` → `getaddrinfo ENOTFOUND registry.npmjs.org`; via proxy → 403;
- shell local do app: `npm view pnpm version` → 403 (host fora da lista de domínios permitidos).

**Decisão da usuária:** o agente escreve os arquivos; a usuária roda instalação e verificações no próprio terminal e repassa a saída.

**Arquivos criados pelo agente:**
- Configuração: `package.json` (scripts e `engines`, sem dependências), `.nvmrc`, `.editorconfig`, `.prettierrc.json`, `.prettierignore`, `index.html`, `tsconfig.json`, `tsconfig.app.json` (`strict` + `noUncheckedIndexedAccess`), `tsconfig.node.json`, `vite.config.ts` (Vitest, cobertura com escopo de NF-32 e limite de 85%), `eslint.config.js` (regras de fronteira do ADR-0002 via `no-restricted-imports`), `playwright.config.ts` (preview local na porta 4173).
- Código mínimo: `src/main.tsx`, `src/app/App.tsx`.
- Testes: `src/app/App.test.tsx` (título e acessibilidade), `src/test/setup.ts` e `src/test/server.ts` (MSW com `onUnhandledRequest: 'error'`), `src/test/server.test.ts` (requisição sem handler falha; handlers são resetados), `src/test/accessibility.ts` (axe-core).
- E2E: `e2e/test.ts` (fixture automática que bloqueia e reprova qualquer requisição fora do preview local), `e2e/smoke.spec.ts`.
- CI: `.github/workflows/ci.yml` (install com `--frozen-lockfile`, lint, typecheck, cobertura, build, E2E; relatório do Playwright como artefato em falha).
- `README.md` com pré-requisitos e comandos; `.gitignore` com saídas do Playwright.

**Alteração proposta pelo agente, a confirmar pela usuária:** axe-core chamado diretamente em vez de `vitest-axe` (evita depender de um wrapper de matcher; o resultado verificado é o mesmo). ADR-0006 e NF-45 atualizados.

**Execução 1 (usuária, terminal do Mac; saída em `verify-inc1.log`):** Node v26.13.1, pnpm 12.23.0. Versões instaladas por `pnpm add` sem restrição: React 19.3, Vite 8.4, Vitest 5.1.2, TypeScript 7.0.2, ESLint 10.16, typescript-eslint 8.74, MSW 3.0.8, Playwright 1.65.
- `pnpm lint` → falhou: "typescript-eslint does not support TS 7.0".
- `pnpm typecheck` e `pnpm build` → falharam: `onUnhandledRequest` não existe nas opções de `server.listen()` do MSW 3.
- `pnpm test:coverage` → 3 de 5 testes passaram. Os 2 testes de `src/test/server.test.ts` que exigem falha para requisição sem handler **falharam porque a requisição chegou à API real** (HTTP 200): a opção inválida fez o MSW cair no padrão `warn`. Os testes de infraestrutura detectaram o problema que deviam detectar.
- `pnpm test:e2e` → não iniciou (o build do `webServer` falhou).
- Aviso do jsdom: `HTMLCanvasElement.getContext()` não implementado, disparado pela regra `color-contrast` do axe.

**Correções:**
1. `src/test/setup.ts`: `onUnhandledFrame: 'error'` (nome da opção no MSW 3, conferido em `msw/lib/_chunks/shared-options.d.ts`).
2. `src/test/accessibility.ts`: regra `color-contrast` desativada no jsdom, que não renderiza; contraste (NF-46) fica para o navegador real.
3. TypeScript fixado na linha 6 (`pnpm add -D typescript@^6`), compatível com typescript-eslint.

**Execução 2 (usuária, após `pnpm add -D typescript@^6` → 6.0.3):**
- `pnpm lint` → 1 erro: `@typescript-eslint/no-invalid-void-type` em `e2e/test.ts` (tipo `void` na fixture).
- `pnpm typecheck` → passou.
- `pnpm test:coverage` → 5/5 testes passaram; requisições sem handler agora são bloqueadas pelo MSW (`[MSW] Error`); cobertura 100% (único arquivo no escopo: `App.tsx`).
- `pnpm build` → passou (JS 219,14 kB; 68,54 kB gzip).
- `pnpm test:e2e` → 1/1 passou (Chromium, preview local).

**Correções e verificações do agente (shell local do app, usando os `node_modules` instalados pela usuária):**
1. `e2e/test.ts`: tipo da fixture `void` → `undefined`.
2. `prettier --write src/app/App.test.tsx` (o Prettier apontou formatação).
3. `eslint .` → exit 0; `prettier --check .` → exit 0; `tsc -b` → exit 0. (Vitest não roda nesse shell: os binários nativos instalados são do macOS.)
4. Prova das regras de fronteira (ADR-0002): arquivos temporários com imports proibidos em `src/api`, `src/features/dashboard` e `src/shared` → `eslint` acusou os 5 imports proibidos (React e `app` em `api/`; `movies` e `app` em `dashboard/`; `api` em `shared/`). Arquivos temporários removidos em seguida.

**Execução 3 (usuária, suíte completa):** Node v26.13.1, pnpm 12.23.0. `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` (5/5; cobertura 100% de linhas e branches), `pnpm build` (68,54 kB gzip) e `pnpm test:e2e` (1/1) passaram, conferido pelo agente no log. Log temporário `verify-inc1.log` removido antes do commit.

**Pendências deste incremento:** confirmar a troca de `vitest-axe` por axe-core direto (ADR-0006); teste manual de CORS a partir de `localhost` (fica para o incremento 2, quando houver chamada à API); primeira execução do CI depende de publicar o repositório no GitHub.

## 2026-11-30 — Interação 14 (Claude): publicação e alinhamento da documentação

**Informado pela usuária:**
- Push feito para `github.com/tainaagcv/challenge-outsera-frontend`. O agente verificou no shell local que `main` estava sincronizada com `origin/main`; ao abrir o repositório num navegador sem login, o GitHub respondeu 404 (repositório privado) e a usuária o tornou público (D-12).
- O workflow de CI rodou sem erros no GitHub (resultado informado pela usuária; o agente não tem acesso à API do GitHub nesta sessão).
- Confirmada a troca de `vitest-axe` por axe-core direto (ADR-0006).

**Inconsistência apontada pela usuária:** CA-71 e o plano (incremento 1) ainda citavam `vitest-axe`.
**Correções:** `docs/specs/acceptance-criteria.md` (CA-71 → axe-core) e `docs/specs/implementation-plan.md` (incremento 1 com axe-core e marcado como concluído; teste manual de CORS movido para o incremento 2). Busca por `vitest-axe` no repositório: restam apenas menções históricas neste registro.

## 2026-11-30 — Interação 15 (Claude): incremento 2 — camada de API

**Pedido da usuária:** "Pode seguir para o incremento 2".

**Arquivos criados:**
- `src/api/config.ts`: URL base, `REQUEST_TIMEOUT_MS = 10_000` (D-16), `MAX_PAGE_SIZE = 100`.
- `src/api/ApiError.ts`: `ApiError` com `kind` (`http` | `network` | `timeout` | `contract`), `status`, `detail` (só diagnóstico) e `retryable` (rede, timeout, 408, 429, 5xx — D-10).
- `src/api/schemas.ts`: schemas Zod das respostas (só os campos usados pela interface), dos dois formatos de erro da API e dos parâmetros da lista; tipos via `z.infer`.
- `src/api/httpClient.ts`: `getJson` com timeout por `AbortController` + `setTimeout`, combinado com o sinal do chamador via `AbortSignal.any`; cancelamento pelo chamador relança o erro original; timeout, rede, HTTP e JSON inválido viram `ApiError`.
- `src/api/moviesApi.ts`: uma função por endpoint; parâmetros validados antes do envio (CA-62); respostas validadas por schema (CA-60).
- `src/test/fixtures/api.ts`: fixtures derivadas das respostas reais de 2026-11-30, incluindo os dois formatos de erro.
- Testes: `src/api/httpClient.test.ts` (formatos de erro, retentabilidade por status, rede, JSON inválido, timeout real com `request.signal` não abortado em 9 999 ms e abortado em 10 000 ms, timer liberado, cancelamento pelo chamador sem `ApiError`) e `src/api/moviesApi.test.ts` (URLs e parâmetros, `winner=false` × ausente, parâmetros inválidos sem requisição, violação de contrato, `winnersByYear` como array e rejeição do formato de objeto do PDF).

**Ajuste no plano:** query keys movidas para o incremento 3, junto do primeiro consumidor.

**Dependência nova:** `zod` (ADR-0004), a instalar pela usuária (registro do npm bloqueado nos ambientes do agente).

**Execução 1 (usuária):** `pnpm add zod`. O teste "cancellation by the caller (CA-64)" falhou: `vi.getTimerCount()` era 2, esperado 0 (`src/api/httpClient.test.ts:188`). Os demais testes, inclusive o de timeout real de 10 s, não foram reportados com falha.
**Causa:** `vi.getTimerCount()` conta todos os timers falsos, inclusive os que o MSW mantém enquanto o handler está pendente; a asserção media mais do que o timer do `getJson`.
**Correção:** a verificação passou a acompanhar só o timer de 10 s criado pelo `getJson` (`vi.spyOn` em `setTimeout`/`clearTimeout`) e a exigir que esse timer específico seja limpo, tanto no sucesso quanto no cancelamento.

**Teste manual de CORS (usuária):** `pnpm dev`, `http://localhost:5173`, no console `await fetch('https://challenge.outsera.tech/api/movies/yearsWithMultipleWinners').then(r => r.status)` → CORS liberado para `localhost` (informado pela usuária).

**Verificação do agente (shell local, `node_modules` da usuária):** `tsc -b` acusou `TS2345` em `src/api/moviesApi.test.ts` (corpo `unknown` passado a `HttpResponse.json`); corrigido tipando o corpo com `Parameters<typeof HttpResponse.json>[0]`. Depois: `tsc -b`, `eslint .` e `prettier --check .` → exit 0.

**Execução 2 (usuária, suíte completa; conferida pelo agente em `verify-inc2.log`):** `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` (39/39 testes em 4 arquivos; 100% de linhas, branches, funções e statements em `src/api` e `src/app`), `pnpm build` e `pnpm test:e2e` (1/1) passaram. O bundle (68,54 kB gzip) não mudou: a camada de API ainda não é importada pela aplicação; o impacto do Zod será medido no incremento 3. Log temporário removido antes do commit.

## 2026-11-30 — Interação 16 (Claude): incremento 3 — shell da aplicação

**Pedido da usuária:** seguir para o incremento 3 ("Sim").

**Arquivos criados ou alterados:**
- Estilos (ADR-0005): `src/styles/tokens.css` (cores, espaçamentos, raio, fonte), `src/styles/global.css` (reset mínimo, foco visível, `.visually-hidden`).
- App: `src/app/App.tsx` (providers; recebe o router de fora para os testes usarem memory router), `src/app/routes.ts` (`/`, `/movies`, `*`), `src/app/AppLayout.tsx` + CSS Module (barra superior, menu lateral com `NavLink`/`aria-current`, link "Skip to content"; abaixo de 768 px o menu sobe — D-09), `src/app/NotFoundPage.tsx`, `src/app/queryClient.ts` (`retry: false`, `refetchOnWindowFocus: false`, `staleTime` 5 min — ADR-0003), `src/main.tsx` (browser router e CSS global).
- Páginas provisórias: `src/features/dashboard/DashboardPage.tsx` e `src/features/movies/MoviesPage.tsx` (só o título; conteúdo nos incrementos 4 e 5).
- API: `src/api/queryKeys.ts`; `isRetryableError` em `src/api/ApiError.ts` (decide se a interface mostra "Try again").
- Componentes compartilhados: `src/shared/ui/Panel.tsx`, `DataTable.tsx` (tabela com `caption`, `th scope="col"` e rolagem horizontal interna), `QueryState.tsx` (carregando, vazio, erro com retentativa opcional) e respectivos CSS Modules.
- Testes: `src/app/App.test.tsx` (rotas, menu, `aria-current`, 404, skip link, axe), `src/app/queryClient.test.ts`, `src/api/queryKeys.test.ts`, testes de `Panel`, `DataTable` e `QueryState`, `isRetryableError`; `src/test/renderApp.tsx` (helper).
- E2E: `e2e/navigation.spec.ts` (menu e `aria-current`, deep link + reload no build, 404); `e2e/smoke.spec.ts` ajustado ao novo layout.

**Dependências novas:** `react-router` (ADR-0001) e `@tanstack/react-query` (ADR-0003), a instalar pela usuária.

**Verificação do agente (shell local):** `eslint .` e `prettier --check .` → exit 0. Typecheck e testes dependem das dependências novas.

**Execução 1 (usuária; `verify-inc3.log` conferido pelo agente):** `pnpm add react-router @tanstack/react-query` (8.5.3 e 5.108.4). Lint, typecheck, 57/57 testes em 9 arquivos (cobertura 100%), build (JS 106,79 kB gzip; CSS 0,94 kB gzip) e E2E 4/4 passaram.

**Revisão de código da usuária — dois achados:**
1. `src/api/httpClient.ts`: `readErrorDetail` engolia qualquer rejeição de `response.json()`. Se o sinal do chamador ou o timeout abortasse a leitura do corpo de uma resposta não-2xx, a função devolvia `undefined`, `getJson` lançava `ApiError` HTTP e `classifyFailure` o devolvia antes de classificar timeout/cancelamento.
2. `src/shared/ui/DataTable.tsx`: o contêiner com rolagem horizontal não era alcançável pelo teclado.

**Correções:**
1. Nova função `readBody(response, signal)`: lê o corpo como texto e rejeita com o motivo do abort se o sinal disparar durante a leitura (não depende de o runtime ligar o sinal do fetch ao corpo). Usada no corpo de sucesso e no de erro. `readErrorDetail` só tolera falha de interpretação (JSON inválido ou formato desconhecido); falhas de leitura propagam para `classifyFailure`.
   Testes novos com corpo que nunca termina (stream com `highWaterMark: 0`, confirmando que a leitura começou): respostas 500 e 200 viram `timeout` (não `http`) aos 10 s; abort do chamador durante a leitura de um corpo de erro propaga `AbortError`.
2. Contêiner de rolagem com `role="region"`, nome vindo da `caption` (`aria-labelledby`) e `tabIndex={0}`. Testes novos: o contêiner recebe foco por Tab e axe sem violações.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 2 (usuária):** 62/62 testes, build e E2E 4/4 passaram; cobertura de linhas e branches 100%, mas funções 97,29%. O `lcov.info` mostrou que o `onAbort` de `readBody` nunca executou: nos testes, a leitura do corpo já era rejeitada pelo próprio `fetch` ao abortar o sinal (comportamento previsto na especificação do Fetch), e a proteção extra não era exercitada.
**Ajuste:** `readBody` removida por ser redundante e não testável; `readJson` e `readErrorDetail` voltam a usar `response.text()` diretamente, e a correção essencial permanece: só a interpretação do corpo de erro é tolerante, falhas de leitura propagam para `classifyFailure`. Os testes de corpo travado (timeout em 500 e 200; abort do chamador em corpo de erro) continuam cobrindo o comportamento.

**Execução 3 (usuária; conferida pelo agente em `verify-inc3.log`):** lint, typecheck, 62/62 testes em 9 arquivos (cobertura 100% de statements, branches, funções e linhas), build (JS 106,79 kB gzip; CSS 0,94 kB gzip) e E2E 4/4 passaram. Log temporário removido antes do commit.

## 2026-11-30 — Interação 17 (Claude): incremento 4 — painéis do Dashboard

**Pedido da usuária:** seguir para o incremento 4 ("Sim").

**Arquivos criados ou alterados:**
- `src/features/dashboard/dashboardQueries.ts`: um `useQuery` por endpoint; `useWinnersByYear` só habilitado após submissão válida.
- `src/features/dashboard/retry.ts`: `retryHandler` (botão "Try again" só para falha recuperável).
- 4a `YearsWithMultipleWinnersPanel.tsx`; 4b `TopStudiosPanel.tsx` + `selectTopStudios.ts` (D-06); 4c `ProducerIntervalsPanel.tsx` (D-11, mensagem própria para lado vazio); 4d `WinnersByYearPanel.tsx` + `yearInput.ts` (D-07: regex `^[1-9]\d{3}$`, submissão por botão ou Enter, validação com `aria-invalid`/`aria-describedby`, dica neutra antes da primeira busca).
- `DashboardPage.tsx` + CSS Module (grade 1 coluna; 2×2 a partir de 1024 px — NF-02).
- `src/shared/ui/QueryState.tsx`: "Please try again." só é acrescentado quando há retentativa (evita pedir nova tentativa sem botão).
- Nomes das tabelas diferentes dos títulos dos painéis, para não haver duas regiões com o mesmo nome (regra `landmark-unique` do axe).
- Testes: um arquivo por painel, `selectTopStudios.test.ts`, `yearInput.test.ts`, `DashboardPage.test.tsx` (4 painéis, falha isolada — CA-14, axe); `src/test/apiHandlers.ts` (respostas padrão do Dashboard); `App.test.tsx` passa a registrar esses handlers.
- E2E: `e2e/api.ts` (`mockDashboardApi` com `page.route` e fixtures), `e2e/dashboard.spec.ts` (4 painéis com dados; busca 1990); `navigation` e `smoke` passam a mockar a API do Dashboard.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 1 (usuária; `verify-inc4.log` conferido pelo agente):** lint, typecheck, 104/104 testes em 16 arquivos, build (JS 136,16 kB gzip — +29,4 kB com TanStack Query em uso e Zod; CSS 1,36 kB gzip) e E2E 6/6 passaram. Cobertura: 100% de linhas, statements e funções; 98,73% de branches — o `lcov.info` apontou o `year ?? 0` de `useWinnersByYear`, nunca executado com `null` porque a consulta ficava desabilitada.

**Pedido da usuária:** no "Search by year", deixar o campo em branco deve resetar a busca.

**Alterações:**
1. `WinnersByYearPanel.tsx`: apagar o texto ou submeter o campo vazio reseta a busca (sem resultados, sem mensagem de validação, volta à dica inicial, sem requisição). Campo vazio deixa de ser entrada inválida.
2. `dashboardQueries.ts`: `useWinnersByYear` usa `skipToken` do TanStack Query em vez de `enabled` + ano fictício `0`; `movieQueryKeys.winnersByYear` aceita `null`. Remove o branch não exercitado.
3. Testes: reset ao apagar após uma busca (1 requisição só), reset limpando validação, submissão em branco sem validação nem requisição; `''` saiu da lista de entradas inválidas.
4. Docs: D-07 (decisão da usuária registrada), CA-27 e CA-29.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 2 (usuária; conferida pelo agente em `verify-inc4.log`):** lint, typecheck, 106/106 testes em 16 arquivos (cobertura 100% em statements, branches, funções e linhas), build (JS 136,18 kB gzip) e E2E 6/6 passaram. Log temporário removido.

**Versionamento:** o incremento foi dividido em 5 commits (base compartilhada, 4a, 4b, 4c e 4d). Antes de cada commit intermediário o agente executou `eslint .` e `tsc -b` no shell local com o estado daquele commit; a suíte completa foi executada pela usuária sobre o estado final.

## 2026-11-30 — Interação 18 (Claude): política de retentativa compartilhada

**Contexto:** `retryHandler` estava em `src/features/dashboard/retry.ts`, mas a lista de filmes (incremento 5) também precisa dele, e uma feature não importa outra (ADR-0002). O agente propôs movê-lo para `src/api/`, já que não depende de React e só decide, a partir do `ApiError`, se a interface oferece "Try again".

**Pedido da usuária:** mover para `src/api/retry.ts`, atualizar os imports, criar `src/api/retry.test.ts`, incluir a política de retentativa na descrição de `api/` no ADR-0002, registrar, rodar ESLint, Prettier e `tsc` e fazer o commit.

**Ações:**
1. `git mv src/features/dashboard/retry.ts src/api/retry.ts`; import interno ajustado para `./ApiError`; imports atualizados em `YearsWithMultipleWinnersPanel.tsx`, `TopStudiosPanel.tsx`, `ProducerIntervalsPanel.tsx` e `WinnersByYearPanel.tsx`.
2. `src/api/retry.test.ts`: `ApiError` recuperável (503) → função que chama `refetch` (e só ao ser invocada); `ApiError` não recuperável (404) → `undefined`; erro que não é `ApiError` → `undefined`.
3. `docs/adr/0002-fronteiras-da-aplicacao.md`: `api/` passa a incluir "política de retentativa (D-10)".
4. Verificação no shell local: `eslint .` → exit 0; `prettier --check .` → exit 0; `tsc -b` → exit 0. A suíte Vitest não roda nesse shell (binários nativos do macOS); `retry.test.ts` será executado na próxima execução completa da usuária e no CI.

## 2026-11-30 — Interação 19 (Claude): incremento 5 — lista paginada

**Pedido da usuária:** "continua a implementação do incremento 5".

**Arquivos criados ou alterados:**
- `src/shared/yearInput.ts` (+ teste): movido de `features/dashboard` com `git mv`, porque a lista também precisa validar o ano da URL (D-05) e uma feature não importa outra.
- `src/features/movies/movieListParams.ts`: `parseMovieListParams` (página inteira ≥ 1, ano de 4 dígitos, `winner` só `true`/`false`; o resto é descartado — CA-51), `toSearchParams` (forma canônica, página 1 omitida) e `toApiParams` (página 0-based, `size` 15 — D-02, D-03).
- `src/features/movies/useMovieListParams.ts`: URL como fonte de verdade; URL não canônica é corrigida com `replace` (sem histórico redundante).
- `src/features/movies/moviesQueries.ts`: `useMoviesPage` com `placeholderData: keepPreviousData` (CA-53).
- `src/features/movies/MoviesPage.tsx` + CSS Module: tabela ID, Year, Title, Winner? (Yes/No); legenda descreve a página exibida (`data.number + 1`), inclusive durante o carregamento; aviso "Updating…" com `aria-busy`; estado vazio com "Go to the first page" para página além do fim (CA-52); erro com retentativa (D-10).
- `src/shared/ui/Pagination.tsx` + CSS Module: primeira, anterior, até 5 números, próxima, última; `aria-current`; botões desabilitados nos extremos (CA-43).
- Fixtures: `buildMoviesPage` em `src/test/fixtures/api.ts` (gera qualquer página no formato da API), `moviesListHandler` em `src/test/apiHandlers.ts`, `mockMoviesListApi` em `e2e/api.ts`.
- Testes: `movieListParams.test.ts`, `Pagination.test.tsx`, `MoviesPage.test.tsx` (CA-40 a CA-43, CA-50 a CA-54, erro, axe); `App.test.tsx` registra o handler da lista.
- E2E: `e2e/movies.spec.ts` (paginação na URL, reload, voltar/avançar, normalização de URL inválida); `navigation.spec.ts` mocka a lista.

**Observação:** CA-50 está parcialmente atendido — os filtros da URL já são lidos e enviados à API; os campos que exibem esses valores entram no incremento 6.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 1 (usuária; `verify-inc5.log` conferido pelo agente antes de apagá-lo):** 157/157 testes em 20 arquivos (cobertura 100%), build (JS 137,41 kB gzip) e E2E 9/9 passaram.

## 2026-11-30 — Interação 20 (Claude): revisão do incremento 5 pela usuária

**Pedido da usuária (resumo):** antes do commit, (1) a paginação deve usar só o que veio da API (página atual, `first`, `last`), porque durante o carregamento a tabela mostrava uma página e a paginação marcava outra, e o botão da página atual deve ficar desabilitado — registrar como D-17; (2) limitar o parser de página a 2147483647 e tratar valores acima como página 1, com teste; (3) atualizar o ADR-0002 explicando que `shared/` também guarda funções puras usadas pelas duas features; (4) anotar no plano, para o incremento 7, uma mensagem própria para página inexistente e o "Updating…" fora do contêiner com `aria-busy`; (5) ordenar os imports do `retry` nos painéis, apagar `verify-inc5.log` e ignorar `verify-*.log`; (6) rodar todas as verificações e separar em commits (move do `yearInput`, parser, paginação, lista, documentação); perguntar antes se algo conflitar com a spec.

**Análise de conflito com a spec:** nenhum. D-17 refina CA-43 e é compatível com ADR-0003 (a URL segue sendo a fonte de verdade da página pedida; a paginação descreve a página exibida) e com CA-53. O limite de página é um caso a mais de normalização em CA-51.

**Ações:**
1. `src/shared/ui/Pagination.tsx`: props `currentPage`, `totalPages`, `isFirst`, `isLast` (todos da resposta); botão da página atual desabilitado com `aria-current`; CSS mantém o destaque da página atual. `MoviesPage.tsx` passa `data.number + 1`, `data.totalPages`, `data.first` e `data.last`.
2. `src/features/movies/movieListParams.ts`: `MAX_PAGE = 2_147_483_647` (int32); acima disso, página 1. Testes: `page=2147483647` aceito; `2147483648` e `99999999999999999999` → 1.
3. Testes: `Pagination.test.tsx` reescrito (flags `first`/`last` da API, botão atual desabilitado); `MoviesPage.test.tsx` verifica que, durante o carregamento, tabela e paginação descrevem a mesma página.
4. Imports do `retry` ordenados nos quatro painéis do Dashboard.
5. `verify-inc5.log` apagado; `verify-*.log` no `.gitignore`.
6. Docs: D-17 em `requirements.md`; CA-43 e CA-51 em `acceptance-criteria.md`; `shared/` no ADR-0002; pendências (a) e (b) no incremento 7 do plano.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0. Testes, build e E2E não rodam nesse shell (binários nativos do macOS).

**Execução 2 (usuária; conferida pelo agente em `verify-inc5.log`, removido em seguida):** lint, typecheck, 161/161 testes em 20 arquivos (cobertura 100% em statements, branches, funções e linhas), build (JS 137,48 kB gzip) e E2E 9/9 passaram.

**Versionamento:** 5 commits — (1) move do `yearInput` + ordem dos imports nos painéis; (2) parser da lista com limite de página; (3) componente de paginação; (4) página da lista, hook de URL, query, fixtures e E2E; (5) documentação + `.gitignore`. Antes de cada commit intermediário, `eslint .` e `tsc -b` no shell local com os arquivos daquele commit isolados; a suíte completa rodou sobre o estado final.

## 2026-11-30 — Interação 21 (Claude): incremento 6 — filtros

**Pedido da usuária:** seguir para o incremento 6 ("sim").

**Arquivos criados ou alterados:**
- `src/shared/useDebouncedValue.ts` (+ teste com fake timers: nada em 299 ms, valor em 300 ms; valores intermediários ignorados).
- `src/features/movies/YearFilter.tsx`: rascunho local; aplica o ano 300 ms após a última tecla (D-05); campo vazio remove o filtro; entrada inválida não aplica nada (a URL e a lista continuam com o último filtro) e mostra "Enter a 4-digit year." quando a digitação para, com `aria-invalid`/`aria-describedby`. O campo acompanha mudanças externas da URL (voltar/avançar) por ajuste de estado durante a renderização; a aplicação usa `useEffectEvent` para ler os parâmetros mais recentes.
- `src/features/movies/WinnerFilter.tsx`: select "Yes/No" (todos), "Yes", "No", aplicado na hora; todos omite `winner` (D-04).
- `src/features/movies/MoviesPage.tsx`: filtros no cabeçalho das colunas Year e Winner? (anexo 2); mudança de filtro grava filtros + página 1 numa única navegação (CA-49); a tabela passa a ficar sempre visível, com carregamento, vazio, erro e paginação abaixo dela, para que os filtros continuem disponíveis com lista vazia.
- `src/shared/ui/DataTable.tsx`: `Column.filter` opcional, exibido no cabeçalho abaixo do título.
- Testes: `MovieFilters.test.tsx` (CA-44 a CA-50, CA-54 nos campos, filtros disponíveis com lista vazia, mesmo valor não reinicia a página); `MoviesPage.test.tsx` ajustado aos cabeçalhos com filtro.
- E2E: filtro por ano e vencedor em `e2e/movies.spec.ts` (requisição com `page=0`, URL, reload mantendo os campos).

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0. Primeira tentativa do `YearFilter` acusou `react-hooks/set-state-in-effect` (validação guardada em estado e definida dentro do efeito); corrigido derivando a mensagem do rascunho já estabilizado pelo debounce.

**Verificações:** substituídas pela revisão da Interação 22 antes de qualquer execução completa.

## 2026-11-30 — Interação 22 (Claude): revisão do incremento 6 pela usuária

**Pedido da usuária (resumo):** antes do commit, (1) mover `useDebouncedValue` (e o teste) para `features/movies`, porque é um hook e só a lista o usa, e o ADR-0002 reserva `shared/` para funções puras usadas pelas duas features; (2) tirar os filtros de dentro do `<th>` — o leitor de tela lia "Winner? Filter by winner Yes/No Yes No" como nome do cabeçalho em cada célula e o teste precisou de `firstChild` —, colocando-os numa segunda linha do `<thead>`, com um `<td>` por coluna, só quando houver filtro, mantendo o visual do anexo, e voltar o teste a `textContent`; (3) restringir o `aria-busy` à tabela ou ao `<tbody>`, com "Updating…" fora dele, porque envolvia filtros e a validação do ano; (4) provar o CA-44 no teste de componente com fake timers (299 ms nenhuma requisição, 300 ms uma), com userEvent avançando o relógio e sem `pause`, ajustando o `renderApp` se preciso. Rodar todas as verificações, registrar e perguntar antes se algo conflitar com a spec.

**Análise de conflito com a spec:** nenhum. O item (3) antecipa a pendência (b) anotada para o incremento 7, que foi marcada como feita no plano.

**Ações:**
1. `src/shared/useDebouncedValue.ts` e o teste movidos para `src/features/movies/` (ainda não versionados; `mv`), import do `YearFilter` atualizado.
2. `src/shared/ui/DataTable.tsx`: filtros numa segunda linha do `<thead>` (`<td>` por coluna, vazio onde não há filtro), renderizada só se alguma coluna tiver `filter`; `<th>` contém só o título. CSS: a linha de filtros usa o fundo do cabeçalho e as bordas entre as duas linhas foram removidas, para manter o visual do anexo (classe na tabela em vez de `:has`). Nova prop `busy` → `aria-busy` só no `<tbody>`.
3. `src/features/movies/MoviesPage.tsx`: sem contêiner com `aria-busy`; "Updating…" (`role="status"`) fica acima da tabela; `busy={isPlaceholderData}` no `DataTable`.
4. `src/test/renderApp.tsx`: aceita opções do userEvent (ex.: `advanceTimers`).
5. `MovieFilters.test.tsx` reescrito com fake timers (`setTimeout`/`clearTimeout`), `userEvent` com `advanceTimers: vi.advanceTimersByTime` e helpers `advance`/`settle` dentro de `act`; CA-44 provado no componente (299 ms → nenhuma requisição nova; 300 ms → exatamente uma, com `page=0`); teste de digitação pausada sem requisições intermediárias; nenhum `pause` restante.
6. Testes ajustados: `MoviesPage.test.tsx` volta a `textContent` nos cabeçalhos e lê linhas só do `<tbody>`; `DataTable.test.tsx` ganha testes da linha de filtros, da ausência dela e do `aria-busy` só no `<tbody>`; E2E de paginação lê a primeira linha do `<tbody>`.
7. Plano: pendência (b) do incremento 7 marcada como feita.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 1 (usuária; `verify-inc6.log` conferido pelo agente):** a usuária informou que os testes passaram, mas o log mostrou **12 de 15 testes de `MovieFilters.test.tsx` falhando por timeout (5 s)** — todos os que usam ações do `userEvent`; os 3 que só renderizam e avançam o relógio passaram. Demais arquivos de teste passaram.

**Causa (confirmada no código instalado):** após cada ação, o `asyncWrapper` do `@testing-library/react` (`dist/pure.js`) espera um `setTimeout(0)` e só avança o relógio se `jestFakeTimersAreEnabled()`, que exige um `jest` global. Com os fake timers do Vitest esse `setTimeout(0)` nunca dispara. Os fake timers do Vitest marcam `setTimeout.clock`, que é a outra condição da checagem.

**Correção:** em `MovieFilters.test.tsx`, `vi.stubGlobal('jest', { advanceTimersByTime })` no `beforeEach` (desfeito com `vi.unstubAllGlobals()` no `afterEach`), restrito a esse arquivo.

**Execução 2 (usuária; conferida pelo agente em `verify-inc6.log`, removido em seguida):** lint, typecheck, 181/181 testes em 22 arquivos (`MovieFilters.test.tsx` 15/15; cobertura 100% em statements, branches, funções e linhas), build (JS 138,05 kB gzip) e E2E 10/10 passaram.

**Versionamento:** 3 commits — (1) `DataTable` com linha de filtros e `aria-busy` no `<tbody>`; (2) filtros da lista (componentes, hook de debounce, página, testes, `renderApp`, E2E); (3) documentação. `eslint .` e `tsc -b` no shell local antes de cada commit, com os arquivos daquele commit isolados.

## 2026-11-30 — Interação 23 (Claude): incremento 7 — acessibilidade e responsividade

**Decisão da usuária:** verificar acessibilidade no navegador real injetando o `axe-core` já instalado, sem adicionar `@axe-core/playwright`.

**Arquivos criados ou alterados:**
- `src/features/movies/MoviesPage.tsx`: página além do fim (há filmes, mas não nesta página) mostra "Page N does not exist."; consulta sem resultado continua "No movies found." (pendência (a) do plano).
- Testes unitários: CA-52 com as duas mensagens; axe nos estados vazio e erro da lista e com todos os painéis do Dashboard em erro ou vazios.
- `e2e/accessibility.ts`: injeta `axe-core` com `page.addScriptTag` e roda `axe.run(document)` (inclui `color-contrast`); helper de rolagem horizontal da página.
- `e2e/accessibility.spec.ts`: em 768×1280 e 1280×800, Dashboard (com busca) e lista sem rolagem horizontal da página e sem violações (CA-70, CA-71); estados de validação do Dashboard, painéis em erro, validação do filtro de ano, lista vazia, página inexistente e 404 sem violações.
- `e2e/keyboard.spec.ts`: skip link leva o foco ao conteúdo; ordem de foco na lista (skip link → menu → região da tabela → filtro de ano → filtro de vencedor → página 2); próxima página por Enter, filtro de vencedor por setas, menu por Enter; busca do Dashboard por teclado (CA-72).
- `tsconfig.node.json`: `lib` inclui `DOM`, porque os callbacks de `page.evaluate` rodam no navegador.
- Docs: CA-52, CA-71, CA-72, NF-46, ADR-0006 (axe no navegador real) e plano (pendência (a) feita).

**Achado durante a implementação, levado à usuária:** clicar ou ativar por teclado o número de uma página faz esse botão virar a página atual e ficar `disabled` (D-17); um elemento focado que fica desabilitado perde o foco, que volta ao `<body>`. Quem navega por teclado perde a posição. O teste de teclado usa "Next page" para não depender disso. Nenhuma alteração feita sem decisão da usuária.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Decisão da usuária sobre o achado:** usar `aria-disabled="true"` no botão da página atual.
**Ações:** `Pagination.tsx` troca `disabled` por `aria-disabled` no número da página atual (o clique vira no-op); `Pagination.test.tsx` verifica `aria-disabled`, foco e ausência de chamada; `e2e/keyboard.spec.ts` ativa a página 2 por Enter e verifica que o foco continua no botão; D-17 e CA-43 atualizados. Botões de primeira/anterior/próxima/última continuam com `disabled`.

**Execução 1 (usuária; `verify-inc7.log` conferido pelo agente):** lint, typecheck, 186/186 testes unitários (cobertura 100%) e build passaram; E2E 22/23 — falhou `keyboard.spec.ts` (CA-72): esperava foco em "Page 2" após o filtro de vencedor, mas o foco foi para "Page 1".
**Causa:** com `aria-disabled`, o botão da página atual (1) passou a ser focável; a ordem de Tab esperada no teste estava desatualizada.

**Decisão da usuária:** estender `aria-disabled` também para primeira/anterior/próxima/última, que tinham o mesmo problema nos extremos (ex.: ativar "Last page" deixava o botão `disabled` e o foco voltava ao `<body>`).

**Ações:**
1. `Pagination.tsx`: componente interno `PageButton`; todos os botões indisponíveis usam `aria-disabled="true"` com clique sem efeito; nenhum usa `disabled`. CSS de indisponível passa a usar `[aria-disabled='true']`.
2. `Pagination.test.tsx`: helper `expectUnavailable` (atributo, foco, clique e Enter sem chamada) aplicado a todos os casos de indisponibilidade.
3. `MoviesPage.test.tsx`: CA-43 verifica `aria-disabled` em próxima/última na última página.
4. `e2e/keyboard.spec.ts`: ordem de foco inclui primeira, anterior e página 1 (indisponíveis, mas focáveis); "Last page" ativado por Enter leva à página 14, fica indisponível, mantém o foco e um novo Enter não muda a URL.
5. D-17 e CA-43 atualizados.

**Execução 2 (usuária):** E2E `keyboard.spec.ts` falhou no macOS em `toHaveURL`: `ArrowDown` no `<select>` abre a lista no macOS em vez de trocar a opção (no Linux troca).

## 2026-11-30 — Interação 24 (Claude): revisão do incremento 7 pela usuária

**Pedido da usuária (resumo):** (1) seguir o NF-44 — validação do ano, erro do `QueryState` e validação da busca do Dashboard usavam `role="alert"` (assertivo); trocar para polite e ajustar os testes; (2) no `keyboard.spec`, trocar `ArrowDown` por `n` (seleciona "No" no Linux e no macOS); (3) atualizar documentação desatualizada (D-16 ainda pendente; plano dizendo que só havia documentação; "Trabalho futuro" falando do timeout); (4) "Go to the first page" só quando a página não existe — variável `missingPage` (número ou `null`) usada na mensagem e no botão, e teste do filtro sem resultado na página 3; (5) `totalElements` opcional no `mockMoviesListApi`, usado no teste "without results" do `accessibility.spec`; (6) anotar no plano, como limitação conhecida para o README, que um erro na próxima página faz a paginação sumir e o foco ir para o `<body>`. Rodar tudo, registrar e perguntar antes se algo conflitar com a spec.

**Análise de conflito com a spec:** nenhum. O item (1) alinha o código ao NF-44. O item (4) refina o CA-52: "página além do total" passa a significar página inexistente com resultados; consulta sem resultado não oferece o botão em nenhuma página.

**Ações:**
1. `role="alert"` → `role="status"` em `QueryState` (erro), `YearFilter` e `WinnersByYearPanel` (validação). As mensagens de validação ficam numa região polite sempre presente (vazia quando não há erro), para o texto mudar dentro de uma região já existente. Testes passam a localizar as mensagens por texto e verificam `role="status"` onde relevante; contagem de painéis em erro usa os botões "Try again".
2. `e2e/keyboard.spec.ts`: `ArrowDown` → `n`; espera `/movies?winner=false`.
3. Docs: D-16 implementado; nota de "Pendente" removida dos critérios; `api-contracts.md` e ADR-0004 sem "implementação pendente"; plano com estado atual e seção "Limitações conhecidas" (timeout implementado; erro na próxima página; empate no top 3).
4. `MoviesPage.tsx`: `missingPage` (número ou `null`) controla a mensagem e o botão; teste novo: filtro sem resultado na página 3 mostra "No movies found." sem o botão. CA-52 atualizado.
5. `e2e/api.ts`: `mockMoviesListApi(page, { totalElements })`; `accessibility.spec.ts` usa a opção.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 3 (usuária; conferida pelo agente em `verify-inc7.log`, removido em seguida):** lint, typecheck, 187/187 testes em 22 arquivos (cobertura 100% em statements, branches, funções e linhas), build (JS 138,14 kB gzip) e E2E 23/23 passaram — inclusive axe sem violações e sem rolagem horizontal em 768×1280 e 1280×800, e o teste de teclado.

**Versionamento:** 5 commits — (1) regiões polite; (2) paginação com `aria-disabled`; (3) mensagem de página inexistente; (4) E2E de acessibilidade, tamanhos de tela e teclado; (5) documentação. `eslint .` e `tsc -b` no shell local antes de cada commit, com os arquivos daquele commit isolados.

## 2026-11-30 — Interação 25 (Claude): incremento 8 — README e publicação

**Pedido da usuária:** seguir para o incremento 8 e manter a entrega só no repositório, sem deploy do site.

**Ações:**
1. `README.md` reescrito: funcionalidades, stack, pré-requisitos (Node ≥ 22.12, pnpm pela versão de `packageManager`, Corepack), como rodar, build e observação sobre fallback de rotas, tabela de comandos de verificação, instalação do Chromium do Playwright, CI, estrutura de pastas e fronteiras, links para specs/ADRs, resumo do uso de IA e limitações conhecidas (empate no top 3, erro ao trocar de página, dependência da API externa).
2. D-12 e plano: registrado que não haverá deploy, por decisão da usuária.
3. `.gitignore`: `lighthouse-reports/` (relatórios brutos ficam fora do repositório; só o resumo é versionado).

**Verificação do agente (shell local):** `prettier --check .` → exit 0.

**Pendente:** verificação do CA-74 (clone limpo seguindo só o README) e baseline de bundle e Lighthouse (NF-50), executados pela usuária.

## 2026-11-30 — Interação 26 (Claude): code splitting e ErrorBoundary

**Pedido da usuária:** adicionar `React.lazy` na rota `/movies` e um ErrorBoundary na rota raiz.

**Análise do agente:** o `React.lazy` esbarra no NF-50 (não alegar ganho de desempenho sem baseline) e no plano, que mede o baseline neste incremento; React, React Router, TanStack Query e Zod são usados pelas duas rotas, então o chunk próprio da lista tende a ser pequeno. Para ambos os itens, o agente sugeriu as APIs de rota do React Router (`lazy` na rota e `ErrorBoundary` na rota raiz), sem dependência nova.

**Decisões da usuária:** não fazer o code splitting da `/movies`; não implementar o ErrorBoundary agora.

**Arquivos alterados:** apenas este registro.

## 2026-11-30 — Interação 27 (Claude): verificação do clone limpo e baseline

**Execução da usuária — clone limpo (CA-74):** `git clone ~/Projects/challenge-outsera-frontend /tmp/challenge-clean` (commit `7f74df9`) e, seguindo só o README, `pnpm install --frozen-lockfile` → `pnpm lint` → `pnpm typecheck` → `pnpm test:coverage` → `pnpm build` → `pnpm exec playwright install chromium` → `pnpm test:e2e`. Resultado conferido pelo agente em `verify-inc8-clean.log`: Node v26.13.1, pnpm 12.23.0; lockfile aceito sem resolução; 187/187 testes (cobertura 100%); build (JS 449,02 kB / 138,14 kB gzip; CSS 5,88 kB / 1,64 kB gzip); E2E 23/23; nenhuma etapa com falha.

**Execução da usuária — Lighthouse (NF-50):** quatro relatórios JSON (Dashboard e lista; Mobile e Desktop), Lighthouse 13.5.0 no Chrome 158, janela anônima, sobre `pnpm preview`, salvos em `lighthouse-reports/` (ignorado pelo git).

**Ações do agente:**
1. Extraídos pontuações, FCP, LCP, TBT, CLS, Speed Index, bytes transferidos e configurações (formFactor, throttling, ambiente) com um script Python sobre os JSON.
2. Investigados os itens abaixo de 100: erro de console (`/favicon.ico` 404), `robots.txt` inválido (o preview devolve o `index.html`), falta de meta description e CLS do Dashboard (deslocamento do painel de intervalos de produtores).
3. Criado `docs/quality/performance-baseline.md` com os números, o método e os achados, sem metas e sem correções (NF-50).
4. README com link para o baseline; plano com o incremento 8 concluído.

**Arquivos alterados:** `docs/quality/performance-baseline.md` (novo), `README.md`, `docs/specs/implementation-plan.md`, este registro.

## 2026-11-30 — Interação 28 (Claude): correção do CLS e do favicon

**Pedido da usuária:** corrigir o CLS do Dashboard e o 404 do favicon, dois dos achados do baseline.

**Análise:** o NF-50 proíbe metas antes do baseline; com o baseline registrado, uma meta passa a ser permitida. O agente propôs CLS < 0,1 (limite "bom" do Core Web Vitals) como NF-52, verificado por E2E.

**Ações:**
1. `src/shared/ui/TableSkeleton.tsx` (+ CSS e teste): tabela de esqueleto com a mesma estrutura e as classes do `DataTable`, `aria-hidden`, sem elementos focáveis.
2. `src/shared/ui/QueryState.tsx`: prop `placeholder`; durante o carregamento mostra o esqueleto e mantém "Loading…" anunciado (`role="status"`, visualmente oculto). Teste novo.
3. Painéis do Dashboard: esqueleto com 3 linhas (anos com múltiplos vencedores e top 3 estúdios) e duas tabelas de 1 linha com legendas Maximum/Minimum (intervalos de produtores).
4. `public/favicon.svg` (ícone original: estrela sobre fundo escuro) e `<link rel="icon">` no `index.html`.
5. E2E: `e2e/layout-stability.spec.ts` soma os layout shifts (`PerformanceObserver`, `hadRecentInput` ignorado) com a API mockada e atraso de 400 ms, em 412 px e 1280 px, e exige < 0,1; `e2e/smoke.spec.ts` exige nenhuma mensagem de erro no console.
6. Docs: NF-52; seção "Correções após o baseline" em `docs/quality/performance-baseline.md`.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 1 (usuária; `verify-inc8.log` e relatórios `*-after.json` conferidos pelo agente):** lint, typecheck, 190/190 testes (cobertura 100%) e build passaram (JS 449,98 kB / 138,31 kB gzip). E2E: 1 falha — `layout-stability` em 412 px com CLS 0,1638, praticamente igual ao baseline antigo (0,164).

**Investigação:**
1. Os dois relatórios Lighthouse "after" referenciam `assets/index-B-y8bSGP.js`, o bundle **anterior** às correções; o build novo é `index-C4v8sbKr.js`. A medição foi feita contra um `pnpm preview` antigo e não vale como "depois".
2. O agente copiou o `dist/` novo para o ambiente de nuvem, serviu-o com `python3 -m http.server` e mediu os layout shifts com o Chromium do Playwright (API mockada, atraso de 400 ms): **CLS 0,000 em 412 px e em 1280 px**, com o esqueleto funcionando.
3. Conclusão: o E2E também rodou contra o servidor antigo — `playwright.config.ts` usava a porta 4173 (a mesma do `pnpm preview` manual) com `reuseExistingServer: !CI`, então reaproveitou o preview aberto para o Lighthouse.

**Correção:** E2E em porta própria (4174) e `reuseExistingServer: false`; os testes sempre fazem o próprio build e nunca usam um servidor já aberto.

## 2026-11-30 — Interação 29 (Claude): React.lazy na `/movies`

**Pedido da usuária:** usar `React.lazy` na `/movies` para atender ao item do Lighthouse "Reduza o JavaScript não usado — economia estimada de 79 KiB". A usuária havia decidido não fazer o code splitting na Interação 26; com o baseline registrado, a decisão foi revista.

**Análise do agente:** os 79 KiB são do único chunk (133,6 KiB transferidos), que inclui React, React Router, TanStack Query e Zod, usados pelas duas rotas; só o código próprio da lista sai do carregamento inicial do Dashboard, então a economia real deve ser menor que a estimativa. O efeito será medido contra o baseline, sem alegação antecipada (NF-50).

**Ações:**
1. `src/app/routes.ts`: `MoviesPage` com `React.lazy` e import dinâmico.
2. `src/app/AppLayout.tsx`: `<Suspense>` em volta do `<Outlet />`, com fallback "Loading…" (`role="status"`).
3. Testes: `App.test.tsx` espera a página da lista com `findBy`; `MovieFilters.test.tsx` renderiza com timers reais até a rota carregada e a primeira página aparecerem e só depois liga os fake timers (o import dinâmico não depende do relógio falso).

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Tentativa de verificação (usuária):** os quatro relatórios `*-after.json` voltaram a referenciar `index-B-y8bSGP.js` — o build do clone limpo em `/tmp/challenge-clean` (commit `7f74df9`), sem esqueleto, favicon nem lazy — e o `verify-inc8.log` não existia na pasta do projeto, cujo `dist/` ainda era o build de 01:03 (anterior ao lazy). Conclusão do agente: os comandos rodaram no terminal que continuava em `/tmp/challenge-clean`. Relatórios removidos; comandos reenviados com `cd` explícito para a pasta do projeto.

**Execução da usuária (pasta do projeto, commit-base `e2d8628` + alterações não commitadas; conferida pelo agente em `verify-inc8.log`):** lint, typecheck, 190/190 testes em 23 arquivos (cobertura 100%), build com dois chunks (`index-*.js` 137,83 kB gzip; `MoviesPage-*.js` 2,10 kB gzip) e E2E 26/26 passaram, inclusive `layout-stability` em 412 px e 1280 px e o teste de console sem erros.

**Lighthouse depois (relatórios `*-after.json`, build `index-K8xjY7ut.js` confirmado):** CLS do Dashboard 0,164 → 0 (Mobile) e 0,101 → 0 (Desktop); erros no console 1 → 0; Best Practices 96 → 100. `React.lazy`: JS inicial do Dashboard −0,3 KiB transferido; "JS não usado" 79 → 77 KiB (Mobile) e 76 → 75 KiB (Desktop), dentro da variação; na `/movies`, uma requisição extra de 2,4 KiB e LCP Mobile 1,7 → 2,0 s numa execução. Números completos em `docs/quality/performance-baseline.md` (seção "Medição depois das correções").

**Decisão da usuária:** reverter o `React.lazy`.
**Ações:** `git checkout HEAD -- src/app/routes.ts src/app/AppLayout.tsx src/app/App.test.tsx src/features/movies/MovieFilters.test.tsx` (versões anteriores ao lazy, já versionadas); decisão e motivo registrados em `docs/quality/performance-baseline.md`. Permanecem: esqueleto (NF-52), favicon e porta própria do E2E.

**Execução da usuária (pasta do projeto; `verify-inc8.log` conferido pelo agente, removido em seguida):** lint, typecheck, 190/190 testes (cobertura 100%), build com um único chunk JS (`index-C4v8sbKr.js`, 138,31 kB gzip) e E2E 26/26 passaram.

**Versionamento:** 3 commits — (1) esqueleto dos painéis, NF-52, favicon e E2E de CLS e de console; (2) porta própria do E2E; (3) documentação.

## 2026-11-30 — Interação 30 (Claude): ErrorBoundary de rota

**Pedido da usuária (resumo):** implementar um error boundary para erros inesperados de renderização, no lugar da tela padrão do React Router ("Unexpected Application Error!"): usar o `ErrorBoundary` das rotas do React Router, sem biblioteca nova; manter barra superior e menu e trocar só o conteúdo da página (tela simples só se o layout quebrar); mensagem em inglês ("Something went wrong.") com link para o Dashboard e botão para recarregar; sem stack trace na tela e console só em desenvolvimento; erro some ao navegar pelo menu; foco no título; erros de API continuam no `QueryState`. Testes com rota de teste que lança erro (mensagem com menu, link para o Dashboard, axe). Registrar como D-18, atualizar ADR e este registro. Revê a decisão da Interação 26, que adiava o ErrorBoundary.

**Análise de conflito com a spec:** nenhum. Achado durante a implementação, verificado no código instalado: o React 19 em produção registra erros capturados com `console.error` (`defaultOnCaughtError`) e o React Router também (`componentDidCatch` do boundary de rota), a menos que se passe `onError` ao `RouterProvider`. Para cumprir "console só em desenvolvimento", os dois passaram a usar `reportRenderError`.

**Ações:**
1. `src/app/RouteErrorBoundary.tsx` (+ CSS): `PageErrorBoundary` (dentro do layout) e `AppErrorBoundary` (tela simples), com a mesma mensagem; foco no título (`tabIndex={-1}`).
2. `src/app/routes.ts`: `pageRoutes` e `createRoutes(pages)`; rota raiz com `ErrorBoundary: AppErrorBoundary` e uma rota sem caminho com `ErrorBoundary: PageErrorBoundary` em volta das páginas.
3. `src/app/errorReporting.ts`: `reportRenderError` (console só em desenvolvimento) e `reloadPage`; `App.tsx` passa `onError` ao `RouterProvider`; `main.tsx` passa `onCaughtError` ao `createRoot`.
4. `src/test/renderApp.tsx`: terceiro parâmetro opcional com rotas de teste.
5. Testes: `RouteErrorBoundary.test.tsx` (conteúdo trocado com barra superior e menu visíveis; sem detalhes na tela e log em desenvolvimento; foco no título; link para o Dashboard; menu limpa o erro; botão de recarregar; axe; layout quebrado → tela simples sem menu; erro de API continua no `QueryState`) e `errorReporting.test.ts`.
6. Docs: D-18, CA-05, ADR-0002 (`app/` inclui error boundaries) e README.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução 1 (usuária; `verify-d18.log`):** lint, typecheck, 203/203 testes em 25 arquivos (cobertura 100%), build e E2E 26/26 passaram. A usuária relatou, numa execução separada, falha do `layout-stability` em 412 px com CLS 0,1638.

## 2026-11-30 — Interação 31 (Claude): revisão do ErrorBoundary e investigação do CLS

**Pedido da usuária (resumo):** (1) o teste do erro de layout montava uma árvore própria e passaria mesmo sem o `AppErrorBoundary` no `createRoutes` — tornar o layout injetável e usar `createRoutes` com um layout que quebra; (2) repassar o `componentStack` ao `reportRenderError` e evitar o mesmo erro duas vezes no console (`onCaughtError` + `onError` do `RouterProvider`); (3) anotar no D-18 que a ausência de telemetria em produção é intencional e que `reportRenderError` é onde ela entraria; (4) investigar a falha do `layout-stability` antes de corrigir: repetir o teste 5 vezes, repetir sem as mudanças do ErrorBoundary (`git stash`) e mostrar os elementos deslocados — correção no teste se for instabilidade, no código se for regressão, sem aumentar o limite de 0,1.

**Ações:**
1. `createRoutes(pages, Layout = AppLayout)`; o teste usa `createRoutes(pageRoutes, BrokenLayout)`.
2. `reportRenderError(error, { componentStack, isDevelopment })`; `rootErrorOptions.onCaughtError` repassa o `componentStack`, usado no `main.tsx` e no `renderApp`. O `RouterProvider` recebe `ignoreRouterError` (só desliga o log do React Router). Com os dois registrando, o mesmo erro sairia duas vezes no console em desenvolvimento; agora o teste exige exatamente um registro, com o `componentStack` contendo `CrashingPage`.
3. D-18 atualizado (ponto único de registro; telemetria fora de escopo, intencionalmente).
4. `e2e/layout-stability.spec.ts`: o teste coleta cada layout shift com as `sources` (elemento, retângulo antes e depois), o tamanho da janela e a altura da página; anexa o JSON ao relatório e o mostra na mensagem de falha. Limite de 0,1 inalterado.

**Observação:** no `verify-d18.log` o teste de 412 px passou, o que já sugere instabilidade; a confirmação depende das execuções repetidas.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Investigação do CLS (usuária; `verify-cls-current.log` conferido pelo agente):** `pnpm exec playwright test e2e/layout-stability.spec.ts --repeat-each=5` no estado atual → **10/10 passaram** (5 × 412 px e 5 × 1280 px). A falha relatada não se reproduziu; a execução sem as mudanças do ErrorBoundary (`git stash`) não foi feita. Sem evidência de regressão nem dos elementos deslocados, **nenhuma correção foi aplicada** (nem no teste, nem no código); o diagnóstico com as `sources` ficou no teste para mostrar a causa se a falha voltar. Log removido.

**Pedido da usuária:** fazer o commit das alterações.
**Versionamento:** 3 commits — (1) error boundaries de rota e registro de erros; (2) diagnóstico de layout shifts no E2E; (3) documentação. `eslint .` e `tsc -b` no shell local antes de cada commit.
**Pendente:** a suíte completa (lint, typecheck, testes com cobertura, build e E2E) ainda não rodou com os ajustes desta interação (`componentStack`, registro único, layout injetável); a execução da usuária mais recente (Interação 30) é anterior a eles.

## 2026-11-30 — Interação 32 (Claude): dois achados de SEO

**Pedido da usuária:** SEO está fora de escopo, mas corrigir os dois achados rápidos do Lighthouse — `robots.txt` inválido (o preview devolve o `index.html` por causa do fallback) e falta de meta description —, sem adicionar mais nada de SEO; anotar no baseline o que foi corrigido e por quê, rodar o Lighthouse de novo e registrar.

**Ações:**
1. `public/robots.txt`: `User-agent: *` / `Allow: /`.
2. `index.html`: `<meta name="description">` em inglês, com uma frase sobre o app.
3. `e2e/smoke.spec.ts`: `/robots.txt` responde 200, como `text/plain`, com esse conteúdo; a meta description existe.
4. Docs: seção "Correções de SEO" em `docs/quality/performance-baseline.md`; exceção registrada no "Fora de escopo" de `docs/specs/requirements.md` (Open Graph, sitemap e demais itens continuam fora).

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução da usuária (pasta do projeto, commit-base `97fb425` + estas alterações; `verify-seo.log` conferido pelo agente, removido em seguida):** lint, typecheck, 205/205 testes em 25 arquivos (cobertura 100%), build (`index-BhlJOfQ6.js`, 138,71 kB gzip) e E2E 27/27 passaram. Esta execução também cobre os ajustes da Interação 31 (`componentStack`, registro único, layout injetável), que estavam pendentes.

**Lighthouse (usuária):** SEO 100, informado pela usuária. Os relatórios `*-seo.json` não foram salvos na pasta, então o agente não conferiu o build medido nem registrou as outras métricas.

**Pedido da usuária:** fazer o commit.

## 2026-11-30 — Interação 33 (Claude): esqueleto na troca de filtro da lista

**Pedido da usuária (resumo):** ao trocar um filtro, a tabela deve mostrar esqueleto no lugar das linhas enquanto o novo resultado carrega; na troca de página continua como antes (linhas anteriores com "Updating…", CA-53). Como: `useMoviesPage` mantém os dados anteriores só quando ano e vencedor são os mesmos; `DataTable` ganha uma prop opcional (`loadingRows`) que desenha linhas de esqueleto no `<tbody>`, com a barra do `TableSkeleton` e ocultas do leitor de tela, sem mexer em cabeçalho e filtros; `MoviesPage` usa 15 linhas quando carrega sem dados (troca de filtro e primeiro carregamento), com "Loading…" anunciado e oculto visualmente.

**Análise de conflito com a spec:** nenhum. CA-53 trata só da troca de página; a troca de filtro passa a ter comportamento próprio (D-19, CA-55). O CA-46 (entrada inválida mantém os resultados) não muda, porque entrada inválida não dispara consulta.

**Ações:**
1. `src/features/movies/moviesQueries.ts`: `haveSameFilters`; `placeholderData` devolve os dados anteriores só se a consulta anterior (`queryKey[2]`) tinha o mesmo ano e vencedor.
2. `src/shared/ui/DataTable.tsx`: `loadingRows` desenha linhas `aria-hidden` com a barra de `TableSkeleton.module.css`.
3. `src/shared/ui/QueryState.tsx`: `placeholder={null}` anuncia só o "Loading…" (oculto), para o esqueleto ficar dentro da tabela.
4. `src/features/movies/MoviesPage.tsx`: `loadingRows={PAGE_SIZE}` enquanto `isPending`; `placeholder={null}` no `QueryState`.
5. Testes: `moviesQueries.test.ts`; `DataTable.test.tsx` (linhas de esqueleto ocultas, cabeçalho e filtro intactos, axe); `QueryState.test.tsx` (`placeholder={null}`); `MoviesPage.test.tsx` (15 linhas de esqueleto no primeiro carregamento; troca de filtro mostra esqueleto, sem "Updating…" nem as linhas anteriores).
6. Docs: D-19 e CA-55.

**Verificação do agente (shell local):** `eslint .`, `prettier --check .` e `tsc -b` → exit 0.

**Execução da usuária (pasta do projeto, commit-base `8906bec` + estas alterações; `verify-d19.log` conferido pelo agente, removido em seguida):** lint, typecheck, 214/214 testes em 26 arquivos (cobertura 100%), build (`index-Bbrf_Uok.js`, 138,82 kB gzip) e E2E passaram.

**Versionamento:** 2 commits — (1) `DataTable`/`QueryState` (esqueleto nas linhas e `placeholder={null}`); (2) lista com esqueleto na troca de filtro + documentação.

## 2026-11-30 — Interação 34 (Claude): autorrevisão do incremento 9

**Pedido da usuária:** seguir para o incremento 9 (autorrevisão com checklist de code review e revisão final dos ADRs), apresentando os achados antes de corrigir.

**Achados apresentados (sem alterar arquivos):** (1) `MAX_PAGE_SIZE` sem uso, com `100` repetido no schema; (2) `fetchMoviesPage` e `fetchWinnersByYear` lançavam `ZodError` de forma síncrona apesar de devolver Promise; (3) `document.title` igual em todas as rotas (WCAG 2.4.2), fora da spec; (4) inconsistências pequenas: cabeçalho do esqueleto montado de dois jeitos, ordem dos imports do `YearFilter`, comentário do `Panel`, URL da API repetida no E2E de layout; (5) ano inválido depois de uma busca válida no Dashboard mantém os resultados anteriores, caso não especificado; (6–10) documentação desatualizada: ADR-0003 (`keepPreviousData`), ADR-0006 (porta 4173), ADR-0002/0005 (sem `TableSkeleton`; regra de `shared/ui` diferente do uso real), plano (0 a 7 concluídos) e link do README (D-01 a D-17).

**Decisões da usuária:** aplicar 1, 2 e 4; item 3 aprovado com o formato `<página> · Golden Raspberry Awards`, registrado como D-20; item 5 mantido como está e registrado no D-07 (mesma regra do D-05; a coluna Year mostra de que ano são os resultados), sem entrar nas limitações. Para a documentação, em vez de editar de novo os ADRs aceitos, criar o ADR-0008 reunindo as emendas feitas depois da aceitação (como pede o ADR-0007), com uma linha "Emendado pelo ADR-0008" no topo dos ADRs emendados; atualizar o plano e o link do README.

**Ações:**
1. `src/api/schemas.ts`: `size` limitado por `MAX_PAGE_SIZE`.
2. `src/api/moviesApi.ts`: `fetchMoviesPage` e `fetchWinnersByYear` passam a ser `async`; `moviesApi.test.ts` espera Promise rejeitada com `ZodError`, ainda sem requisição (CA-62).
3. `src/shared/pageTitle.ts` (+ teste); `<title>` do React 19 em `DashboardPage`, `MoviesPage` e `NotFoundPage`; testes em `App.test.tsx` (título por rota, atualização ao navegar, um único `<title>` no `head`) e em `e2e/smoke.spec.ts`.
4. `TopStudiosPanel` e `YearsWithMultipleWinnersPanel` com `const headers`, como o `ProducerIntervalsPanel`; imports do `YearFilter` reordenados; comentário do `Panel` corrigido; `e2e/layout-stability.spec.ts` usa `API_BASE_URL`.
5. Docs: D-07 complementado e D-20 em `requirements.md`; `docs/adr/0008-emendas-pos-aceitacao.md` (emendas aos ADRs 0002 a 0006, incluindo a regra de `shared/ui`: componente genérico, sem regra de negócio, mesmo com um consumidor só) e linha de emenda no topo desses ADRs; plano (0 a 8 concluídos, 9 em andamento); README (D-01 a D-20).

**Verificação do agente (shell local):** `prettier --write`, `eslint .` e `tsc -b` → exit 0.

**Execução da usuária (pasta do projeto, commit-base `f88bc6b` + estas alterações):** `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build && pnpm test:e2e`, informado pela usuária como aprovado. O `verify-inc9.log`, conferido pelo agente, registrou só a última etapa, porque o `tee` estava ligado apenas ao `pnpm test:e2e`: E2E 28/28 passaram. Como as etapas estavam encadeadas com `&&`, o E2E só roda se lint, typecheck, testes com cobertura (limite de 85%) e build terminarem sem erro. Os números de testes unitários, cobertura e bundle desta execução não foram registrados.

**Versionamento:** 3 commits — (1) ajustes de código da autorrevisão; (2) título da aba por página (D-20); (3) documentação (D-07, D-20, ADR-0008, plano, README, registro de IA).

## 2026-11-30 — Interação 35 (Claude): segunda autorrevisão e fechamento do incremento 9

**Pedido da usuária:** fazer a autorrevisão novamente.

**Achados apresentados (sem alterar arquivos):** (1) a legenda da tabela da lista, oculta e lida pelo leitor de tela, dizia "Movies, page 1 of 0" para filtro sem resultados (`totalPages: 0`) e "Movies, page 1000 of 14" para página inexistente; (2) a tela de erro inesperado (D-18) não tinha título de aba próprio e voltava ao título do `index.html`; (3) a seção "Estrutura" do README dizia que `shared/` tem componentes usados pelas duas features, o que contradiz o ADR-0008; (4) o E2E do D-20 repetia o título do Dashboard, já conferido em outro teste, e não cobria `/movies`; (5) o plano ainda marcava o incremento 9 como em andamento. Conferidos sem achados: fronteiras de import, ausência de `any`, `@ts-`, `eslint-disable` e TODO, CSS só com tokens, CI igual ao ADR-0006, Node e pnpm coerentes com o README, limitações do README.

**Decisões da usuária:** aplicar 1, 3, 4 e 5; no item 2, título próprio na tela de erro.

**Ações:**
1. `src/features/movies/MoviesPage.tsx`: legenda "Movies" quando a página vem sem linhas; "Movies, page X of Y" só com linhas. `MoviesPage.test.tsx` confere a legenda nos dois casos (CA-52).
2. `src/app/RouteErrorBoundary.tsx`: `<title>` "Something went wrong · Golden Raspberry Awards" nas duas telas de erro; `RouteErrorBoundary.test.tsx` confere o título com erro na página e no layout, e que o `<head>` tem um único `<title>`. D-20 complementado.
3. `README.md`: `shared/` descrito como funções puras e componentes genéricos, sem regra de negócio, com link para o ADR-0008.
4. `e2e/smoke.spec.ts`: o teste do D-20 confere `/movies` (com o mock da lista) e a página 404.
5. `docs/specs/implementation-plan.md`: incrementos 0 a 9 concluídos.

**Verificação do agente (shell local):** `prettier --write`, `eslint .` e `tsc -b` → exit 0.

**Execução da usuária (pasta do projeto, commit-base `64d37bd` + estas alterações; `verify-inc9b.log` conferido pelo agente):** a usuária revisou o código e rodou `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build && pnpm test:e2e`, agora com todas as etapas no log: lint e Prettier OK, typecheck OK, 221/221 testes em 27 arquivos (cobertura 100% de linhas, branches, funções e statements), build (`index-Dxo0ursa.js`, 138,88 kB gzip) e E2E 28/28 passaram.

**Versionamento:** 3 commits — (1) legenda da lista sem linhas; (2) título da aba nas telas de erro (D-20); (3) documentação (D-20, README, plano, registro de IA).
