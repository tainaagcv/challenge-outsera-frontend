import { http, HttpResponse } from 'msw'
import {
  apiUrl,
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
