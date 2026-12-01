interface ReportOptions {
  /** Pilha de componentes do React: onde, na árvore, o erro aconteceu. */
  componentStack?: string | null
  isDevelopment?: boolean
}

/**
 * Ponto único de registro de erros inesperados de renderização (D-18).
 * Em desenvolvimento, vai para o console com o `componentStack`. Em produção,
 * nada é registrado — de propósito: telemetria está fora de escopo, e é aqui
 * que ela entraria (ex.: envio para um serviço de monitoramento).
 */
export function reportRenderError(
  error: unknown,
  { componentStack, isDevelopment = import.meta.env.DEV }: ReportOptions = {},
): void {
  if (!isDevelopment) return
  if (componentStack) console.error(error, componentStack)
  else console.error(error)
}

/**
 * Opções do `createRoot` (aplicação e testes): o React chama `onCaughtError`
 * uma vez por erro capturado por um error boundary, com o `componentStack`.
 */
export const rootErrorOptions = {
  onCaughtError: (
    error: unknown,
    errorInfo: { componentStack?: string | null },
  ) => reportRenderError(error, { componentStack: errorInfo.componentStack }),
}

/**
 * Passado como `onError` do `RouterProvider` só para desligar o log próprio do
 * React Router (que aparece até em produção). O registro fica no `onCaughtError`,
 * para o mesmo erro não aparecer duas vezes no console.
 */
export function ignoreRouterError(): void {}

/** Recarrega a página; recebe a janela para poder ser testado sem navegação real. */
export function reloadPage(
  target: { location: Pick<Location, 'reload'> } = window,
): void {
  target.location.reload()
}
