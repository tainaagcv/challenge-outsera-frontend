import { act, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiUrl, buildMoviesPage } from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'
import { YEAR_FILTER_DEBOUNCE_MS } from './YearFilter'

/** Handler da lista que guarda a query string de cada requisição. */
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

/** Avança o relógio falso dentro de `act`, deixando React, TanStack Query e MSW processarem. */
async function advance(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms))
}

/** Processa o trabalho pendente sem mover o relógio (nenhum debounce dispara). */
async function settle() {
  for (let round = 0; round < 10; round += 1) await advance(0)
}

function render(path: string) {
  const result = renderApp(path, { advanceTimers: vi.advanceTimersByTime })
  return result
}

const yearInput = () => screen.getByRole('textbox', { name: 'Filter by year' })
const winnerSelect = () =>
  screen.getByRole('combobox', { name: 'Filter by winner' })
const tableName = () =>
  screen.getByRole('table', { name: /^Movies/ }).querySelector('caption')
    ?.textContent
const firstIdShown = () =>
  screen
    .getByRole('table', { name: /^Movies, page/ })
    .querySelector('tbody tr td')?.textContent

describe('movie list filters', () => {
  beforeEach(() => {
    // Só os timers: o debounce (D-05) e o agendamento do TanStack Query.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    // Depois de cada ação do userEvent, o Testing Library espera um
    // setTimeout(0) e só avança o relógio falso se existir um `jest` global.
    // Sem isso a espera nunca termina com os fake timers do Vitest.
    vi.stubGlobal('jest', {
      advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('shows the filters from the annex under the column headers', async () => {
    recordListRequests()
    render('/movies')
    await settle()

    const table = screen.getByRole('table', { name: 'Movies, page 1 of 14' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['ID', 'Year', 'Title', 'Winner?'])
    expect(yearInput()).toHaveAttribute('placeholder', 'Filter by year')
    expect(
      within(winnerSelect())
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Yes/No', 'Yes', 'No'])
  })

  it('applies the year exactly 300 ms after the last key, on page 0 (CA-44)', async () => {
    const requests = recordListRequests()
    const { router, user } = render('/movies?page=3')
    await settle()
    expect(requests).toEqual(['page=2&size=15'])

    await user.type(yearInput(), '1986')

    await advance(YEAR_FILTER_DEBOUNCE_MS - 1)
    await settle()
    expect(requests).toEqual(['page=2&size=15'])

    await advance(1)
    await settle()
    expect(requests).toEqual(['page=2&size=15', 'page=0&size=15&year=1986'])
    expect(router.state.location.search).toBe('?year=1986')
  })

  it('does not request intermediate values while typing (CA-44)', async () => {
    const requests = recordListRequests()
    const { user } = render('/movies')
    await settle()

    for (const key of ['1', '9', '8', '6']) {
      await user.type(yearInput(), key)
      await advance(YEAR_FILTER_DEBOUNCE_MS - 100)
    }
    await advance(YEAR_FILTER_DEBOUNCE_MS)
    await settle()

    expect(requests).toEqual(['page=0&size=15', 'page=0&size=15&year=1986'])
  })

  it('removes the year filter when the field is cleared (CA-45)', async () => {
    const requests = recordListRequests()
    const { router, user } = render('/movies?year=1986')
    await settle()

    await user.clear(yearInput())
    await advance(YEAR_FILTER_DEBOUNCE_MS)
    await settle()

    expect(requests).toEqual(['page=0&size=15&year=1986', 'page=0&size=15'])
    expect(router.state.location.search).toBe('')
  })

  it('validates an invalid year without a request, keeping the last results (CA-46)', async () => {
    const requests = recordListRequests()
    const { router, user } = render('/movies?page=2')
    await settle()

    await user.type(yearInput(), '198')
    await advance(YEAR_FILTER_DEBOUNCE_MS)
    await settle()

    const message = screen.getByText('Enter a 4-digit year.')
    expect(message).toHaveAttribute('role', 'status') // NF-44: polite
    expect(yearInput()).toHaveAttribute('aria-invalid', 'true')
    expect(yearInput()).toHaveAccessibleDescription('Enter a 4-digit year.')
    expect(requests).toEqual(['page=1&size=15'])
    expect(router.state.location.search).toBe('?page=2')
    expect(tableName()).toBe('Movies, page 2 of 14')
    expect(firstIdShown()).toBe('16')
  })

  it('hides the validation message while the user is typing again', async () => {
    recordListRequests()
    const { user } = render('/movies')
    await settle()

    await user.type(yearInput(), 'abc')
    await advance(YEAR_FILTER_DEBOUNCE_MS)
    expect(screen.getByText('Enter a 4-digit year.')).toBeInTheDocument()

    await user.clear(yearInput())
    await user.type(yearInput(), '19')

    expect(screen.queryByText('Enter a 4-digit year.')).not.toBeInTheDocument()
  })

  it.each([
    ['Yes', 'true'],
    ['No', 'false'],
  ])('applies "%s" immediately as winner=%s (CA-47)', async (label, value) => {
    const requests = recordListRequests()
    const { router, user } = render('/movies')
    await settle()

    await user.selectOptions(winnerSelect(), label)
    await settle()

    expect(requests).toEqual([
      'page=0&size=15',
      `page=0&size=15&winner=${value}`,
    ])
    expect(router.state.location.search).toBe(`?winner=${value}`)
  })

  it('omits winner when "Yes/No" (all) is selected (CA-47, D-04)', async () => {
    const requests = recordListRequests()
    const { router, user } = render('/movies?winner=false')
    await settle()

    await user.selectOptions(winnerSelect(), 'Yes/No')
    await settle()

    expect(requests).toEqual(['page=0&size=15&winner=false', 'page=0&size=15'])
    expect(router.state.location.search).toBe('')
  })

  it('combines year and winner in the same request (CA-48)', async () => {
    const requests = recordListRequests()
    const { user } = render('/movies?year=1986')
    await settle()

    await user.selectOptions(winnerSelect(), 'Yes')
    await settle()

    expect(requests.at(-1)).toBe('page=0&size=15&year=1986&winner=true')
  })

  it('resets to page 1 with a single request when a filter changes (CA-49)', async () => {
    const requests = recordListRequests()
    const { router, user } = render('/movies?page=5&winner=false')
    await settle()

    await user.selectOptions(winnerSelect(), 'Yes')
    await settle()

    expect(tableName()).toBe('Movies, page 1 of 14')
    expect(requests).toEqual([
      'page=4&size=15&winner=false',
      'page=0&size=15&winner=true',
    ])
    expect(router.state.location.search).toBe('?winner=true')
  })

  it('does not reset the page when the same year is applied again', async () => {
    const requests = recordListRequests()
    const { user } = render('/movies?page=3&year=1986')
    await settle()

    await user.clear(yearInput())
    await user.type(yearInput(), '1986')
    await advance(YEAR_FILTER_DEBOUNCE_MS)
    await settle()

    expect(requests).toEqual(['page=2&size=15&year=1986'])
  })

  it('shows the filters from the URL in the fields (CA-50)', async () => {
    recordListRequests()
    render('/movies?page=3&year=1986&winner=false')
    await settle()

    expect(yearInput()).toHaveValue('1986')
    expect(winnerSelect()).toHaveValue('false')
  })

  it('updates the fields with browser back and forward (CA-54)', async () => {
    recordListRequests()
    const { router, user } = render('/movies')
    await settle()

    await user.type(yearInput(), '1990')
    await advance(YEAR_FILTER_DEBOUNCE_MS)
    await settle()
    await user.selectOptions(winnerSelect(), 'Yes')
    await settle()
    expect(router.state.location.search).toBe('?year=1990&winner=true')

    await act(() => router.navigate(-1))
    await settle()
    expect(winnerSelect()).toHaveValue('')
    expect(yearInput()).toHaveValue('1990')

    await act(() => router.navigate(-1))
    await settle()
    expect(yearInput()).toHaveValue('')

    await act(() => router.navigate(2))
    await settle()
    expect(yearInput()).toHaveValue('1990')
    expect(winnerSelect()).toHaveValue('true')
  })

  it('keeps the filters available when the list is empty', async () => {
    server.use(
      http.get(apiUrl(''), () =>
        HttpResponse.json(
          buildMoviesPage({ page: 0, size: 15, totalElements: 0 }),
        ),
      ),
    )
    render('/movies?year=1979')
    await settle()

    expect(screen.getByText('No movies found.')).toBeInTheDocument()
    expect(yearInput()).toHaveValue('1979')
    expect(winnerSelect()).toBeEnabled()
  })
})
