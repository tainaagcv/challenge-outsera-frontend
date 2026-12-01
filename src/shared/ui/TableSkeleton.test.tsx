import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/accessibility'
import { TableSkeleton } from './TableSkeleton'

describe('TableSkeleton', () => {
  it('mirrors the table structure: headers plus the given number of rows', () => {
    const { container } = render(
      <TableSkeleton
        headers={['Year', 'Win Count']}
        rows={3}
        caption="Maximum"
      />,
    )

    const table = container.querySelector('table') as HTMLTableElement
    expect(
      Array.from(table.querySelectorAll('th')).map((cell) => cell.textContent),
    ).toEqual(['Year', 'Win Count'])
    expect(table.querySelectorAll('tbody tr')).toHaveLength(3)
    expect(table.querySelector('caption')).toHaveTextContent('Maximum')
  })

  it('is hidden from assistive technology and has nothing focusable', async () => {
    const { container } = render(<TableSkeleton headers={['Name']} rows={2} />)

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(container.querySelector('table')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(
      container.querySelectorAll('[tabindex], a, button, input'),
    ).toHaveLength(0)
    await expectNoAccessibilityViolations(container)
  })
})
