import { expect, test } from './test'

test('serves the production build', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Golden Raspberry Awards' }),
  ).toBeVisible()
})
