# ADR-0004: Validação de contratos e normalização de erros

> Emendado pelo [ADR-0008](0008-emendas-pos-aceitacao.md).

- **Status:** Accepted (2026-11-30)
- **Data:** 2026-11-30
- **Requisitos:** RF-03, CA-12, CA-60 a CA-63, NF-10

## Contexto

- O documento da API não é confiável: o PDF mostra `/winnersByYear` como objeto, a API retorna array (DV-01).
- O OpenAPI não marca campos como obrigatórios.
- A API usa dois formatos de erro (`problem+json` e `ApiErrorResponse`) e responde 500 para entrada inválida.
- JSON externo chega como `unknown`; tipos do TypeScript não validam nada em runtime.

## Opções

| Opção | Prós | Contras |
|---|---|---|
| Confiar nos tipos (`as Movie[]`) | Nenhum código extra | Erros de contrato estouram longe da origem; viola NF-10 |
| Type guards manuais | Zero dependências; comportamento explícito | ~150 linhas; interface e guard podem divergir; diagnóstico pobre |
| **Zod 4** | Schema e tipo numa definição (`z.infer`); ~30 linhas; erro indica o campo | Dependência; padrões a conhecer (remove campos desconhecidos; coerções) |
| Tipos gerados do OpenAPI | Tipos sempre alinhados ao documento | Não valida em runtime; o documento já se mostrou divergente |

## Decisão

- **Zod 4** para validar respostas **somente na fronteira** (`src/api`). Os tipos usados no app são `z.infer<typeof Schema>`; não há interfaces duplicadas.
- Schemas validam os campos que a UI consome; campos não usados (`sort`, `pageable`) não entram no schema.
- Sem `z.coerce`: a API já envia os tipos corretos; coerção esconderia mudanças de contrato.
- Um cliente HTTP pequeno (`api/httpClient.ts`) sobre `fetch`:
  - monta URL e query string;
  - impõe **timeout de 10 s** (D-16): um `AbortController` interno é abortado por `setTimeout` ao expirar e combinado com o `signal` do chamador (TanStack Query) via `AbortSignal.any`; o timer é limpo quando a requisição termina ou o chamador cancela. Usar `setTimeout` (e não `AbortSignal.timeout`) permite testar com fake timers;
  - **distingue timeout de cancelamento:** se o `signal` do chamador foi abortado (navegação, troca de filtro, desmontagem), relança o `AbortError` original, que o TanStack Query trata como cancelamento, sem estado de erro; se o motivo foi o timer interno, lança `ApiError` de tipo `timeout`, recuperável;
  - converte as demais falhas num único `ApiError { kind: 'http' | 'network' | 'timeout' | 'contract'; status?: number; retryable: boolean }`, com `retryable` verdadeiro só para rede, timeout, 408, 429 e 5xx (D-10);
  - reconhece os dois formatos de erro da API, sem expor `message`/`detail` na UI.
- Parâmetros de saída validados antes do envio (`page ≥ 0`, `1 ≤ size ≤ 100`, `year` de 4 dígitos, `winner` booleano).

## Consequências

- (+) Mudança de contrato falha cedo e com mensagem clara; testável com fixtures inválidas.
- (+) Menos código para o avaliador ler do que guards manuais.
- (−) Dependência adicional (~13 kB gzip; medir no build do incremento 2).
- (−) A UI trata um único tipo de erro; detalhes do servidor ficam só no console em desenvolvimento.
- Evidência do timeout (CA-63, CA-64): o teste mantém uma requisição pendente no MSW, avança o relógio e verifica que o `request.signal` foi de fato abortado aos 10 s, não antes. Injetar um erro chamado `TimeoutError` não comprova o comportamento.
- Implementado no incremento 2 (`src/api/httpClient.ts`), com a evidência acima em `src/api/httpClient.test.ts`.
