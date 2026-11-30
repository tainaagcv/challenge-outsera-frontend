import styles from './DashboardPage.module.css'

/** Quatro painéis com consultas e estados independentes (CA-14). */
export function DashboardPage() {
  return (
    <>
      <h1 className={styles.title}>Dashboard</h1>
      <div className={styles.grid}></div>
    </>
  )
}
