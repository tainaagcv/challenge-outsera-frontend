import { expect, test } from './test'

test('serves the production build', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Golden Raspberry Awards')
  await expect(page.getByRole('banner')).toHaveText('Golden Raspberry Awards')
})
