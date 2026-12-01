import type { Page } from '@playwright/test'
import { API_BASE_URL } from '../src/api/config'
import { mockDashboardApi } from './api'
import { expect, test } from './test'

interface ShiftReport {
  total: number
  /** Cada layout shift contado, com os elementos que se moveram (sources). */
  shifts: {
    value: number
    time: number
    sources: { node: string; previous: number[]; current: number[] }[]
  }[]
  viewport: { innerWidth: number; clientWidth: number; scrollHeight: number }
}

/**
 * Soma dos layout shifts sem interação recente (definição do CLS), no Chromium,
 * com os elementos deslocados, para diagnosticar falhas (NF-52).
 */
function measureLayoutShift(page: Page): Promise<ShiftReport> {
  return page.evaluate(
    () =>
      new Promise<ShiftReport>((resolve) => {
        type Shift = PerformanceEntry & {
          value: number
          hadRecentInput: boolean
          sources: {
            node: Node | null
            previousRect: DOMRectReadOnly
            currentRect: DOMRectReadOnly
          }[]
        }
        const rect = (r: DOMRectReadOnly) =>
          [r.x, r.y, r.width, r.height].map(Math.round)
        const describe = (node: Node | null) => {
          if (!(node instanceof Element))
            return node ? node.nodeName : '(removed)'
          const label =
            node.getAttribute('aria-label') ??
            node.querySelector('h1, h2, caption')?.textContent ??
            node.textContent?.slice(0, 40)
          return `${node.tagName.toLowerCase()}.${node.className} "${label ?? ''}"`
        }
        const report: ShiftReport = {
          total: 0,
          shifts: [],
          viewport: { innerWidth: 0, clientWidth: 0, scrollHeight: 0 },
        }
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Shift[]) {
            if (entry.hadRecentInput) continue
            report.total += entry.value
            report.shifts.push({
              value: Number(entry.value.toFixed(4)),
              time: Math.round(entry.startTime),
              sources: entry.sources.map((source) => ({
                node: describe(source.node),
                previous: rect(source.previousRect),
                current: rect(source.currentRect),
              })),
            })
          }
        }).observe({ type: 'layout-shift', buffered: true })
        setTimeout(() => {
          report.viewport = {
            innerWidth: window.innerWidth,
            clientWidth: document.documentElement.clientWidth,
            scrollHeight: document.documentElement.scrollHeight,
          }
          resolve(report)
        }, 200)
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
  }, testInfo) => {
    await page.setViewportSize(viewport)
    await mockDashboardApi(page)
    // Atraso como o de uma API real, para o carregamento ficar visível.
    await page.route(`${API_BASE_URL}/**`, async (route) => {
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

    const report = await measureLayoutShift(page)
    await testInfo.attach('layout-shifts.json', {
      body: JSON.stringify(report, null, 2),
      contentType: 'application/json',
    })

    expect(
      report.total,
      `Layout shifts:\n${JSON.stringify(report, null, 2)}`,
    ).toBeLessThan(0.1)
  })
}
