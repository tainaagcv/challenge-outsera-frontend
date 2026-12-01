# ADR-0008: Emendas posteriores à aceitação dos ADRs 0002 a 0006

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Emenda:** ADR-0002, ADR-0003, ADR-0004, ADR-0005, ADR-0006
- **Requisitos:** D-10, D-14, D-18, D-19, NF-46

## Contexto

O ADR-0007 determina que mudanças em ADRs aceitos gerem um novo ADR. Durante a implementação (incrementos 1 a 8), alguns ADRs aceitos foram corrigidos direto no texto, e outros ficaram descrevendo algo que o código já não faz. A autorrevisão do incremento 9 encontrou essas diferenças.

Em vez de editar de novo os ADRs aceitos, este ADR reúne as mudanças num só lugar. Os ADRs emendados ganharam apenas uma linha no topo apontando para cá. As emendas não trocam nenhuma decisão de fundo, então nenhum ADR passa a `Superseded`: o que eles decidem continua valendo, com os ajustes abaixo. Onde este ADR e o texto de um ADR anterior divergirem, vale este.

## Emendas

### ADR-0002 — fronteiras da aplicação

Estas três mudanças já estão no texto do ADR-0002, editado depois da aceitação. Ficam registradas aqui como emendas:

1. **`shared/` com funções puras.** Além de `shared/ui`, `shared/` guarda funções puras, sem React, usadas pelas duas features. Exemplo: `shared/yearInput.ts` valida o ano de 4 dígitos da busca do Dashboard (D-07) e do filtro da lista (D-05). `shared/` também guarda `pageTitle.ts`, o formato do título da aba (D-20). (commit `1b7e8a8`)
2. **Política de retentativa em `api/`.** `api/retry.ts` decide, a partir do `ApiError`, se o erro aceita retentativa manual (D-10). Fica junto da classificação de erros, sem React, e é testada isoladamente. (commit `561aa92`)
3. **Error boundaries de rota em `app/`.** `app/RouteErrorBoundary.tsx` e `app/errorReporting.ts` implementam o D-18. São composição da aplicação, não de uma feature. (commit `97fb425`)

Esta mudança é nova e substitui o critério de entrada em `shared/ui` do ADR-0002 (Consequências: "Um componente entra em `shared/ui` [...] só quando a segunda feature precisar dele"):

4. **Regra de `shared/ui`: componente genérico, sem regra de negócio, mesmo com um consumidor só.** Um componente entra em `shared/ui` quando é genérico. Isso quer dizer que recebe tudo por props, não conhece a API, os schemas nem as features, e não tem regra de negócio. Não importa quantas features o usam. Hoje `DataTable` e `QueryState` são usados pelas duas features. `Panel` e `TableSkeleton` são usados só pelo Dashboard, e `Pagination` só pela lista.

   **Motivo:** o que protege a arquitetura é a direção das dependências, não o número de consumidores. Um componente genérico dentro de uma feature seria importado por outra feature no dia em que ela precisasse dele, o que quebra a regra "features não importam outra feature". A alternativa seria movê-lo nessa hora, com um diff sem relação com a mudança. Em `shared/ui`, o ESLint (`no-restricted-imports`) impede que o componente importe `api/` ou `features/`, então a regra de "genérico" é verificada automaticamente, e não só por convenção. Componentes com regra de negócio continuam na feature (ex.: `IntervalTable` em `features/dashboard`, `YearFilter` em `features/movies`).

### ADR-0003 — estado do servidor e da URL

5. **`placeholderData` da lista segue o D-19, e não `keepPreviousData`.** O `useMoviesPage` só reaproveita os dados anteriores quando a consulta anterior tinha o mesmo ano e o mesmo vencedor (`haveSameFilters`). Na troca de página, as linhas anteriores continuam com "Updating…" (CA-53). Na troca de filtro e no primeiro carregamento, a tabela mostra 15 linhas de esqueleto (`DataTable` com `loadingRows`, CA-55). O motivo está no D-19: dados de outro filtro na tela sugerem um resultado que não corresponde ao filtro escolhido.

### ADR-0004 — validação de contratos e erros

6. **Timeout implementado.** A nota "Implementação pendente" foi trocada por "Implementado no incremento 2 (`src/api/httpClient.ts`)", com a evidência em `src/api/httpClient.test.ts` (commit `c94c7b5`). Só o estado mudou; a decisão continua a mesma.
7. **Parâmetros inválidos saem como Promise rejeitada.** `fetchMoviesPage` e `fetchWinnersByYear` são `async`. Um parâmetro inválido continua sem gerar requisição (CA-62), mas o `ZodError` chega pelo mesmo canal dos outros erros (Promise rejeitada), e não como exceção síncrona. Ajuste da autorrevisão do incremento 9.

### ADR-0005 — estilos e componentes

8. **`TableSkeleton` na lista de componentes.** Esqueleto de tabela com a mesma estrutura e os mesmos estilos do `DataTable`, puramente visual: fica inteiro oculto do leitor de tela (`aria-hidden`) e fora da ordem de foco. É usado pelos painéis do Dashboard enquanto carregam, para reservar espaço (NF-52). A barra do esqueleto também é usada pelas `loadingRows` do `DataTable` (D-19).

### ADR-0006 — estratégia de testes

9. **axe-core sem wrapper.** O axe-core é chamado direto por `src/test/accessibility.ts`, no lugar do `vitest-axe` (Interação 13 do registro de IA). No E2E, é injetado com `page.addScriptTag` para cobrir o contraste (NF-46). Já está no texto do ADR-0006 (commits `6b1b7c6` e `c94c7b5`).
10. **MSW 3: `onUnhandledFrame: 'error'`.** O ADR-0006 cita `onUnhandledRequest`, o nome da opção no MSW 2. No MSW 3 a opção é `onUnhandledFrame` (`src/test/setup.ts`), e o efeito é o mesmo: requisição sem handler falha o teste.
11. **E2E na porta 4174, sem reaproveitar servidor.** O `webServer` do Playwright roda `pnpm build && pnpm preview --port 4174 --strictPort`, com `baseURL` `http://localhost:4174` e `reuseExistingServer: false`. **Motivo:** com a porta padrão do preview (4173) e reaproveitamento ligado, o E2E chegou a testar um build antigo que já estava rodando nessa porta. Com uma porta própria e servidor sempre novo, o E2E sempre testa o build que ele mesmo gerou. A porta 4173 continua sendo a do `pnpm preview` manual, como no README.

## Consequências

- (+) Os ADRs aceitos não são reescritos de novo; quem lê um ADR emendado é levado a este pela linha do topo.
- (+) A regra de `shared/ui` passa a refletir o código e é verificada pelo ESLint.
- (−) Para entender a decisão vigente, às vezes é preciso ler dois documentos.
- Próximas mudanças em ADRs aceitos seguem o mesmo caminho: novo ADR, sem editar o texto aceito.
