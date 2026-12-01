# Critérios de aceite

- **Status:** Aceito em 2026-11-30
- Cada critério é observável e automatizável. Critérios ligados a uma decisão complementar citam o `D-xx` de `requirements.md`.
- Evidência padrão: teste de componente (Vitest + Testing Library + MSW) com fixtures próprias; jornadas no navegador real com Playwright (D-14). Nenhum teste depende da API real.
- Todos os critérios têm implementação; a evidência de cada um está na última coluna.

## Navegação (RF-01, RF-02)

| ID | Critério | Evidência |
|---|---|---|
| CA-01 | `/` exibe o Dashboard e `/movies` exibe a Lista. | Teste de rotas |
| CA-02 | O menu tem os links "Dashboard" e "List"; clicar navega sem recarregar a página. | Teste de componente |
| CA-03 | O link da view atual tem `aria-current="page"`. | Teste de componente |
| CA-04 | Rota inexistente mostra página "not found" com link para o Dashboard. | Teste de rotas |
| CA-05 | (D-18) Erro inesperado de renderização numa página mostra "Something went wrong." dentro do layout (barra superior e menu visíveis), com foco no título, link funcional para o Dashboard e botão para recarregar; nenhum detalhe do erro na tela; navegar pelo menu limpa o erro; axe sem violações. Erro no layout mostra a mesma mensagem numa tela simples, sem o menu. Erros de API não acionam o boundary. | `src/app/RouteErrorBoundary.test.tsx` (rota de teste que lança erro) |

## Estados comuns a todo painel e à lista (RF-03, RF-04, RF-05)

| ID | Critério | Evidência |
|---|---|---|
| CA-10 | Enquanto a requisição está pendente, a área mostra indicador de carregamento acessível (`aria-busy` ou texto). | MSW com atraso |
| CA-11 | Resposta vazia mostra mensagem de vazio específica do contexto, diferente da mensagem de erro. | MSW com payload vazio |
| CA-12 | Erro de rede, timeout, 4xx, 5xx ou payload fora do contrato mostra mensagem de erro sem detalhes internos da API. | MSW: `HttpResponse.error()`, 500 `ApiErrorResponse`, 400 `problem+json`, JSON inválido |
| CA-13 | (D-10) Erro recuperável (rede, timeout, 408, 429, 5xx) exibe botão "Try again"; clicar refaz a requisição. **Nenhuma retentativa automática:** sem clique, a API recebe exatamente 1 requisição. Demais 4xx e erro de contrato mostram erro **sem** botão de retentativa. | MSW conta requisições antes e depois do clique; fixtures 404 e payload inválido sem botão |
| CA-14 | Falha em um painel do Dashboard não impede os outros de exibirem dados. | MSW: 1 endpoint 500, 3 com sucesso |

## Dashboard (RF-04)

| ID | Critério | Evidência |
|---|---|---|
| CA-20 | (RF-04a) Tabela "List years with multiple winners" com colunas Year e Win Count, uma linha por item de `years`, na ordem recebida. | Fixture com 3 anos |
| CA-21 | (RF-04b) Tabela "Top 3 studios with winners" com colunas Name e Win Count e **exatamente 3 linhas** quando a API retorna ≥ 3 estúdios. | Fixture com 5 estúdios |
| CA-22 | (RF-04b, D-06) Ordenação por `winCount` desc e, em empate, por `name` asc, antes de pegar os 3 primeiros. | Teste unitário da função de seleção, com empate no 3º lugar |
| CA-23 | (RF-04b) Com menos de 3 estúdios, exibe os que existem; com 0, estado vazio. | Fixtures com 2 e 0 |
| CA-24 | (RF-04c) Duas tabelas, "Maximum" e "Minimum", com colunas Producer, Interval, Previous Year e Following Year. | Fixture |
| CA-25 | (RF-04c, D-11) Todas as entradas de `min` e `max` viram linhas; nenhum valor é recalculado no cliente. | Fixture com 2 produtores em `max` |
| CA-26 | (RF-04d, D-07) Digitar um ano de 4 dígitos e submeter pelo botão ou por Enter faz a requisição `winnersByYear?year=AAAA` e mostra tabela Id, Year, Title com uma linha por filme retornado. | Fixture 1990 com 2 filmes |
| CA-27 | (RF-04d, D-07) Entrada não numérica ou fora de 4 dígitos mostra mensagem de validação associada ao campo e **não faz requisição**. | MSW conta requisições = 0 |
| CA-28 | (RF-04d) Ano válido sem vencedores (`[]`) mostra "No winners found for AAAA", distinto de erro. | Fixture `[]` |
| CA-29 | (RF-04d, D-07) Antes da primeira busca, o painel mostra instrução neutra, não estado de erro nem de vazio. Deixar o campo em branco (apagando o texto ou submetendo vazio) reseta a busca: remove resultados e mensagem de validação, volta à instrução neutra e não faz requisição. | Teste de render inicial |

