import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { dashboardHandlers } from '../../test/apiHandlers'
import { apiUrl } from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'

const endpoint = apiUrl('/maxMinWinIntervalForProducers')
const panel = () =>
  screen.getByRole('region', {
    name: 'Producers with longest and shortest interval between wins',
  })

function rowsOf(tableName: string) {
  const table = within(panel()).getByRole('table', { name: tableName })
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    )
}

describe('ProducerIntervalsPanel', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers)
  })

  it('shows Maximum and Minimum tables with the API values (CA-24)', async () => {
    renderApp('/')

    await within(panel()).findByRole('table', { name: 'Maximum' })

    expect(
      within(within(panel()).getByRole('table', { name: 'Maximum' }))
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Producer', 'Interval', 'Previous Year', 'Following Year'])
    expect(rowsOf('Maximum')).toEqual([
      ['Matthew Vaughn', '13', '2002', '2015'],
    ])
    expect(rowsOf('Minimum')).toEqual([['Joel Silver', '1', '1990', '1991']])
  })

  it('keeps every tied producer and does not recalculate intervals (CA-25)', async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json({
          min: [
            {
              producer: 'A',
              interval: 1,
              previousWin: 2000,
              followingWin: 2001,
            },
          ],
          max: [
            // Valores propositalmente incoerentes: a interface não recalcula.
            {
              producer: 'B',
              interval: 99,
              previousWin: 1980,
              followingWin: 1981,
            },
            {
              producer: 'C',
              interval: 99,
              previousWin: 1990,
              followingWin: 2089,
            },
          ],
        }),
      ),
    )
    renderApp('/')

    await within(panel()).findByRole('table', { name: 'Maximum' })

    expect(rowsOf('Maximum')).toEqual([
      ['B', '99', '1980', '1981'],
      ['C', '99', '1990', '2089'],
    ])
  })

  it('shows an empty message for a side without producers', async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json({
          min: [],
          max: [
            {
              producer: 'B',
              interval: 5,
              previousWin: 1980,
              followingWin: 1985,
            },
          ],
        }),
      ),
    )
    renderApp('/')

    expect(
      await within(panel()).findByText('Minimum: no producers found.'),
    ).toBeInTheDocument()
  })

  it('shows an empty state when both sides are empty', async () => {
    server.use(
      http.get(endpoint, () => HttpResponse.json({ min: [], max: [] })),
    )
    renderApp('/')

    expect(
      await within(panel()).findByText('No producer intervals found.'),
    ).toBeInTheDocument()
  })
})
