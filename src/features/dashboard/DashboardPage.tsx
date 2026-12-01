import { pageTitle } from '../../shared/pageTitle'
import styles from './DashboardPage.module.css'
import { ProducerIntervalsPanel } from './ProducerIntervalsPanel'
import { TopStudiosPanel } from './TopStudiosPanel'
import { WinnersByYearPanel } from './WinnersByYearPanel'
import { YearsWithMultipleWinnersPanel } from './YearsWithMultipleWinnersPanel'

/** Quatro painéis com consultas e estados independentes (CA-14). */
export function DashboardPage() {
  return (
    <>
      <title>{pageTitle('Dashboard')}</title>
      <h1 className={styles.title}>Dashboard</h1>
      <div className={styles.grid}>
        <YearsWithMultipleWinnersPanel />
        <TopStudiosPanel />
        <ProducerIntervalsPanel />
        <WinnersByYearPanel />
      </div>
    </>
  )
}