## Lista de filmes (RF-05)

| ID | Critério | Evidência |
|---|---|---|
| CA-40 | Tabela "List movies" com colunas ID, Year, Title, Winner?; Winner? exibe "Yes"/"No". | Fixture |
| CA-41 | (D-02, D-03) Sem parâmetros, a lista requisita `page=0&size=15` e a UI indica página 1. | MSW verifica query |
| CA-42 | Paginação com controles primeira, anterior, números, próxima, última (anexo 2). Clicar na página N requisita `page=N-1` e atualiza `?page=N` na URL. | Teste de componente |
| CA-43 | (D-17) Primeira/anterior indisponíveis quando a API indica `first`; próxima/última indisponíveis quando indica `last`; o botão da página exibida fica indisponível com `aria-current="page"`. Indisponível = `aria-disabled="true"`, focável e sem efeito ao ser ativado; depois de ativar um botão que fica indisponível (ex.: número de página, última), o foco permanece nele. Durante o carregamento de outra página, a paginação continua descrevendo a página exibida. | Fixture com `first`/`last`; teste com resposta atrasada |
| CA-44 | (RF-05a, D-05) Digitar um ano válido aplica o filtro **300 ms** após a última tecla, requisitando `year=AAAA` com `page=0`; antes de 300 ms não há requisição; valores intermediários ("1", "19", "198") não geram requisição. | Fake timers (avançar 299 ms → 0 requisições; 300 ms → 1) + contagem no MSW |
| CA-45 | (RF-05a) Limpar o ano remove o parâmetro `year` da requisição e da URL. | Teste de componente |
| CA-46 | (RF-05a, D-05) Ano inválido (não numérico, ≠ 4 dígitos, zero) não gera requisição, mostra mensagem de validação associada ao campo (`aria-describedby`/`aria-invalid`) e **mantém na tabela os resultados do último filtro aplicado**, com a URL inalterada. | MSW conta requisições; tabela e URL comparadas antes/depois |
| CA-47 | (RF-05b, D-04) O select de vencedor tem as opções "Yes/No" (todos), "Yes" e "No"; "Yes" envia `winner=true`, "No" envia `winner=false`, "todos" omite `winner`. | MSW verifica query |
| CA-48 | Filtros combinam (ano **e** vencedor na mesma requisição). | MSW verifica query |
| CA-49 | Mudar qualquer filtro volta para a página 1 numa única atualização (uma única requisição com os valores finais). | Contagem de requisições |
| CA-50 | Recarregar `/movies?page=3&year=1986&winner=true` restaura filtros e página, e os campos mostram esses valores. | Teste com rota inicial |
| CA-51 | Parâmetros inválidos na URL (`page=0`, `page=-2`, `page=abc`, `page` acima de 2147483647 — limite de int32 da API —, `year=12`, `winner=maybe`) são normalizados (página 1, filtro removido) e nunca chegam à API. | Teste unitário do parser + MSW |
| CA-52 | Página inexistente — há resultados, mas não na página pedida — mostra mensagem própria ("Page N does not exist.") com opção de voltar à página 1. Consulta sem resultado mostra "No movies found.", sem essa opção, em qualquer página. | Fixture `content: []`, `totalPages: 14`, `number: 99` |
| CA-53 | Durante a troca de página, os dados anteriores permanecem visíveis com indicação de atualização, e uma resposta antiga nunca substitui a da página atual. | MSW com atrasos diferentes |
| CA-54 | Voltar/avançar do navegador restaura a página e os filtros anteriores. | Teste com histórico de memória |
| CA-55 | (D-19) Ao mudar um filtro, as linhas anteriores somem e a tabela mostra 15 linhas de esqueleto (`aria-hidden`), sem "Updating…", com "Loading…" anunciado e cabeçalho e filtros visíveis, até o novo resultado chegar; no primeiro carregamento, o mesmo esqueleto. A troca de página continua como em CA-53. | `MoviesPage.test.tsx` (respostas retidas), `moviesQueries.test.ts`, `DataTable.test.tsx` |

## Fronteira da API (RF-03)

