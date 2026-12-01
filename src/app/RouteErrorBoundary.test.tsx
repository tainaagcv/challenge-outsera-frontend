import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAccessibilityViolations } from '../test/accessibility'
import { dashboardHandlers, moviesListHandler } from '../test/apiHandlers'
import { apiUrl } from '../test/fixtures/api'
import { renderApp } from '../test/renderApp'
import { server } from '../test/server'
import { reloadPage } from './errorReporting'
import { createRoutes, pageRoutes } from './routes'

vi.mock('./errorReporting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./errorReporting')>()),
  reloadPage: vi.fn(),
}))

const ERROR_DETAIL = 'secret internal failure'

function CrashingPage(): never {
  throw new Error(ERROR_DETAIL)
}

/** Rotas reais + uma página de teste que quebra na renderização. */
const routesWithCrash = createRoutes([
  ...pageRoutes,
  { path: 'crash', Component: CrashingPage },
])

const heading = () =>
  screen.findByRole('heading', { level: 1, name: 'Something went wrong.' })

describe('route error boundaries (D-18)', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers, moviesListHandler)
    // React e o boundary registram o erro no console em desenvolvimento.
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('replaces only the page content, keeping the top bar and the menu', async () => {
    renderApp('/crash', undefined, routesWithCrash)

    const title = await heading()
    expect(screen.getByRole('main')).toContainElement(title)
    expect(screen.getByRole('banner')).toHaveTextContent(
      'Golden Raspberry Awards',
    )
    expect(
      within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole(
        'link',
      ),
    ).toHaveLength(2)
  })

  it('shows no error details on screen and logs them once, with the component stack', async () => {
    renderApp('/crash', undefined, routesWithCrash)

    await heading()
    expect(screen.queryByText(new RegExp(ERROR_DETAIL))).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/at CrashingPage|Error:/)

    // Um único registro do erro (sem duplicar onCaughtError + onError do Router).
    const logsOfThisError = vi
      .mocked(console.error)
      .mock.calls.filter(
        ([first]) => first instanceof Error && first.message === ERROR_DETAIL,
      )
    expect(logsOfThisError).toHaveLength(1)
    expect(logsOfThisError[0]?.[1]).toEqual(
      expect.stringContaining('CrashingPage'),
    )
  })

  it('moves focus to the message title', async () => {
    renderApp('/crash', undefined, routesWithCrash)

    const title = await heading()
    await waitFor(() => expect(title).toHaveFocus())
  })

  it('offers a working link back to the Dashboard', async () => {
    const { router, user } = renderApp('/crash', undefined, routesWithCrash)
    await heading()

    await user.click(screen.getByRole('link', { name: 'Go to the Dashboard' }))

    expect(router.state.location.pathname).toBe('/')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Something went wrong.')).not.toBeInTheDocument()
  })

  it('clears the error when navigating through the menu', async () => {
    const { user } = renderApp('/crash', undefined, routesWithCrash)
    await heading()

    await user.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole(
        'link',
        {
          name: 'List',
        },
      ),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'List movies' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Something went wrong.')).not.toBeInTheDocument()
  })

  it('reloads the page from the button', async () => {
    const { user } = renderApp('/crash', undefined, routesWithCrash)
    await heading()

    await user.click(screen.getByRole('button', { name: 'Reload the page' }))

    expect(reloadPage).toHaveBeenCalledTimes(1)
  })

  it('has no detectable accessibility violations (CA-71)', async () => {
    const { container } = renderApp('/crash', undefined, routesWithCrash)
    await heading()

    await expectNoAccessibilityViolations(container)
  })

  it.each([
    ['a page', () => renderApp('/crash', undefined, routesWithCrash)],
    [
      'the layout',
      () => {
        function BrokenLayout(): never {
          throw new Error(ERROR_DETAIL)
        }
        renderApp('/', undefined, createRoutes(pageRoutes, BrokenLayout))
      },
    ],
  ])(
    'names the browser tab after the error when %s fails (D-20)',
    async (_, render) => {
      render()

      await heading()
      await waitFor(() =>
        expect(document.title).toBe(
          'Something went wrong · Golden Raspberry Awards',
        ),
      )
      expect(document.head.querySelectorAll('title')).toHaveLength(1)
    },
  )

  it('replaces the whole app with a simple screen when the layout itself fails', async () => {
    function BrokenLayout(): never {
      throw new Error(ERROR_DETAIL)
    }
    // Usa a árvore real (createRoutes): sem o boundary da rota raiz, o teste falha.
    renderApp('/', undefined, createRoutes(pageRoutes, BrokenLayout))

    const title = await heading()
    expect(screen.getByRole('main')).toContainElement(title)
    expect(
      screen.queryByRole('navigation', { name: 'Main' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Go to the Dashboard' }),
    ).toBeInTheDocument()
  })

  it('leaves API errors to QueryState, without the boundary', async () => {
    server.use(
      http.get(apiUrl('/studiosWithWinCount'), () =>
        HttpResponse.json({}, { status: 503 }),
      ),
    )
    renderApp('/')

    expect(
      await screen.findByText('Unable to load studios. Please try again.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Something went wrong.')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument()
  })
})
