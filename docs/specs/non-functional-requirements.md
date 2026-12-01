# Requisitos não funcionais

- **Status:** Aceito em 2026-11-30
- Os itens `RNF-0x` vêm do PDF. Os itens `NF-xx` tornam os RNF verificáveis e decorrem das decisões complementares de `requirements.md` §7.

## RNF-01 — Responsividade mínima 768×1280

| ID | Critério verificável |
|---|---|
| NF-01 | Em 768×1280 e 1280×800, nenhuma rolagem horizontal da página; conteúdo e controles visíveis, sem sobreposição ou corte. Verificado por E2E (CA-70). |
| NF-02 | Dashboard: 1 coluna abaixo de 1024 px; 2×2 a partir de 1024 px. |
| NF-03 | Abaixo de 768 px (D-09): a página não quebra; tabelas podem rolar horizontalmente dentro do próprio contêiner. |

## RNF-02/03 — Qualidade de código e boas práticas

| ID | Critério verificável |
|---|---|
| NF-10 | TypeScript `strict` + `noUncheckedIndexedAccess` (ADR-0001); sem `any` explícito; sem `as` para silenciar contratos (dados externos entram como `unknown` e passam por schema). |
| NF-11 | ESLint e Prettier sem erros; CI falha em violação. |
| NF-12 | Regras de dependência entre módulos impostas por lint (ADR-0002). |
| NF-13 | Componentes de página com responsabilidade única; lógica de dados em hooks por feature. **Referência** (não regra rígida): arquivos de componente com mais de ~200 linhas devem ser revistos. |
| NF-14 | Commits pequenos, um por incremento ou subpasso, com mensagem que referencia os CA. |

## RNF-04 — Documentação

| ID | Critério verificável |
|---|---|
| NF-20 | README com pré-requisitos, instalação, execução, testes, build e links para specs, ADRs e registro de IA. |
| NF-21 | Cada decisão arquitetural relevante tem ADR com status explícito. |

## RNF-05 — Repositório git

| ID | Critério verificável |
|---|---|
| NF-30 | Repositório remoto **público** (D-12). Deploy do site é opcional. |
| NF-31 | CI (GitHub Actions) em cada push e pull request: `pnpm install --frozen-lockfile` → lint → typecheck → testes com cobertura → build → E2E Playwright (D-13, D-14, D-15). |
| NF-32 | Cobertura mínima de **85% de linhas e de branches** (D-15), medida com Vitest (v8) sobre **`src/**/*.{ts,tsx}`**; arquivos sem teste contam como 0%. Exclusões, cada uma justificada: `src/**/*.test.{ts,tsx}` (são os próprios testes); `src/test/**` (setup, servidor MSW e fixtures: infraestrutura de teste); `src/main.tsx` (só monta a aplicação no DOM; coberto pelo E2E); `src/**/*.d.ts` (só declarações de tipo, sem código executável); `e2e/**` e arquivos de configuração na raiz (fora de `src`, não são código da aplicação). Nova exclusão só com justificativa registrada neste item. |

## Acessibilidade (não está no PDF — complementar)

| ID | Critério verificável |
|---|---|
| NF-40 | HTML semântico: `<header>`, `<nav>`, `<main>`, `<table>` com `<caption>` e `<th scope>`. |
| NF-41 | Link ativo do menu com `aria-current="page"`. |
| NF-42 | Todo campo tem label acessível (visível ou `aria-label` quando o anexo não mostra label). |
| NF-43 | Todas as ações operáveis por teclado; foco visível. |
| NF-44 | Resultados e erros anunciados por região `aria-live="polite"`. |
| NF-45 | Testes automatizados com axe-core sem violações nas duas views. |
| NF-46 | Contraste de texto ≥ 4.5:1 (WCAG 2.2 AA, critério 1.4.3). Verificado pela regra `color-contrast` do axe-core no navegador real (E2E). |

## Desempenho (não há meta no PDF — complementar)

| ID | Critério verificável |
|---|---|
| NF-50 | Não definir metas numéricas antes de medir. Registrar no incremento final: tamanho do bundle gzip (saída do build) e um relatório Lighthouse por view, com o ambiente descrito. |
| NF-51 | Evitar requisições redundantes: trocar de página ou voltar a uma view já visitada reaproveita o cache (ADR-0003). |
| NF-52 | Estabilidade visual do Dashboard: enquanto os painéis carregam, o espaço das tabelas é reservado (esqueleto com a mesma estrutura), e o CLS medido no Chromium fica abaixo de 0,1 em 412 px e 1280 px de largura. Meta definida depois do baseline (`docs/quality/performance-baseline.md`), que registrou 0,164 (Mobile) e 0,101 (Desktop). Verificado por E2E (`e2e/layout-stability.spec.ts`). |

## Compatibilidade (não está no PDF — complementar)

| ID | Critério verificável |
|---|---|
| NF-60 | E2E no CI com Chromium. Versões estáveis atuais de Chrome, Firefox e Safari verificadas manualmente ao final, com o resultado registrado. |
