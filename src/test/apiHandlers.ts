import { http, HttpResponse } from 'msw'
import {
  apiUrl,
  buildMoviesPage,
  producerIntervals,
  studiosWithWinCount,
  winnersOf1990,
  yearsWithMultipleWinners,
} from './fixtures/api'

/** Respostas de sucesso dos endpoints do Dashboard. Testes sobrescrevem com `server.use`. */
export const dashboardHandlers = [
  http.get(apiUrl('/yearsWithMultipleWinners'), () =>
    HttpResponse.json(yearsWithMultipleWinners),
  ),
  http.get(apiUrl('/studiosWithWinCount'), () =>
    HttpResponse.json(studiosWithWinCount),
  ),
  http.get(apiUrl('/maxMinWinIntervalForProducers'), () =>
    HttpResponse.json(producerIntervals),
  ),
  http.get(apiUrl('/winnersByYear'), ({ request }) => {
    const year = new URL(request.url).searchParams.get('year')
    return HttpResponse.json(year === '1990' ? winnersOf1990 : [])
  }),
]

/** Lista paginada: responde qualquer `page`/`size` com `buildMoviesPage`. */
export const moviesListHandler = http.get(apiUrl(''), ({ request }) => {
  const params = new URL(request.url).searchParams
  return HttpResponse.json(
    buildMoviesPage({
      page: Number(params.get('page')),
      size: Number(params.get('size')),
    }),
  )
})
