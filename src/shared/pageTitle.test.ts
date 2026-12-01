import { describe, expect, it } from 'vitest'
import { pageTitle } from './pageTitle'

describe('pageTitle (D-20)', () => {
  it('puts the page name before the application name', () => {
    expect(pageTitle('Dashboard')).toBe('Dashboard · Golden Raspberry Awards')
  })
})
