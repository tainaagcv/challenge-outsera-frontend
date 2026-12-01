import type { Page } from '@playwright/test'
import {
  API_ORIGIN,
  apiUrl,
  buildMoviesPage,
  producerIntervals,
  studiosWithWinCount,
  winnersOf1990,
  yearsWithMultipleWinners,
} from '../src/test/fixtures/api'

/** Responde os endpoints do Dashboard com as fixtures (D-14: sem rede nem API real). */
export async function mockDashboardApi(page: Page) {
  await page.route(apiUrl('/yearsWithMultipleWinners'), (route) =>
    route.fulfill({ json: yearsWithMultipleWinners }),
  )
  await page.route(apiUrl('/studiosWithWinCount'), (route) =>
    route.fulfill({ json: studiosWithWinCount }),
  )
  await page.route(apiUrl('/maxMinWinIntervalForProducers'), (route) =>
    route.fulfill({ json: producerIntervals }),
  )
  await page.route(`${apiUrl('/winnersByYear')}?*`, (route) => {
    const year = new URL(route.request().url()).searchParams.get('year')
    return route.fulfill({ json: year === '1990' ? winnersOf1990 : [] })
  })
}

/**
 * Responde a lista paginada (`/api/movies?page=&size=`) com `buildMoviesPage`.
 * `totalElements` permite simular, por exemplo, uma consulta sem resultado.
 */
export async function mockMoviesListApi(
  page: Page,
  { totalElements }: { totalElements?: number } = {},
) {
  await page.route(
    (url) => url.origin === API_ORIGIN && url.pathname === '/api/movies',
    (route) => {
      const params = new URL(route.request().url()).searchParams
      return route.fulfill({
        json: buildMoviesPage({
          page: Number(params.get('page')),
          size: Number(params.get('size')),
          totalElements,
        }),
      })
    },
  )
}
