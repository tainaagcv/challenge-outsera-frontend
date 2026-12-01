import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { dashboardHandlers } from '../../test/apiHandlers'
import {
  apiUrl,
  legacyServerError,
  yearsWithMultipleWinners,
} from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'

const endpoint = apiUrl('/yearsWithMultipleWinners')
/** Região polite (NF-44) que contém a mensagem. */
const statusOf = (element: HTMLElement) =>
  element.closest('[role="status"]') as HTMLElement

const panel = () =>
  screen.getByRole('region', { name: 'List years with multiple winners' })

describe('YearsWithMultipleWinnersPanel', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers)
  })

  it('announces loading, then lists each year with its win count (CA-10, CA-20)', async () => {
    renderApp('/')

    expect(within(panel()).getByRole('status')).toHaveTextContent('Loading…')

    const table = await within(panel()).findByRole('table')
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows.map((row) => row.textContent)).toEqual(
      yearsWithMultipleWinners.years.map(
        ({ year, winnerCount }) => `${year}${winnerCount}`,
      ),
    )
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Year', 'Win Count'])
  })

  it('shows an empty state (CA-11)', async () => {
    server.use(http.get(endpoint, () => HttpResponse.json({ years: [] })))
    renderApp('/')

    expect(
      await within(panel()).findByText('No years with multiple winners found.'),
    ).toBeInTheDocument()
  })

  it('retries only when the user asks, for recoverable errors (CA-12, CA-13)', async () => {
    let attempts = 0
    server.use(
      http.get(endpoint, () => {
        attempts += 1
        return attempts === 1
          ? HttpResponse.json(legacyServerError, { status: 500 })
          : HttpResponse.json(yearsWithMultipleWinners)
      }),
    )
    const { user } = renderApp('/')

    const alert = statusOf(
      await within(panel()).findByText(
        /^Unable to load years with multiple winners\./,
      ),
    )
    expect(alert).toHaveTextContent(
      'Unable to load years with multiple winners. Please try again.',
    )
    expect(alert).not.toHaveTextContent(legacyServerError.message)
    expect(attempts).toBe(1)

    await user.click(within(panel()).getByRole('button', { name: 'Try again' }))

    expect(await within(panel()).findByRole('table')).toBeInTheDocument()
    expect(attempts).toBe(2)
  })

  it.each([
    ['HTTP 404', () => HttpResponse.json({}, { status: 404 })],
    ['a contract violation', () => HttpResponse.json({ years: 'oops' })],
  ])('shows %s without a retry button (D-10)', async (_, resolver) => {
    const handler = vi.fn(resolver)
    server.use(http.get(endpoint, handler))
    renderApp('/')

    const alert = statusOf(
      await within(panel()).findByText(
        /^Unable to load years with multiple winners\./,
      ),
    )
    expect(alert).toHaveTextContent(
      /^Unable to load years with multiple winners\.$/,
    )
    expect(within(panel()).queryByRole('button')).not.toBeInTheDocument()
    expect(handler).toHaveBeenCalledTimes(1)
  })
})
