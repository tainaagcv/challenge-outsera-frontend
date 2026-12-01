# Requisitos

- **Status:** Aceito em 2026-11-30
- **Fonte:** `Avaliação Outsera - Front-End.pdf` (6 páginas, texto e anexos visuais 1 e 2), lido em 2026-11-30.
- **Convenção:** `RF`/`RNF`/`IA` = exigência explícita do PDF. `D-xx` = decisão complementar tomada pela usuária (não consta no PDF), com status, justificativa e consequências na seção 7.

## 1. Problema

Interface para consultar os indicados e vencedores da categoria Pior Filme do Golden Raspberry Awards, consumindo a API pública `https://challenge.outsera.tech/api/movies`. Duas views (Dashboard e Lista de filmes), um menu entre elas, testes unitários, README e registro do uso de IA no repositório.

## 2. Requisitos funcionais (PDF)

| ID | Requisito | Origem |
|---|---|---|
| RF-01 | A aplicação tem duas views: Dashboard e Lista de todos os filmes. | p.1 §1 |
| RF-02 | A página possui um menu com links para as views. | p.1 §1; anexos 1 e 2 |
| RF-03 | Os dados vêm da API `https://challenge.outsera.tech/api/movies` (detalhes em `api-contracts.md`). | p.1 §1; p.3–5 §5 |
| RF-04 | Dashboard composto por 4 painéis, conforme o anexo 1. | p.1 §2.1 |
| RF-04a | Painel: tabela com os anos que tiveram mais de um vencedor. | p.1 §2.1 |
| RF-04b | Painel: tabela com os três estúdios com mais vitórias. | p.1 §2.1 |
| RF-04c | Painel: tabelas com os produtores de maior e de menor intervalo entre vitórias. | p.1 §2.1 |
| RF-04d | Painel: tabela com os vencedores de um ano selecionado por campo de busca. | p.1 §2.1 |
| RF-05 | View de lista de todos os filmes, conforme o anexo 2, com paginação. | p.1 §2.2 |
| RF-05a | Filtro por ano. | p.1 §2.2 |
| RF-05b | Filtro por vencedor. | p.1 §2.2 |
| RF-06 | Testes unitários de todas as funcionalidades. | p.1 §1 e §2.3 |
| RF-07 | Arquivo README com instruções para rodar o projeto. | p.1 §1 |

## 3. Requisitos não funcionais (PDF)

Detalhados em `non-functional-requirements.md`.

| ID | Requisito | Origem |
|---|---|---|
| RNF-01 | Responsividade mínima 768×1280. | p.2 §3.1 |
| RNF-02 | Qualidade de código (legibilidade, lógica, indentação). | p.2 §3.2 |
| RNF-03 | Boas práticas de implementação. | p.2 §3.3 |
| RNF-04 | Documentação. | p.2 §3.4 |
| RNF-05 | Código-fonte em repositório git (GitHub, GitLab, Bitbucket etc.). | p.2 §3.5 |

## 4. Uso de IA (PDF)

| ID | Requisito | Origem |
|---|---|---|
| IA-01 | O uso de ferramentas de IA é obrigatório e será avaliado. | p.2 §4.1 |
| IA-02 | O repositório contém registro das interações com o agente (logs, lista de prompts/skills ou histórico). | p.2 §4.2 |
| IA-03 | Qualidade e desempenho do código avaliados como numa revisão de código tradicional. | p.2 §4.3 |

## 5. O que os anexos mostram (orientação visual, não pixel perfect)

**Anexo 1 — Dashboard**
- Barra superior com título; menu lateral à esquerda com "Dashboard" e "List".
- Grade 2×2 de painéis:
  - "List years with multiple winners": colunas *Year*, *Win Count*.
  - "Top 3 studios with winners": colunas *Name*, *Win Count*.
  - "Producers with longest and shortest interval between wins": subtítulos *Maximum* e *Minimum*, cada um com colunas *Producer*, *Interval*, *Previous Year*, *Following Year*.
  - "List movie winners by year": campo "Search by year" com botão (ícone de lupa) e tabela *Id*, *Year*, *Title*.