| ID | Critério | Evidência |
|---|---|---|
| CA-60 | Toda resposta é validada por schema antes de chegar à UI; payload fora do contrato vira `ApiError` de tipo `contract`. | Teste unitário dos endpoints |
| CA-61 | Os dois formatos de erro da API (`problem+json` e `ApiErrorResponse`) são normalizados em `ApiError`. | Teste unitário do cliente HTTP |
| CA-62 | O cliente nunca envia `page < 0`, `size < 1`, `size > 100`, `year` não inteiro de 4 dígitos ou `winner` diferente de `true`/`false`. | Teste unitário |
| CA-63 | (D-16) A aplicação impõe prazo máximo de **10 s** por requisição: ao expirar, a requisição em andamento é **efetivamente abortada** e o resultado é `ApiError` de tipo `timeout`, recuperável (CA-13). Antes de 10 s não há abort. **Não basta** injetar um erro chamado `TimeoutError`: o teste usa um handler MSW que nunca responde, avança o relógio e verifica que o `request.signal` recebido pelo handler foi abortado. | Fake timers + handler pendente no MSW; asserção sobre `request.signal.aborted` em 9 999 ms (`false`) e 10 000 ms (`true`) |

| CA-64 | (D-16) Cancelamento pelo chamador (navegação para outra view, troca de filtro/página, desmontagem do componente) aborta a requisição **sem** ser classificado como timeout nem erro: nenhuma mensagem de erro aparece e o timer de 10 s é liberado. | Teste do cliente HTTP abortando o `signal` do chamador; teste de componente navegando durante a requisição |

## Não funcionais

| ID | Critério | Evidência |
|---|---|---|
| CA-70 | (RNF-01, NF-01) Em 768×1280 e 1280×800 não há rolagem horizontal da página nas duas views (`document.documentElement.scrollWidth <= clientWidth`). | E2E Playwright (D-14) |
| CA-71 | (NF-45) axe sem violações nas duas views (estados de sucesso, vazio e erro). | axe-core via `src/test/accessibility.ts` (jsdom, sem contraste) e injetado no navegador real pelo E2E (`e2e/accessibility.ts`, com contraste — NF-46) |
| CA-72 | (NF-43) Menu, campos, select, botões e paginação operáveis só com teclado. | E2E `e2e/keyboard.spec.ts` (ordem de foco, Enter/setas, skip link) |
| CA-73 | (RF-06, D-15, NF-31) O CI executa, nesta ordem e com sucesso: instalação com `--frozen-lockfile`, lint, typecheck, testes com cobertura **≥ 85% de linhas e de branches** (escopo em NF-32), build e E2E. Qualquer etapa com falha reprova o CI. | Execução do CI |
| CA-74 | (RF-07, NF-20) Seguir só o README num clone limpo é suficiente para rodar, testar e gerar o build. | Execução manual registrada |
| CA-76 | (D-14) A suíte E2E roda num clone limpo, em qualquer máquina ou no CI, só com `pnpm install` + instalação dos navegadores do Playwright: inicia o preview local do build, intercepta toda chamada a `https://challenge.outsera.tech/api/**` com fixtures e falha se alguma requisição à API não for interceptada. Não há caminhos absolutos na configuração nem nos testes. Cobre ao menos: Dashboard com os 4 painéis, busca por ano, lista com paginação, filtros combinados refletidos na URL e reload preservando o estado. | Execução local e no CI; revisão da configuração |
| CA-77 | (RNF-05, D-12) O repositório é público e o README aponta para ele; um avaliador sem permissões especiais consegue clonar. Deploy não é exigido. | Clone anônimo do repositório |
| CA-75 | (IA-02) `docs/ai-usage.md` tem uma entrada por interação relevante, com objetivo, decisões, arquivos e comandos realmente executados. | Revisão |

## Matriz requisito → critérios

| Requisito | Critérios |
|---|---|
| RF-01 | CA-01, CA-04, CA-05 |
| RF-02 | CA-02, CA-03, CA-72 |
| RF-03 | CA-10 a CA-14, CA-60 a CA-64 |
| RF-04a | CA-20, CA-10 a CA-14 |
| RF-04b | CA-21 a CA-23 |
| RF-04c | CA-24, CA-25 |
| RF-04d | CA-26 a CA-29 |
| RF-05 | CA-40 a CA-43, CA-50 a CA-55 |
| RF-05a | CA-44 a CA-46, CA-48, CA-49 |
| RF-05b | CA-47 a CA-49 |
| RF-06 | Todos com evidência automatizada; CA-73, CA-76 |
| RF-07 | CA-74 |
| RNF-01 | CA-70 |
| RNF-02/03 | CA-73 + revisão de código |
| RNF-04 | CA-74, ADRs |
| RNF-05 | CA-77, CA-73 |
| IA-01/02 | CA-75 |
