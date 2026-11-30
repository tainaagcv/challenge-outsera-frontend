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

**Próximo passo:** incremento 1 (base do projeto), após autorização da usuária.
