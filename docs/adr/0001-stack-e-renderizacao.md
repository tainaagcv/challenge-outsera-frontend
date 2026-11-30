# ADR-0001: Stack e renderização

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** RF-01 a RF-07, RNF-01 a RNF-05, D-01

## Contexto

SPA de duas views só de leitura sobre uma API pública com CORS aberto (verificado em 2026-11-30 para origem externa). Sem SEO, autenticação, segredos ou processamento no servidor. O PDF não exige framework; o título dos mockups é "Frontend Angular Test". A usuária indicou preferência por React em 2026-11-30.

## Critérios

Aderência ao desafio, simplicidade, manutenção, testabilidade, acessibilidade, desempenho mensurável, ecossistema e custo de configuração.

## Opções

| Opção | Prós | Contras |
|---|---|---|
| **React + Vite + TS, CSR** | Configuração mínima; testes idiomáticos (Vitest + Testing Library + MSW); build estático; ecossistema amplo | Contraria a pista "Angular" do mockup |
| Angular (CLI) | Aderência ao mockup; estrutura opinativa completa | Mais cerimônia para 2 views; não é a stack escolhida pela usuária |
| Vue 3 / Svelte 5 + Vite | Leves e simples | Sem vantagem concreta aqui; ecossistema de teste menor (Svelte) |
| Next.js (SSR ou static export) | Útil com SEO ou dados no servidor | Runtime e fronteira servidor/cliente sem requisito que os justifique |

## Decisão

React (versão estável atual) + Vite + TypeScript, renderizado no cliente, publicado como arquivos estáticos. Roteamento com React Router.

Configuração do TypeScript (decidida pela usuária em 2026-11-30):

| Opção | Valor | Motivo |
|---|---|---|
| `strict` | `true` | Padrão do template; obriga a tratar `null`/`undefined` (painel sem dados, filtros opcionais, `winner=false` × ausente) |
| `noUncheckedIndexedAccess` | `true` | Acesso por índice vira `T \| undefined` (ex.: `studios[2]` com menos de 3 estúdios) |
| `noUnusedLocals`, `noUnusedParameters` | `true` | Já vêm no template |
| `exactOptionalPropertyTypes` | `false` | Atrito com bibliotecas e ganho pequeno neste escopo |

## Consequências

- (+) Sem servidor de aplicação; `npm run build` gera `dist/` servível por qualquer host estático.
- (+) Menor superfície de configuração e manutenção.
- (−) Se a vaga for Angular, a aderência ao contexto cai. Mitigação: confirmar com o recrutador; este ADR registra que o enunciado não exige framework.
- (−) Conteúdo depende de JavaScript e de a API aceitar CORS do domínio publicado. Reavaliar SSR/BFF se o CORS for restringido ou se surgir requisito de SEO.
- O código fica em repositório público (D-12); deploy é opcional. Se houver deploy, o host estático precisa de fallback de rota para `index.html`. O `pnpm preview` local já faz esse fallback e é usado pelo E2E (D-14).