**Anexo 2 — Lista**
- Título "List movies"; colunas *ID*, *Year*, *Title*, *Winner?*.
- Filtro de ano como campo de texto no cabeçalho da coluna *Year* ("Filter by year").
- Filtro de vencedor como select no cabeçalho da coluna *Winner?* (placeholder "Yes/No").
- Coluna *Winner?* exibe "Yes"/"No".
- 15 linhas visíveis por página.
- Paginação: primeira, anterior, números de página, próxima, última.

**Observação:** o título dos mockups é "Frontend Angular Test". O enunciado não exige framework; ver D-01.

## 6. Divergências entre PDF e API real

| ID | Divergência | Tratamento |
|---|---|---|
| DV-01 | `/winnersByYear`: o PDF mostra um objeto; o OpenAPI e a API real retornam **array** (1990 e 1986 têm 2 vencedores). | Seguir o OpenAPI e a API real: o OpenAPI prevalece sobre o PDF em divergência (decisão da usuária). |
| DV-02 | `/studiosWithWinCount` retorna todos os estúdios (28 em 2026-11-30), não só três. | O cliente seleciona os 3 primeiros (D-06). |
| DV-03 | Exemplos JSON do PDF são ilustrativos (`"pageSize": 00`, ids repetidos). | Não usar como contrato. |

## 7. Decisões complementares

Decisões que não constam no PDF. Todas decididas pela usuária; status **Aceita** em 2026-11-30. Uma decisão aceita só muda por nova decisão registrada aqui e no `ai-usage.md`.

