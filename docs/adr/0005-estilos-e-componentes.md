# ADR-0005: Estilos e componentes

> Emendado pelo [ADR-0008](0008-emendas-pos-aceitacao.md).

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** RF-04, RF-05 (anexos), RNF-01, NF-01 a NF-03, NF-40 a NF-46

## Contexto

Os anexos têm aparência de tabela simples com cabeçalho cinza, barra superior escura e menu lateral, sem exigência de pixel perfect. São poucas telas e nenhum componente complexo (sem modal, datepicker ou autocomplete).

## Opções

| Opção | Prós | Contras |
|---|---|---|
| **CSS Modules + variáveis CSS** | Nativo no Vite; escopo local; zero runtime; CSS padrão legível | Mais CSS escrito à mão |
| Tailwind CSS | Rápido para prototipar; tokens centralizados | Classes longas no JSX; mais uma ferramenta |
| Bootstrap / MUI | Componentes prontos; anexos lembram Bootstrap | Peso e estilos globais para poucas telas; acessibilidade depende da lib |
| CSS-in-JS | Estilo junto do componente | Custo de runtime sem ganho aqui |

## Decisão

CSS Modules, com tokens (cores, espaçamentos, raio, fontes) em variáveis CSS num `tokens.css` global, e componentes em HTML semântico. Justificativa da usuária: a aplicação tem duas views, tabelas, filtros e alguns estados visuais; é um escopo pequeno, e o Vite suporta CSS Modules nativamente. Layout com CSS Grid: dashboard em 1 coluna abaixo de 1024 px e 2×2 a partir de 1024 px. Componentes próprios e pequenos, todos em HTML nativo:

- `DataTable` (tabela semântica com `caption` e `th scope`)
- `Panel` (seção com título)
- `QueryState` (carregando, vazio, erro com retentativa)
- `Pagination` (`<nav aria-label="Pagination">` com botões)

## Consequências

- (+) Nenhuma dependência de UI; acessibilidade sob controle via HTML nativo.
- (−) Mais CSS manual que Tailwind.
- Tailwind foi considerado e não adotado: para este escopo, acrescentaria uma ferramenta sem ganho proporcional.
