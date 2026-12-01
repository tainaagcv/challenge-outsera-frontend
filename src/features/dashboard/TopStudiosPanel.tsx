import { retryHandler } from '../../api/retry'
import type { StudiosWithWinCount } from '../../api/schemas'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Panel } from '../../shared/ui/Panel'
import { QueryState } from '../../shared/ui/QueryState'
import { TableSkeleton } from '../../shared/ui/TableSkeleton'
import { useStudiosWithWinCount } from './dashboardQueries'
import { selectTopStudios } from './selectTopStudios'

type StudioRow = StudiosWithWinCount['studios'][number]

const TITLE = 'Top 3 studios with winners'

const columns: Column<StudioRow>[] = [
  { header: 'Name', cell: (row) => row.name },
  { header: 'Win Count', cell: (row) => row.winCount },
]

export function TopStudiosPanel() {
  const query = useStudiosWithWinCount()
  const topStudios = selectTopStudios(query.data?.studios ?? [])

  return (
    <Panel title={TITLE}>
      <QueryState
        status={query.status}
        isEmpty={topStudios.length === 0}
        emptyMessage="No studios found."
        errorMessage="Unable to load studios."
        onRetry={retryHandler(query)}
        placeholder={
          <TableSkeleton
            headers={columns.map((column) => column.header)}
            rows={3}
          />
        }
      >
        <DataTable
          caption="Studios with most wins"
          captionHidden
          columns={columns}
          rows={topStudios}
          getRowKey={(row) => row.name}
        />
      </QueryState>
    </Panel>
  )
}
