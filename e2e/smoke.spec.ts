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
