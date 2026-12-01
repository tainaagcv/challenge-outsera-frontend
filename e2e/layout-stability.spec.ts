import type { Page } from '@playwright/test'
import { mockDashboardApi } from './api'
import { expect, test } from './test'

/** Soma dos layout shifts sem interação recente (definição do CLS), no Chromium. */
function cumulativeLayoutShift(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number
            hadRecentInput: boolean
          })[]) {
            if (!entry.hadRecentInput) total += entry.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
        setTimeout(() => resolve(total), 200)
      }),
  )
}

const viewports = [
  { width: 412, height: 823 }, // largura usada pelo Lighthouse Mobile
  { width: 1280, height: 800 },
]

for (const viewport of viewports) {
  test(`dashboard keeps its layout while panels load at ${viewport.width}px (NF-52)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await mockDashboardApi(page)
    // Atraso como o de uma API real, para o carregamento ficar visível.
    await page.route('https://challenge.outsera.tech/api/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 400))
      await route.fallback()
    })

    await page.goto('/')
    await expect(page.getByRole('table', { name: 'Maximum' })).toBeVisible()
    await expect(
      page.getByRole('table', { name: 'Years with multiple winners' }),
    ).toBeVisible()
    await expect(
      page.getByRole('table', { name: 'Studios with most wins' }),
    ).toBeVisible()

    expect(await cumulativeLayoutShift(page)).toBeLessThan(0.1)
  })
}
