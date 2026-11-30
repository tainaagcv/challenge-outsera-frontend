import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../test/accessibility'
import { App } from './App'

describe('App', () => {
  it('renders the application title', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Golden Raspberry Awards',
      }),
    ).toBeInTheDocument()
  })

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<App />)

    await expectNoAccessibilityViolations(container)
  })
})
