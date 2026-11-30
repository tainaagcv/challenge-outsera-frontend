export const API_BASE_URL = 'https://challenge.outsera.tech/api/movies'

/** Prazo máximo de uma requisição já enviada (D-16). Não confundir com o debounce do filtro de ano (D-05). */
export const REQUEST_TIMEOUT_MS = 10_000

/** Limite do cliente: a API não limita `size` (docs/specs/api-contracts.md §6). */
export const MAX_PAGE_SIZE = 100
