import { mockDashboardApi, mockMoviesListApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockDashboardApi(page)
})

test('serves the production build', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Dashboard · Golden Raspberry Awards')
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

test('serves a valid robots.txt and a meta description (SEO minimum)', async ({
  page,
  request,
}) => {
  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBe(true)
  expect(robots.headers()['content-type']).toContain('text/plain')
  expect(await robots.text()).toBe('User-agent: *\nAllow: /\n')

  await page.goto('/')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /Golden Raspberry Awards/,
  )
})

test('names the browser tab after each page (D-20)', async ({ page }) => {
  await mockMoviesListApi(page)

  await page.goto('/movies')
  await expect(page).toHaveTitle('List movies · Golden Raspberry Awards')

  await page.goto('/does-not-exist')
  await expect(page).toHaveTitle('Page not found · Golden Raspberry Awards')
})