| ID | Decisão | Status | Justificativa | Consequências |
|---|---|---|---|---|
| D-01 | **Framework:** React + Vite + TypeScript, renderizado no cliente (ADR-0001). | Aceita | O PDF não exige framework. Duas views só de leitura, sem SEO nem autenticação: CSR é suficiente e tem a menor complexidade. | O título "Frontend Angular Test" dos mockups não é tratado como requisito; se a vaga exigir Angular, a aderência ao contexto cai. Registrado no ADR-0001. |
| D-02 | **Tamanho de página:** 15 itens, fixo. | Aceita | O anexo 2 mostra 15 linhas por página. | `size=15` em toda requisição da lista; sem seletor de tamanho. |
| D-03 | **Numeração da página:** 1-based na interface e na URL (`?page=N`), convertida para `page=N-1` na API. | Aceita | Numeração natural para o usuário; a API é 0-based. | Conversão num único ponto; `page` ausente ou inválido na URL é normalizado para 1. |
| D-04 | **Filtro de vencedor:** opções "Yes/No" (todos, placeholder do anexo), "Yes" e "No". "Yes" → `winner=true`; "No" → `winner=false`; todos → parâmetro omitido. | Aceita | O anexo mostra um select "Yes/No"; o usuário precisa conseguir voltar a "todos". | `winner=false` e a ausência de `winner` são estados diferentes, na URL e na requisição. |
| D-05 | **Filtro de ano da lista:** aplicado automaticamente após **debounce de 300 ms** sem digitação. Valor válido = inteiro positivo de 4 dígitos ou campo vazio (remove o filtro). Entrada inválida **não gera requisição**, mostra mensagem de validação associada ao campo e **mantém os resultados do último filtro aplicado** (URL inalterada). | Aceita | O anexo não mostra botão no filtro da lista; o debounce evita uma requisição por tecla. | **O debounce não é o timeout HTTP (D-16):** o debounce é uma espera no navegador *antes* de qualquer requisição, para o usuário terminar de digitar; o timeout é o prazo máximo de uma requisição *já enviada*. São independentes. Testes usam fake timers; valores intermediários ("1", "19", "198") não geram requisição. |
| D-06 | **Empate no top 3:** ordenar por `winCount` decrescente e, em empate, por `name` crescente (ordem alfabética); exibir os 3 primeiros. | Aceita | Resultado determinístico e testável. | Um estúdio empatado com o 3º lugar pode ficar de fora; limitação documentada no README. |
| D-07 | **Busca por ano no Dashboard:** submissão explícita por botão ou Enter; aceita inteiro positivo de 4 dígitos; entrada inválida mostra validação e não gera requisição. **Campo em branco reseta a busca** (ao apagar o texto ou ao submeter vazio): remove resultados e validação, volta à dica inicial e não gera requisição (decisão da usuária em 2026-11-30). | Aceita | O anexo mostra campo com botão de busca; apagar o campo é a forma natural de limpar a busca. | Ano válido sem vencedores (`[]`) mostra estado vazio, distinto de erro. Campo vazio não é tratado como entrada inválida. Entrada inválida depois de uma busca válida **mantém os resultados anteriores** na tela, junto da mensagem de validação: é a mesma regra do filtro da lista (D-05), e a coluna Year (e a legenda "Winners of &lt;ano&gt;", lida pelo leitor de tela) mostra de que ano são os resultados (usuária, 2026-11-30, incremento 9). |
| D-08 | **Idioma da interface:** inglês. | Aceita | Os anexos estão em inglês. | Textos de vazio e erro em inglês ("No results found", "Unable to load data. Please try again", adaptados ao contexto); documentação do repositório em português. |
| D-09 | **Abaixo de 768 px:** preservar usabilidade, sem layout mobile dedicado. | Aceita | O PDF fixa 768×1280 como mínimo. | Tabelas podem rolar horizontalmente dentro do próprio contêiner; a página não pode quebrar. |
| D-10 | **Retentativa somente manual**, apenas para falhas recuperáveis: rede, timeout, HTTP 408, 429 e 5xx. **Sem retry automático.** | Aceita | Comportamento previsível e controlado pelo usuário; evita multiplicar requisições contra uma API instável. | TanStack Query com `retry: false`; o botão "Try again" chama `refetch()`. Demais 4xx e erro de contrato mostram erro sem botão de retentativa. |
| D-11 | **Intervalos de produtores:** exibir todas as entradas de `min` e `max` retornadas pela API, sem recalcular no cliente. | Aceita | O cálculo é responsabilidade do backend; empates são informação legítima. | As tabelas podem ter mais de uma linha. |
| D-12 | **Publicação:** código em **repositório público** acessível ao avaliador. Deploy do site é **opcional** e não é requisito para cumprir esta decisão. | Aceita | O PDF exige repositório git; deploy não é pedido. | README explica como rodar localmente. A usuária decidiu, no incremento 8, **não publicar o site**: a entrega é só o repositório. |
| D-13 | **Gerenciador de pacotes:** pnpm, com `pnpm-lock.yaml` versionado e versão fixada no campo `packageManager` do `package.json`. | Aceita | Instalações reproduzíveis e estritas (sem dependências fantasmas); CI com `--frozen-lockfile`. | O avaliador precisa de pnpm (via Corepack); o README documenta o pré-requisito. |
| D-14 | **E2E:** suíte Playwright **portátil**, com testes de fumaça executados no CI. Os testes iniciam o **preview local do build** e **interceptam as chamadas à API com fixtures** (`page.route`), sem depender da rede ou da API real. Nenhum caminho absoluto específico de máquina. | Aceita | Testa o navegador real (rotas, URL, responsividade) de forma determinística. | Requisição não interceptada para a API falha o teste. Configuração usa só caminhos relativos ao repositório e `baseURL` do preview. |
| D-15 | **CI** com lint, typecheck, testes com cobertura, build e E2E. **Cobertura mínima de 85%** de linhas e de branches. | Aceita | Torna cada commit verificável e a cobertura, um critério objetivo. | Escopo da cobertura definido em ADR-0006 e em NF-32; arquivos sem teste contam como 0%. |
| D-16 | **Timeout HTTP de 10 s:** a aplicação impõe o prazo máximo por requisição, **cancela a chamada ao expirar** e **distingue timeout** (erro recuperável, com retentativa manual) de **cancelamento por navegação/desmontagem** (não é erro e não aparece na interface). | Aceita — implementada no incremento 2 (`src/api/httpClient.ts`) | Sem prazo, uma requisição pendurada mantém a interface carregando indefinidamente. | Um teste que só injeta um erro chamado `TimeoutError` **não** comprova o timeout. A evidência exigida está em CA-63 e CA-64. |
| D-17 | **Paginação reflete a página exibida:** a paginação usa só o que veio da API para a página na tela — página atual (`number + 1`), `first`, `last` e `totalPages` —, não a página da URL. Botões indisponíveis — a página atual (com `aria-current="page"`) e primeira/anterior/próxima/última nos extremos — usam `aria-disabled="true"` (não `disabled`): continuam focáveis e não fazem nada ao serem ativados, para que quem os ativou pelo teclado não perca o foco (ajuste da usuária em 2026-11-30, no incremento 7). | Aceita (usuária, 2026-11-30) | Enquanto a próxima página carrega, a tabela continua mostrando a anterior (CA-53); se a paginação usasse a URL, marcaria outra página. Dados de uma mesma resposta não divergem. | A URL continua sendo a fonte de verdade da página *pedida* (ADR-0003); a paginação descreve a página *exibida*. Clicar na página atual não faz nada. |
| D-18 | **Erro inesperado de renderização:** usar o `ErrorBoundary` das rotas do React Router (sem biblioteca nova). Erro numa página troca só o conteúdo da página — barra superior e menu continuam; erro no próprio layout mostra uma tela simples no lugar de tudo. Mensagem em inglês ("Something went wrong."), com link para o Dashboard e botão para recarregar; o foco vai para o título. Nada de detalhes do erro na tela; no console, só em desenvolvimento. Navegar pelo menu limpa o erro. Erros de API continuam no `QueryState` (D-10). | Aceita (usuária, 2026-11-30) | Sem boundary próprio aparecia a tela padrão do React Router ("Unexpected Application Error!"), pensada para desenvolvimento e com detalhes técnicos. | O registro passa por um ponto único, `reportRenderError`, chamado pelo `onCaughtError` do `createRoot` com o erro e o `componentStack`; o `onError` do `RouterProvider` só desliga o log próprio do React Router, para o erro não aparecer duas vezes. Em desenvolvimento, o erro vai para o console. **Em produção, o erro não é enviado a lugar nenhum, de propósito:** telemetria está fora de escopo, e o `reportRenderError` é o ponto onde ela entraria. Revê a decisão da Interação 26 do registro de IA, que adiava o ErrorBoundary. |
| D-19 | **Carregamento da lista:** na troca de **página**, as linhas anteriores continuam visíveis com "Updating…" (CA-53); na troca de **filtro** (ano ou vencedor) e no primeiro carregamento, a tabela mostra **15 linhas de esqueleto** no lugar das linhas, ocultas do leitor de tela, com cabeçalho e filtros intactos e "Loading…" anunciado (oculto visualmente). | Aceita (usuária, 2026-11-30) | Dados de outro filtro na tela, mesmo com "Updating…", sugerem um resultado que não corresponde ao filtro escolhido; o esqueleto deixa claro que o resultado ainda não chegou e reserva o espaço das linhas. | `useMoviesPage` só reaproveita os dados anteriores (`placeholderData`) quando ano e vencedor são iguais; `DataTable` ganha `loadingRows`. |
| D-20 | **Título da aba por página:** cada rota define o próprio `<title>` no formato "&lt;página&gt; · Golden Raspberry Awards" — "Dashboard · Golden Raspberry Awards", "List movies · Golden Raspberry Awards" e "Page not found · Golden Raspberry Awards". As telas de erro inesperado (D-18), dentro do layout ou no lugar dele, usam "Something went wrong · Golden Raspberry Awards" (ampliação aprovada pela usuária na segunda autorrevisão do incremento 9). | Aceita (usuária, 2026-11-30) | Achado da autorrevisão (incremento 9): o título era o mesmo em todas as rotas; com ele, quem usa leitor de tela, histórico ou várias abas identifica a página (WCAG 2.4.2). Não estava na spec; aprovado pela usuária. | Usa o `<title>` do React 19 dentro de cada página (sem biblioteca); o React o leva para o `<head>`. O `<title>` do `index.html` continua como título enquanto o JavaScript carrega. Formato centralizado em `shared/pageTitle.ts`; coberto por testes unitários (`App.test.tsx`) e E2E (`smoke.spec.ts`). |

## 8. Fora de escopo

SEO, metadados Open Graph, autenticação, i18n, modo escuro, ordenação de colunas, busca textual por título, detalhe de filme (`/api/movies/{id}`), PWA/offline.

Exceção pontual de SEO (usuária, 2026-11-30): `public/robots.txt` liberando tudo e uma meta description no `index.html`, por serem achados do Lighthouse de custo mínimo (ver `docs/quality/performance-baseline.md`). Open Graph, sitemap e demais itens de SEO continuam fora de escopo.
