# ADR-0007: Processo SDD e registro de IA

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** IA-01, IA-02, IA-03, RNF-04, RNF-05, NF-14, NF-30, NF-31, CA-75

## Contexto

O uso de IA é obrigatório e avaliado, assim como o código. O histórico git é a evidência verificável do processo: um histórico de poucos commits grandes não sustenta um registro de IA que descreve etapas incrementais.

## Opções

1. Desenvolver livremente e documentar no fim: o histórico não sustenta o processo.
2. **SDD com rastreabilidade**: especificação → ADRs → incrementos pequenos, cada um ligado a critérios de aceite, com commit e entrada no registro.

## Decisão

- Ordem: specs → ADRs → plano → implementação incremental. Nenhum código antes da aprovação das specs e dos ADRs.
- ADRs começam `Proposed` e mudam para `Accepted` só com aprovação explícita da usuária; mudanças posteriores geram novo ADR (`Superseded by`).
- Commits pequenos no padrão Conventional Commits, citando CA/ADR (ex.: `feat(dashboard): top 3 studios panel (CA-21..23)`).
- `docs/ai-usage.md` em ordem cronológica. Cada entrada: data, objetivo ou prompt resumido, decisões, arquivos alterados, comandos realmente executados e resultados. Nada retroativo ou inventado; nenhum segredo.
- CI desde o incremento 1, com as etapas de D-15 (lint, typecheck, cobertura ≥ 85%, build e E2E).
- Repositório publicado de forma acessível ao avaliador.

## Consequências

- (+) Histórico verificável e coerente com o registro.
- (−) Custo de disciplina por commit.
