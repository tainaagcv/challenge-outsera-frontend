import type { ReactNode } from 'react'
import styles from './QueryState.module.css'

interface QueryStateProps {
  status: 'pending' | 'error' | 'success'
  /** Considerado apenas em `success`. */
  isEmpty?: boolean
  emptyMessage: string
  /** Frase base do erro; "Please try again." é acrescentado quando há retentativa. */
  errorMessage: string
  /** Só é passado para falhas recuperáveis (D-10); sem ele, não há botão. */
  onRetry?: () => void
  /**
   * Conteúdo visual exibido durante o carregamento (ex.: `TableSkeleton`), para
   * reservar o espaço do resultado (NF-52); `null` quando o esqueleto fica em
   * outro lugar (ex.: dentro da tabela). Em ambos os casos "Loading…" continua
   * anunciado, oculto visualmente.
   */
  placeholder?: ReactNode
  children: ReactNode
}

/** Estados de carregamento, erro e vazio de uma consulta (CA-10 a CA-13). */
export function QueryState({
  status,
  isEmpty = false,
  emptyMessage,
  errorMessage,
  onRetry,
  placeholder,
  children,
}: QueryStateProps) {
  if (status === 'pending') {
    if (placeholder !== undefined) {
      return (
        <>
          <p role="status" className="visually-hidden">
            Loading…
          </p>
          {placeholder}
        </>
      )
    }
    return (
      <p role="status" className={styles.message}>
        Loading…
      </p>
    )
  }

  if (status === 'error') {
    return (
      // NF-44: anunciado com aria-live polite (role="status"), sem interromper o leitor de tela.
      <div role="status" className={styles.error}>
        <p className={styles.message}>
          {onRetry ? `${errorMessage} Please try again.` : errorMessage}
        </p>
        {onRetry && (
          <button type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    )
  }

  if (isEmpty) {
    return (
      <p role="status" className={styles.message}>
        {emptyMessage}
      </p>
    )
  }

  return children
}
