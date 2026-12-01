import { retryHandler } from '../../api/retry'
import type { ProducerInterval } from '../../api/schemas'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Panel } from '../../shared/ui/Panel'
import { QueryState } from '../../shared/ui/QueryState'
import { TableSkeleton } from '../../shared/ui/TableSkeleton'
import { useProducerIntervals } from './dashboardQueries'
import styles from './ProducerIntervalsPanel.module.css'

const columns: Column<ProducerInterval>[] = [
  { header: 'Producer', cell: (row) => row.producer },
  { header: 'Interval', cell: (row) => row.interval },
  { header: 'Previous Year', cell: (row) => row.previousWin },
  { header: 'Following Year', cell: (row) => row.followingWin },
]

const headers = columns.map((column) => column.header)

const rowKey = (row: ProducerInterval) =>
  `${row.producer}-${row.previousWin}-${row.followingWin}`

function IntervalTable({
  caption,
  rows,
}: {
  caption: string
  rows: readonly ProducerInterval[]
}) {
  if (rows.length === 0) {
    return <p className={styles.empty}>{caption}: no producers found.</p>
  }
  return (
    <DataTable
      caption={caption}
      columns={columns}
      rows={rows}
      getRowKey={rowKey}
    />
  )
}

/** D-11: exibe todas as entradas de `min` e `max` como vieram da API, sem recalcular. */
export function ProducerIntervalsPanel() {
  const query = useProducerIntervals()
  const data = query.data

  return (
    <Panel title="Producers with longest and shortest interval between wins">
      <QueryState
        status={query.status}
        isEmpty={
          data !== undefined && data.max.length === 0 && data.min.length === 0
        }
        emptyMessage="No producer intervals found."
        errorMessage="Unable to load producer intervals."
        onRetry={retryHandler(query)}
        placeholder={
          <div className={styles.tables}>
            <TableSkeleton caption="Maximum" headers={headers} rows={1} />
            <TableSkeleton caption="Minimum" headers={headers} rows={1} />
          </div>
        }
      >
        <div className={styles.tables}>
          <IntervalTable caption="Maximum" rows={data?.max ?? []} />
          <IntervalTable caption="Minimum" rows={data?.min ?? []} />
        </div>
      </QueryState>
    </Panel>
  )
}
