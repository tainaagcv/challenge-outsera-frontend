import { createRequire } from 'node:module'
import type { Page } from '@playwright/test'
import type { AxeResults } from 'axe-core'

/** axe-core já é dependência dos testes unitários; aqui é injetado na página real (NF-46). */
const axeScriptPath = createRequire(import.meta.url).resolve('axe-core')

export interface Violation {
  id: string
  help: string
  targets: string[]
}

/** Roda o axe no navegador real (inclui contraste, que o jsdom não calcula). */
export async function findAccessibilityViolations(
  page: Page,
): Promise<Violation[]> {
  await page.addScriptTag({ path: axeScriptPath })
  return page.evaluate(async () => {
    const { axe } = window as unknown as {
      axe: { run: (context: Document) => Promise<AxeResults> }
    }
    const { violations } = await axe.run(document)
    return violations.map(({ id, help, nodes }) => ({
      id,
      help,
      targets: nodes.map((node) => node.target.join(' ')),
    }))
  })
}

/** CA-70: a página não rola na horizontal (tabelas podem rolar no próprio contêiner). */
export function hasHorizontalPageScroll(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  )
}
