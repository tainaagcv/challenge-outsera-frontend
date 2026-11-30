import { useId, type ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelProps {
  title: string
  children: ReactNode
}

/** Seção com título, usada pelos painéis do Dashboard e pela lista. */
export function Panel({ title, children }: PanelProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className={styles.panel}>
      <h2 id={headingId} className={styles.title}>
        {title}
      </h2>
      {children}
    </section>
  )
}
