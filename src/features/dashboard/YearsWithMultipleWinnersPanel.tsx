import { retryHandler } from '../../api/retry'
import type { YearsWithMultipleWinners } from '../../api/schemas'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Panel } from '../../shared/ui/Panel'
import { QueryState } from '../../shared/ui/QueryState'
import { TableSkeleton } from '../../shared/ui/TableSkeleton'
import { useYearsWithMultipleWinners } from './dashboardQueries'

type YearRow = YearsWithMultipleWinners['years'][number]

const TITLE = 'List years with multiple winners'

const columns: Column<YearRow>[] = [
  { header: 'Year', cell: (row) => row.year },
  { header: 'Win Count', cell: (row) => row.winnerCount },
]

export function YearsWithMultipleWinnersPanel() {
  const query = useYearsWithMultipleWinners()

  return (
    <Panel title={TITLE}>
      <QueryState
        status={query.status}
        isEmpty={query.data?.years.length === 0}
        emptyMessage="No years with multiple winners found."
        errorMessage="Unable to load years with multiple winners."
        onRetry={retryHandler(query)}
        placeholder={
          <TableSkeleton
            headers={columns.map((column) => column.header)}
            rows={3}
          />
        }
      >
        <DataTable
          caption="Years with multiple winners"
          captionHidden
          columns={columns}
          rows={query.data?.years ?? []}
          getRowKey={(row) => row.year}
        />
      </QueryState>
    </Panel>
  )
}
