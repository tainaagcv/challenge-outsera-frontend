import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Panel } from './Panel'

describe('Panel', () => {
  it('renders a region named by its heading', () => {
    render(
      <Panel title="Top 3 studios with winners">
        <p>content</p>
      </Panel>,
    )

    const region = screen.getByRole('region', {
      name: 'Top 3 studios with winners',
    })
    expect(region).toContainElement(screen.getByText('content'))
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Top 3 studios with winners',
      }),
    ).toBeInTheDocument()
  })
})
