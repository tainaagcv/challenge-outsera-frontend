/**
 * Fixtures derivadas de respostas reais da API em 2026-11-30 (docs/specs/api-contracts.md).
 * Compartilhadas entre testes unitários (MSW) e E2E (page.route). Não são contrato.
 */
export const API_ORIGIN = 'https://challenge.outsera.tech'
export const apiUrl = (path: string) => `${API_ORIGIN}/api/movies${path}`

export const moviesPage = {
  content: [
    {
      id: 1,
      year: 1980,
      title: "Can't Stop the Music",
      studios: ['Associated Film Distribution'],
      producers: ['Allan Carr'],
      winner: true,
    },
    {
      id: 2,
      year: 1980,
      title: 'Cruising',
      studios: ['Lorimar Productions', 'United Artists'],
      producers: ['Jerry Weintraub'],
      winner: false,
    },
    {
      id: 3,
      year: 1980,
      title: 'The Formula',
      studios: ['MGM', 'United Artists'],
      producers: ['Steve Shagan'],
      winner: false,
    },
  ],
  pageable: {
    offset: 0,
    pageNumber: 0,
    pageSize: 15,
    paged: true,
    unpaged: false,
    sort: { empty: true, sorted: false, unsorted: true },
  },
  sort: { empty: true, sorted: false, unsorted: true },
  totalElements: 206,
  totalPages: 14,
  number: 0,
  size: 15,
  numberOfElements: 3,
  first: true,
  last: false,
  empty: false,
}

export const yearsWithMultipleWinners = {
  years: [
    { year: 1986, winnerCount: 2 },
    { year: 1990, winnerCount: 2 },
    { year: 2015, winnerCount: 2 },
  ],
}

export const studiosWithWinCount = {
  studios: [
    { name: 'Columbia Pictures', winCount: 7 },
    { name: 'Paramount Pictures', winCount: 6 },
    { name: 'Warner Bros.', winCount: 5 },
    { name: '20th Century Fox', winCount: 4 },
    { name: 'MGM', winCount: 3 },
  ],
}

export const producerIntervals = {
  min: [
    {
      producer: 'Joel Silver',
      interval: 1,
      previousWin: 1990,
      followingWin: 1991,
    },
  ],
  max: [
    {
      producer: 'Matthew Vaughn',
      interval: 13,
      previousWin: 2002,
      followingWin: 2015,
    },
  ],
}

export const winnersOf1990 = [
  {
    id: 56,
    year: 1990,
    title: 'The Adventures of Ford Fairlane',
    studios: ['20th Century Fox'],
    producers: ['Joel Silver', 'Steven Perry'],
    winner: true,
  },
  {
    id: 57,
    year: 1990,
    title: "Ghosts Can't Do It",
    studios: ['Triumph Releasing'],
    producers: ['Bo Derek'],
    winner: true,
  },
]

/** 400 em `application/problem+json` (parâmetro ausente ou não convertível). */
export const problemDetailsError = {
  detail: "Failed to convert 'year' with value: 'abc'",
  instance: '/api/movies',
  status: 400,
  title: 'Bad Request',
}

/** `ApiErrorResponse` (404 e 500). */
export const legacyServerError = {
  status: '500 INTERNAL_SERVER_ERROR',
  timestamp: '2026-11-30 19:08',
  message: 'Page index must not be less than zero',
}

/**
 * Gera uma página no formato `PageMovieResponse` para qualquer `page`/`size`,
 * imitando o comportamento observado da API (ordem por id; página além do fim vazia).
 */
export function buildMoviesPage({
  page,
  size,
  totalElements = 206,
}: {
  page: number
  size: number
  totalElements?: number
}) {
  const totalPages = Math.ceil(totalElements / size)
  const firstId = page * size + 1
  const count = Math.max(0, Math.min(size, totalElements - page * size))
  const content = Array.from({ length: count }, (_, index) => {
    const id = firstId + index
    return {
      id,
      year: 1980 + Math.floor((id - 1) / 5),
      title: `Movie ${id}`,
      studios: ['Studio'],
      producers: ['Producer'],
      winner: id % 5 === 1,
    }
  })

  return {
    content,
    totalElements,
    totalPages,
    number: page,
    size,
    numberOfElements: count,
    first: page === 0,
    last: page >= totalPages - 1,
    empty: count === 0,
  }
}
