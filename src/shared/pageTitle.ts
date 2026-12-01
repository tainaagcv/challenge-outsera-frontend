export const APP_NAME = 'Golden Raspberry Awards'

/** Título da aba de cada rota (D-20, WCAG 2.4.2): "<página> · <aplicação>". */
export function pageTitle(page: string): string {
  return `${page} · ${APP_NAME}`
}
