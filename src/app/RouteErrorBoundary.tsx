import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { pageTitle } from '../shared/pageTitle'
import { reloadPage } from './errorReporting'
import styles from './RouteErrorBoundary.module.css'

/**
 * Mensagem de erro inesperado (D-18). Sem detalhes do erro na tela; o registro
 * em desenvolvimento é feito por `reportRenderError`. O foco vai para o título,
 * para que leitores de tela anunciem o que aconteceu.
 */
function ErrorMessage() {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className={styles.message}>
      <title>{pageTitle('Something went wrong')}</title>
      <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
        Something went wrong.
      </h1>
      <p>
        This page could not be displayed. Try again or go back to the Dashboard.
      </p>
      <div className={styles.actions}>
        <Link to="/">Go to the Dashboard</Link>
        <button
          type="button"
          className={styles.reload}
          onClick={() => reloadPage()}
        >
          Reload the page
        </button>
      </div>
    </div>
  )
}

/** Erro numa página: aparece dentro do layout; menu e barra superior continuam. */
export function PageErrorBoundary() {
  return <ErrorMessage />
}

/** Erro no próprio layout: tela simples no lugar da aplicação inteira. */
export function AppErrorBoundary() {
  return (
    <main className={styles.fullPage}>
      <ErrorMessage />
    </main>
  )
}
