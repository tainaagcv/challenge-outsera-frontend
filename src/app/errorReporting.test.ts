import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ignoreRouterError,
  reloadPage,
  reportRenderError,
  rootErrorOptions,
} from './errorReporting'

describe('reportRenderError (D-18)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('logs the error to the console in development', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('boom')

    reportRenderError(error, { isDevelopment: true })

    expect(consoleError).toHaveBeenCalledWith(error)
  })

  it('logs nothing in production', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    reportRenderError(new Error('boom'), {
      componentStack: '\n    at Page',
      isDevelopment: false,
    })

    expect(consoleError).not.toHaveBeenCalled()
  })

  it('uses the build mode by default (development under Vitest)', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    reportRenderError(new Error('boom'))

    expect(consoleError).toHaveBeenCalledTimes(import.meta.env.DEV ? 1 : 0)
  })
})

describe('rootErrorOptions.onCaughtError', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('forwards the componentStack, the most useful debugging detail', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('boom')

    rootErrorOptions.onCaughtError(error, { componentStack: '\n    at Page' })

    expect(consoleError).toHaveBeenCalledWith(error, '\n    at Page')
  })
})

describe('ignoreRouterError', () => {
  it('does nothing, leaving the single log to onCaughtError', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    ignoreRouterError()

    expect(consoleError).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })
})

describe('reloadPage', () => {
  it('reloads the given window', () => {
    const reload = vi.fn()

    reloadPage({ location: { reload } })

    expect(reload).toHaveBeenCalledTimes(1)
  })
})
