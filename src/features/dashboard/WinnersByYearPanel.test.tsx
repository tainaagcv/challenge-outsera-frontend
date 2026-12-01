import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { dashboardHandlers } from '../../test/apiHandlers'
import { apiUrl, winnersOf1990 } from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'

const endpoint = apiUrl('/winnersByYear')
const panel = () =>
  screen.getByRole('region', { name: 'List movie winners by year' })
const input = () =>
  within(panel()).getByRole('textbox', { name: 'Search by year' })
const searchButton = () =>
  within(panel()).getByRole('button', { name: 'Search' })

describe('WinnersByYearPanel', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers)
  })

  it('shows a neutral hint before the first search (CA-29)', () => {
    renderApp('/')

    expect(
      within(panel()).getByText('Search for a year to see its winners.'),
    ).toBeInTheDocument()
    expect(
      within(panel()).queryByText(/Enter a 4-digit year/),
    ).not.toBeInTheDocument()
  })

  it('searches with the button and lists Id, Year and Title (CA-26)', async () => {
    const { user } = renderApp('/')

    await user.type(input(), '1990')
    await user.click(searchButton())

    const table = await within(panel()).findByRole('table')
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Id', 'Year', 'Title'])
    expect(
      within(table)
        .getAllByRole('row')
        .slice(1)
        .map((row) => row.textContent),
    ).toEqual(
      winnersOf1990.map(({ id, year, title }) => `${id}${year}${title}`),
    )
  })

  it('searches with Enter (CA-26)', async () => {
    const { user } = renderApp('/')

    await user.type(input(), '1990{Enter}')

    expect(await within(panel()).findByRole('table')).toBeInTheDocument()
  })

  it.each(['abc', '199', '19900', '0999'])(
    'validates %j without sending a request (CA-27)',
    async (value) => {
      const handler = vi.fn(() => HttpResponse.json(winnersOf1990))
      server.use(http.get(endpoint, handler))
      const { user } = renderApp('/')

      await user.type(input(), value)
      await user.click(searchButton())

      const message = within(panel()).getByText(
        'Enter a 4-digit year, for example 1990.',
      )
      expect(message).toHaveAttribute('role', 'status') // NF-44: polite
      expect(input()).toHaveAttribute('aria-invalid', 'true')
      expect(input()).toHaveAccessibleDescription(
        'Enter a 4-digit year, for example 1990.',
      )
      expect(handler).not.toHaveBeenCalled()
    },
  )

  it('resets the search when the field is cleared (D-07)', async () => {
    const handler = vi.fn(() => HttpResponse.json(winnersOf1990))
    server.use(http.get(endpoint, handler))
    const { user } = renderApp('/')

    await user.type(input(), '1990{Enter}')
    await within(panel()).findByRole('table')

    await user.clear(input())

    expect(within(panel()).queryByRole('table')).not.toBeInTheDocument()
    expect(
      within(panel()).getByText('Search for a year to see its winners.'),
    ).toBeInTheDocument()
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('clears a validation message when the field is emptied', async () => {
    const { user } = renderApp('/')

    await user.type(input(), 'abc')
    await user.click(searchButton())
    expect(
      within(panel()).getByText('Enter a 4-digit year, for example 1990.'),
    ).toBeInTheDocument()

    await user.clear(input())

    expect(
      within(panel()).queryByText('Enter a 4-digit year, for example 1990.'),
    ).not.toBeInTheDocument()
    expect(input()).toHaveAttribute('aria-invalid', 'false')
  })

  it('treats submitting a blank field as a reset, without validation or request', async () => {
    const handler = vi.fn(() => HttpResponse.json(winnersOf1990))
    server.use(http.get(endpoint, handler))
    const { user } = renderApp('/')

    await user.type(input(), '   ')
    await user.click(searchButton())

    expect(
      within(panel()).queryByText('Enter a 4-digit year, for example 1990.'),
    ).not.toBeInTheDocument()
    expect(
      within(panel()).getByText('Search for a year to see its winners.'),
    ).toBeInTheDocument()
    expect(handler).not.toHaveBeenCalled()
  })

  it('clears the validation message after a valid search', async () => {
    const { user } = renderApp('/')

    await user.type(input(), 'abc')
    await user.click(searchButton())
    await user.clear(input())
    await user.type(input(), '1990{Enter}')

    await within(panel()).findByRole('table')
    expect(input()).toHaveAttribute('aria-invalid', 'false')
    expect(
      within(panel()).queryByText('Enter a 4-digit year, for example 1990.'),
    ).not.toBeInTheDocument()
  })

  it('shows an empty state for a year without winners, distinct from an error (CA-28)', async () => {
    const { user } = renderApp('/')

    await user.type(input(), '2007{Enter}')

    expect(
      await within(panel()).findByText('No winners found for 2007.'),
    ).toBeInTheDocument()
    expect(
      within(panel()).queryByText(/Unable to load/),
    ).not.toBeInTheDocument()
  })

  it('shows a recoverable error with a retry button', async () => {
    server.use(
      http.get(endpoint, () => HttpResponse.json({}, { status: 503 }), {
        once: true,
      }),
    )
    const { user } = renderApp('/')

    await user.type(input(), '1990{Enter}')

    expect(
      await within(panel()).findByText(
        'Unable to load winners for 1990. Please try again.',
      ),
    ).toBeInTheDocument()
    await user.click(within(panel()).getByRole('button', { name: 'Try again' }))
    expect(await within(panel()).findByRole('table')).toBeInTheDocument()
  })
})
