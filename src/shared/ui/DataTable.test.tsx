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

  it('renders filters in a second header row, outside the column header names', () => {
    render(
      <DataTable
        caption="With filters"
        columns={[
          {
            ...columns[0],
            header: 'Year',
            cell: (row: Row) => row.year,
            filter: <input aria-label="Filter by year" />,
          },
          { header: 'Win Count', cell: (row: Row) => row.winnerCount },
        ]}
        rows={rows}
        getRowKey={(row) => row.year}
      />,
    )

    const table = screen.getByRole('table', { name: 'With filters' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Year', 'Win Count'])

    const headerRows = within(
      table.querySelector('thead') as HTMLElement,
    ).getAllByRole('row')
    expect(headerRows).toHaveLength(2)
    const filterCells = within(headerRows[1] as HTMLElement).getAllByRole(
      'cell',
    )
    expect(filterCells).toHaveLength(2)
    expect(filterCells[0]).toContainElement(
      screen.getByRole('textbox', { name: 'Filter by year' }),
    )
    expect(filterCells[1]).toBeEmptyDOMElement()
  })

  it('omits the filter row when no column has a filter', () => {
    render(
      <DataTable
        caption="No filters"
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.year}
      />,
    )

    const thead = screen
      .getByRole('table')
      .querySelector('thead') as HTMLElement
    expect(within(thead).getAllByRole('row')).toHaveLength(1)
  })

  it('marks only the body as busy', () => {
    render(
      <DataTable
        caption="Busy"
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.year}
        busy
      />,
    )

    const table = screen.getByRole('table')
    expect(table.querySelector('tbody')).toHaveAttribute('aria-busy', 'true')
    expect(table.querySelector('thead')).not.toHaveAttribute('aria-busy')
    expect(table).not.toHaveAttribute('aria-busy')
  })
})
