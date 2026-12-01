import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/accessibility'
import { dashboardHandlers } from '../../test/apiHandlers'
import { apiUrl } from '../../test/fixtures/api'
import { renderApp } from '../../test/renderApp'
import { server } from '../../test/server'

describe('DashboardPage', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers)
  })

  it('renders the four panels from the annex', () => {
    renderApp('/')

    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'List years with multiple winners',
      'Top 3 studios with winners',
      'Producers with longest and shortest interval between wins',
      'List movie winners by year',
    ])
  })

  it('keeps the other panels working when one fails (CA-14)', async () => {
    server.use(
      http.get(apiUrl('/studiosWithWinCount'), () =>
        HttpResponse.json({}, { status: 500 }),
      ),
    )
    renderApp('/')

    const studios = screen.getByRole('region', {
      name: 'Top 3 studios with winners',
    })
    expect(
      await within(studios).findByText(/^Unable to load studios\./),
    ).toBeInTheDocument()

    expect(
      await within(
        screen.getByRole('region', {
          name: 'List years with multiple winners',
        }),
      ).findByRole('table'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('table', { name: 'Maximum' }),
    ).toBeInTheDocument()
  })

  it('has no detectable accessibility violations once loaded (CA-71)', async () => {
    const { container } = renderApp('/')
    await screen.findByRole('table', { name: 'Maximum' })

    await expectNoAccessibilityViolations(container)
  })

  it('has no detectable accessibility violations with every panel in error (CA-71)', async () => {
    server.use(
      ...[
        '/yearsWithMultipleWinners',
        '/studiosWithWinCount',
        '/maxMinWinIntervalForProducers',
      ].map((path) =>
        http.get(apiUrl(path), () => HttpResponse.json({}, { status: 503 })),
      ),
    )
    const { container } = renderApp('/')
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: 'Try again' })).toHaveLength(
        3,
      ),
    )

    await expectNoAccessibilityViolations(container)
  })

  it('has no detectable accessibility violations with empty panels (CA-71)', async () => {
    server.use(
      http.get(apiUrl('/yearsWithMultipleWinners'), () =>
        HttpResponse.json({ years: [] }),
      ),
      http.get(apiUrl('/studiosWithWinCount'), () =>
        HttpResponse.json({ studios: [] }),
      ),
      http.get(apiUrl('/maxMinWinIntervalForProducers'), () =>
        HttpResponse.json({ min: [], max: [] }),
      ),
    )
    const { container } = renderApp('/')
    await screen.findByText('No producer intervals found.')

    await expectNoAccessibilityViolations(container)
  })
})
