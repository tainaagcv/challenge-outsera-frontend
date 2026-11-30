import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { dashboardHandlers } from '../../test/apiHandlers'
import { apiUrl } from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'

const endpoint = apiUrl('/studiosWithWinCount')
const panel = () =>
  screen.getByRole('region', { name: 'Top 3 studios with winners' })

async function bodyRows() {
  const table = await within(panel()).findByRole('table')
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.textContent)
}

describe('TopStudiosPanel', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers)
  })

  it('shows exactly the three studios with most wins (CA-21)', async () => {
    renderApp('/')

    expect(await bodyRows()).toEqual([
      'Columbia Pictures7',
      'Paramount Pictures6',
      'Warner Bros.5',
    ])
    expect(
      within(panel())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Name', 'Win Count'])
  })

  it('orders the API list before picking the top 3, breaking ties by name (CA-22)', async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json({
          studios: [
            { name: 'Zeta', winCount: 2 },
            { name: 'Alpha', winCount: 2 },
            { name: 'Omega', winCount: 9 },
            { name: 'Beta', winCount: 2 },
          ],
        }),
      ),
    )
    renderApp('/')

    expect(await bodyRows()).toEqual(['Omega9', 'Alpha2', 'Beta2'])
  })

  it('shows the studios available when there are fewer than three (CA-23)', async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json({ studios: [{ name: 'MGM', winCount: 3 }] }),
      ),
    )
    renderApp('/')

    expect(await bodyRows()).toEqual(['MGM3'])
  })

  it('shows an empty state when there are no studios (CA-23)', async () => {
    server.use(http.get(endpoint, () => HttpResponse.json({ studios: [] })))
    renderApp('/')

    expect(
      await within(panel()).findByText('No studios found.'),
    ).toBeInTheDocument()
  })
})
