import { mockDashboardApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockDashboardApi(page)
})

test('serves the production build', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Golden Raspberry Awards')
  await expect(page.getByRole('banner')).toHaveText('Golden Raspberry Awards')
})

test('loads without browser console errors (favicon included)', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await expect(page.getByRole('table', { name: 'Maximum' })).toBeVisible()

  expect(errors).toEqual([])
})
