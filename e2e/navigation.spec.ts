import { mockDashboardApi, mockMoviesListApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockDashboardApi(page)
  await mockMoviesListApi(page)
})

test('navigates between the views through the menu', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })

  await expect(
    page.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await nav.getByRole('link', { name: 'List' }).click()

  await expect(page).toHaveURL('/movies')
  await expect(
    page.getByRole('heading', { level: 1, name: 'List movies' }),
  ).toBeVisible()
  await expect(nav.getByRole('link', { name: 'List' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('serves deep links and reloads from the production build', async ({
  page,
}) => {
  await page.goto('/movies')
  await page.reload()

  await expect(
    page.getByRole('heading', { level: 1, name: 'List movies' }),
  ).toBeVisible()
})

test('shows the not found page for unknown routes', async ({ page }) => {
  await page.goto('/does-not-exist')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Page not found' }),
  ).toBeVisible()
})
