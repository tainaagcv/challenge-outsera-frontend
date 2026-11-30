import { NavLink, Outlet } from 'react-router'
import styles from './AppLayout.module.css'

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/movies', label: 'List' },
] as const

export function AppLayout() {
  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <header className={styles.header}>
        <p className={styles.brand}>Golden Raspberry Awards</p>
      </header>
      <nav aria-label="Main" className={styles.sidebar}>
        <ul className={styles.navList}>
          {navItems.map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} end className={styles.navLink}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
