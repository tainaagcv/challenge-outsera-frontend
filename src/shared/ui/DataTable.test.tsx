import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/accessibility'
import { DataTable, type Column } from './DataTable'

interface Row {
  year: number
  winnerCount: number
}

const columns: Column<Row>[] = [
  { header: 'Year', cell: (row) => row.year },
  { header: 'Win Count', cell: (row) => row.winnerCount },
]

const rows: Row[] = [
  { year: 1986, winnerCount: 2 },
  { year: 1990, winnerCount: 2 },
]

describe('DataTable', () => {
  it('renders an accessible table with column headers and one row per item', () => {
    render(
      <DataTable
        caption="Years with multiple winners"
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.year}
      />,
    )

    const table = screen.getByRole('table', {
      name: 'Years with multiple winners',
    })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Year', 'Win Count'])
    expect(within(table).getAllByRole('columnheader')[0]).toHaveAttribute(
      'scope',
      'col',
    )

    const bodyRows = within(table).getAllByRole('row').slice(1)
    expect(bodyRows.map((row) => row.textContent)).toEqual(['19862', '19902'])
  })

  it('can hide the caption visually while keeping the accessible name', () => {
    render(
      <DataTable
        caption="Hidden caption"
        captionHidden
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.year}
      />,
    )

    expect(
      screen.getByRole('table', { name: 'Hidden caption' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Hidden caption')).toHaveClass('visually-hidden')
  })

  it('lets keyboard users reach the scroll container to scroll wide tables', async () => {
    render(
      <DataTable
        caption="Years with multiple winners"
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.year}
      />,
    )

    await userEvent.tab()

    const scrollContainer = screen.getByRole('region', {
      name: 'Years with multiple winners',
    })
    expect(scrollContainer).toHaveFocus()
    expect(scrollContainer).toContainElement(screen.getByRole('table'))
  })

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <DataTable
        caption="Years with multiple winners"
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.year}
      />,
    )

    await expectNoAccessibilityViolations(container)
  })
})
