import { mockDashboardApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockDashboardApi(page)
})

test('shows the four dashboard panels with API data', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('table', { name: 'Years with multiple winners' }),
  ).toContainText('1986')
  await expect(
    page
      .getByRole('table', { name: 'Studios with most wins' })
      .getByRole('row'),
  ).toHaveCount(4) // cabeçalho + 3 estúdios
  await expect(page.getByRole('table', { name: 'Maximum' })).toContainText(
    'Matthew Vaughn',
  )
  await expect(page.getByRole('table', { name: 'Minimum' })).toContainText(
    'Joel Silver',
  )
})

test('searches winners by year', async ({ page }) => {
  await page.goto('/')
  const panel = page.getByRole('region', { name: 'List movie winners by year' })

  await panel.getByRole('textbox', { name: 'Search by year' }).fill('1990')
  await panel.getByRole('button', { name: 'Search' }).click()

  const table = panel.getByRole('table', { name: 'Winners of 1990' })
  await expect(table.getByRole('row')).toHaveCount(3)
  await expect(table).toContainText('The Adventures of Ford Fairlane')
})
