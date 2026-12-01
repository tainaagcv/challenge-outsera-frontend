import { screen, waitFor, within } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/accessibility'
import { moviesListHandler } from '../../test/apiHandlers'
import { apiUrl, buildMoviesPage } from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'

/** Substitui o handler da lista por um que guarda a query string de cada requisição. */
function recordListRequests() {
  const requests: string[] = []
  server.use(
    http.get(apiUrl(''), ({ request }) => {
      const search = new URL(request.url).searchParams
      requests.push(search.toString())
      return HttpResponse.json(
        buildMoviesPage({
          page: Number(search.get('page')),
          size: Number(search.get('size')),
        }),
      )
    }),
  )
  return requests
}

const table = () => screen.getByRole('table', { name: /^Movies, page/ })
/** Só as linhas de dados: o cabeçalho tem a linha de títulos e a de filtros. */
const bodyRows = () =>
  within(table().querySelector('tbody') as HTMLElement).getAllByRole('row')
const pagination = () =>
  within(screen.getByRole('navigation', { name: 'Pagination' }))

describe('MoviesPage', () => {
  beforeEach(() => {
    server.use(moviesListHandler)
  })

  it('lists ID, Year, Title and Winner? with Yes/No (CA-40)', async () => {
    renderApp('/movies')

    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['ID', 'Year', 'Title', 'Winner?'])
    expect(
      within(bodyRows()[0] as HTMLElement)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual(['1', '1980', 'Movie 1', 'Yes'])
    expect(
      within(bodyRows()[1] as HTMLElement).getAllByRole('cell')[3],
    ).toHaveTextContent('No')
  })

  it('requests page=0&size=15 and shows page 1 by default (CA-41)', async () => {
    const requests = recordListRequests()
    renderApp('/movies')

    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })
    expect(bodyRows()).toHaveLength(15)
    expect(requests).toEqual(['page=0&size=15'])
    expect(
      pagination().getByRole('button', { name: 'Page 1' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('goes to page N, requesting page=N-1 and updating the URL (CA-42)', async () => {
    const requests = recordListRequests()
    const { router, user } = renderApp('/movies')
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })

    await user.click(pagination().getByRole('button', { name: 'Page 3' }))

    await screen.findByRole('table', { name: 'Movies, page 3 of 14' })
    expect(router.state.location.search).toBe('?page=3')
    expect(requests).toEqual(['page=0&size=15', 'page=2&size=15'])
    expect(
      within(bodyRows()[0] as HTMLElement).getAllByRole('cell')[0],
    ).toHaveTextContent('31')
  })

  it('disables next and last on the last page (CA-43)', async () => {
    renderApp('/movies?page=14')

    await screen.findByRole('table', { name: 'Movies, page 14 of 14' })
    expect(
      pagination().getByRole('button', { name: 'Next page' }),
    ).toHaveAttribute('aria-disabled', 'true')
    expect(
      pagination().getByRole('button', { name: 'Last page' }),
    ).toHaveAttribute('aria-disabled', 'true')
    expect(bodyRows()).toHaveLength(206 - 13 * 15)
  })

  it('restores page and filters from the URL (CA-50)', async () => {
    const requests = recordListRequests()
    renderApp('/movies?page=3&year=1986&winner=true')

    await screen.findByRole('table')
    expect(requests).toEqual(['page=2&size=15&year=1986&winner=true'])
  })

  it.each([
    ['/movies?page=0', 'page=0&size=15', ''],
    ['/movies?page=-2&year=12', 'page=0&size=15', ''],
    ['/movies?page=abc&winner=maybe&foo=bar', 'page=0&size=15', ''],
    [
      '/movies?page=2&year=1986&winner=yes',
      'page=1&size=15&year=1986',
      '?page=2&year=1986',
    ],
  ])(
    'normalizes %s without sending invalid parameters (CA-51)',
    async (path, expectedRequest, expectedSearch) => {
      const requests = recordListRequests()
      const { router } = renderApp(path)

      await screen.findByRole('table')
      await waitFor(() =>
        expect(router.state.location.search).toBe(expectedSearch),
      )
      expect(router.state.historyAction).toBe('REPLACE')
      expect(requests).toEqual([expectedRequest])
    },
  )

  it('shows its own message with a way back for a page beyond the last (CA-52)', async () => {
    const { router, user } = renderApp('/movies?page=99')

    expect(
      await screen.findByText('Page 99 does not exist.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('No movies found.')).not.toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Movies' })).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Pagination' }),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Go to the first page' }),
    )

    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })
    expect(router.state.location.search).toBe('')
  })

  it('keeps the previous page visible while the next loads (CA-53)', async () => {
    let releasePage2: () => void = () => {}
    server.use(
      http.get(apiUrl(''), async ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        if (page === 1)
          await new Promise<void>((resolve) => (releasePage2 = resolve))
        return HttpResponse.json(buildMoviesPage({ page, size: 15 }))
      }),
    )
    const { user } = renderApp('/movies')
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })

    await user.click(pagination().getByRole('button', { name: 'Page 2' }))

    expect(await screen.findByText('Updating…')).toBeInTheDocument()
    // D-17: tabela e paginação continuam descrevendo a mesma página (a exibida).
    expect(table()).toHaveAccessibleName('Movies, page 1 of 14')
    expect(
      pagination().getByRole('button', { name: 'Page 1' }),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      within(bodyRows()[0] as HTMLElement).getAllByRole('cell')[0],
    ).toHaveTextContent('1')

    releasePage2()
    await screen.findByRole('table', { name: 'Movies, page 2 of 14' })
    expect(screen.queryByText('Updating…')).not.toBeInTheDocument()
    expect(
      pagination().getByRole('button', { name: 'Page 2' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('never lets a stale response replace the current page (CA-53)', async () => {
    server.use(
      http.get(apiUrl(''), async ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        if (page === 1) await delay(100) // página 2 responde depois da 3
        return HttpResponse.json(buildMoviesPage({ page, size: 15 }))
      }),
    )
    const { user } = renderApp('/movies')
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })

    await user.click(pagination().getByRole('button', { name: 'Page 2' }))
    await user.click(pagination().getByRole('button', { name: 'Page 3' }))

    await screen.findByRole('table', { name: 'Movies, page 3 of 14' })
    await delay(150)
    expect(table()).toHaveAccessibleName('Movies, page 3 of 14')
    expect(
      within(bodyRows()[0] as HTMLElement).getAllByRole('cell')[0],
    ).toHaveTextContent('31')
  })

  it('restores the previous page with browser back and forward (CA-54)', async () => {
    const { router, user } = renderApp('/movies')
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })
    await user.click(pagination().getByRole('button', { name: 'Page 2' }))
    await screen.findByRole('table', { name: 'Movies, page 2 of 14' })

    await router.navigate(-1)
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })

    await router.navigate(1)
    await screen.findByRole('table', { name: 'Movies, page 2 of 14' })
  })

  it('shows a recoverable error with a retry button', async () => {
    server.use(
      http.get(apiUrl(''), () => HttpResponse.json({}, { status: 503 }), {
        once: true,
      }),
    )
    const { user } = renderApp('/movies')

    expect(
      await screen.findByText('Unable to load movies. Please try again.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })

  it('has no detectable accessibility violations (CA-71)', async () => {
    const { container } = renderApp('/movies')
    await screen.findByRole('table')

    await expectNoAccessibilityViolations(container)
  })

  it('does not offer "Go to the first page" when a filter has no results on page 3 (CA-52)', async () => {
    server.use(
      http.get(apiUrl(''), ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        return HttpResponse.json(
          buildMoviesPage({ page, size: 15, totalElements: 0 }),
        )
      }),
    )
    renderApp('/movies?page=3&year=1979')

    expect(await screen.findByText('No movies found.')).toBeInTheDocument()
    expect(screen.queryByText(/does not exist/)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Go to the first page' }),
    ).not.toBeInTheDocument()
  })

  it('uses "No movies found." when the query itself has no results (CA-52)', async () => {
    server.use(
      http.get(apiUrl(''), () =>
        HttpResponse.json(
          buildMoviesPage({ page: 0, size: 15, totalElements: 0 }),
        ),
      ),
    )
    renderApp('/movies?year=1979')

    expect(await screen.findByText('No movies found.')).toBeInTheDocument()
    expect(screen.queryByText(/does not exist/)).not.toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Movies' })).toBeInTheDocument()
  })

  it.each([
    [
      'empty',
      () =>
        HttpResponse.json(
          buildMoviesPage({ page: 0, size: 15, totalElements: 0 }),
        ),
    ],
    ['error', () => HttpResponse.json({}, { status: 503 })],
  ])(
    'has no detectable accessibility violations in the %s state (CA-71)',
    async (_, resolver) => {
      server.use(http.get(apiUrl(''), resolver))
      const { container } = renderApp('/movies')
      await screen.findByText(/No movies found\.|Unable to load movies/)

      await expectNoAccessibilityViolations(container)
    },
  )

  it('shows 15 hidden skeleton rows on the first load, announcing loading (D-19)', async () => {
    let release: () => void = () => {}
    server.use(
      http.get(apiUrl(''), async () => {
        await new Promise<void>((resolve) => (release = resolve))
        return HttpResponse.json(buildMoviesPage({ page: 0, size: 15 }))
      }),
    )
    const { container } = renderApp('/movies')

    const status = await screen.findByText('Loading…')
    expect(status).toHaveAttribute('role', 'status')
    expect(status).toHaveClass('visually-hidden')
    const skeleton = container.querySelectorAll('tbody tr[aria-hidden="true"]')
    expect(skeleton).toHaveLength(15)
    expect(
      screen.getByRole('textbox', { name: 'Filter by year' }),
    ).toBeInTheDocument()

    release()
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })
    expect(
      container.querySelectorAll('tbody tr[aria-hidden="true"]'),
    ).toHaveLength(0)
  })

  it('shows the skeleton, not the previous rows, when a filter changes (D-19)', async () => {
    let releaseFiltered: () => void = () => {}
    server.use(
      http.get(apiUrl(''), async ({ request }) => {
        const search = new URL(request.url).searchParams
        if (search.get('winner') === 'true') {
          await new Promise<void>((resolve) => (releaseFiltered = resolve))
        }
        return HttpResponse.json(
          buildMoviesPage({ page: Number(search.get('page')), size: 15 }),
        )
      }),
    )
    const { container, user } = renderApp('/movies?page=2')
    await screen.findByRole('table', { name: 'Movies, page 2 of 14' })

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by winner' }),
      'Yes',
    )

    expect(await screen.findByText('Loading…')).toBeInTheDocument()
    expect(screen.queryByText('Updating…')).not.toBeInTheDocument()
    expect(
      container.querySelectorAll('tbody tr[aria-hidden="true"]'),
    ).toHaveLength(15)
    expect(screen.queryByText('Movie 16')).not.toBeInTheDocument()

    releaseFiltered()
    await screen.findByRole('table', { name: 'Movies, page 1 of 14' })
  })
})
