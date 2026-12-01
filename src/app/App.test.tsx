import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { dashboardHandlers, moviesListHandler } from '../test/apiHandlers'
import { expectNoAccessibilityViolations } from '../test/accessibility'
import { renderApp } from '../test/renderApp'
import { server } from '../test/server'

const mainNav = () => screen.getByRole('navigation', { name: 'Main' })

describe('application shell', () => {
  beforeEach(() => {
    server.use(...dashboardHandlers, moviesListHandler)
  })

  it('opens the Dashboard at / (CA-01)', () => {
    renderApp('/')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument()
  })

  it('opens the movie list at /movies (CA-01)', () => {
    renderApp('/movies')

    expect(
      screen.getByRole('heading', { level: 1, name: 'List movies' }),
    ).toBeInTheDocument()
  })

  it('shows a menu with links to both views (CA-02)', () => {
    renderApp('/')

    const links = within(mainNav()).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(['Dashboard', 'List'])
  })

  it('navigates through the menu and marks the current view (CA-02, CA-03)', async () => {
    const { router, user } = renderApp('/')
    const nav = within(mainNav())

    expect(nav.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await user.click(nav.getByRole('link', { name: 'List' }))

    expect(router.state.location.pathname).toBe('/movies')
    expect(
      screen.getByRole('heading', { level: 1, name: 'List movies' }),
    ).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'List' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(nav.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('shows a not found page with a link to the Dashboard (CA-04)', async () => {
    const { router, user } = renderApp('/does-not-exist')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Go to the Dashboard' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it.each([
    ['/', 'Dashboard · Golden Raspberry Awards'],
    ['/movies', 'List movies · Golden Raspberry Awards'],
    ['/does-not-exist', 'Page not found · Golden Raspberry Awards'],
  ])(
    'names the browser tab after the page at %s (D-20)',
    async (path, title) => {
      renderApp(path)

      await waitFor(() => expect(document.title).toBe(title))
    },
  )

  it('updates the browser tab title when navigating (D-20)', async () => {
    const { user } = renderApp('/')
    await waitFor(() =>
      expect(document.title).toBe('Dashboard · Golden Raspberry Awards'),
    )

    await user.click(within(mainNav()).getByRole('link', { name: 'List' }))

    await waitFor(() =>
      expect(document.title).toBe('List movies · Golden Raspberry Awards'),
    )
    expect(document.head.querySelectorAll('title')).toHaveLength(1)
  })

  it('offers a skip link to the main content', () => {
    renderApp('/')

    expect(
      screen.getByRole('link', { name: 'Skip to content' }),
    ).toHaveAttribute('href', '#main-content')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
  })

  it('has no detectable accessibility violations (CA-71)', async () => {
    const { container } = renderApp('/')

    await expectNoAccessibilityViolations(container)
  })
})
