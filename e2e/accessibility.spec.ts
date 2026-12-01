import { apiUrl } from '../src/test/fixtures/api'
import {
  findAccessibilityViolations,
  hasHorizontalPageScroll,
} from './accessibility'
import { mockDashboardApi, mockMoviesListApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockDashboardApi(page)
  await mockMoviesListApi(page)
})

const viewports = [
  { width: 768, height: 1280 },
  { width: 1280, height: 800 },
]

for (const viewport of viewports) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport })

    test('dashboard: no horizontal page scroll and no axe violations (CA-70, CA-71)', async ({
      page,
    }) => {
      await page.goto('/')
      await expect(page.getByRole('table', { name: 'Maximum' })).toBeVisible()

      const search = page.getByRole('region', {
        name: 'List movie winners by year',
      })
      await search.getByRole('textbox', { name: 'Search by year' }).fill('1990')
      await search.getByRole('button', { name: 'Search' }).click()
      await expect(search.getByRole('table')).toBeVisible()

      expect(await hasHorizontalPageScroll(page)).toBe(false)
      expect(await findAccessibilityViolations(page)).toEqual([])
    })

    test('movie list: no horizontal page scroll and no axe violations (CA-70, CA-71)', async ({
      page,
    }) => {
      await page.goto('/movies')
      await expect(
        page.getByRole('table', { name: 'Movies, page 1 of 14' }),
      ).toBeVisible()

      expect(await hasHorizontalPageScroll(page)).toBe(false)
      expect(await findAccessibilityViolations(page)).toEqual([])
    })
  })
}

test.describe('other states (CA-71, NF-46)', () => {
  test('dashboard search validation', async ({ page }) => {
    await page.goto('/')
    const search = page.getByRole('region', {
      name: 'List movie winners by year',
    })
    await search.getByRole('textbox', { name: 'Search by year' }).fill('abc')
    await search.getByRole('button', { name: 'Search' }).click()
    await expect(
      search.getByText('Enter a 4-digit year, for example 1990.'),
    ).toBeVisible()

    expect(await findAccessibilityViolations(page)).toEqual([])
  })

  test('dashboard panels in error', async ({ page }) => {
    for (const path of [
      '/yearsWithMultipleWinners',
      '/studiosWithWinCount',
      '/maxMinWinIntervalForProducers',
    ]) {
      await page.route(apiUrl(path), (route) =>
        route.fulfill({ status: 503, json: {} }),
      )
    }
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(3)

    expect(await findAccessibilityViolations(page)).toEqual([])
  })

  test('movie list with year validation', async ({ page }) => {
    await page.goto('/movies')
    await page.getByRole('textbox', { name: 'Filter by year' }).fill('19')
    await expect(page.getByText('Enter a 4-digit year.')).toBeVisible()

    expect(await findAccessibilityViolations(page)).toEqual([])
  })

  test('movie list without results', async ({ page }) => {
    await mockMoviesListApi(page, { totalElements: 0 })
    await page.goto('/movies?year=1979')
    await expect(page.getByText('No movies found.')).toBeVisible()

    expect(await findAccessibilityViolations(page)).toEqual([])
  })

  test('movie list on a page that does not exist', async ({ page }) => {
    await page.goto('/movies?page=99')
    await expect(page.getByText('Page 99 does not exist.')).toBeVisible()

    expect(await findAccessibilityViolations(page)).toEqual([])
  })

  test('not found page', async ({ page }) => {
    await page.goto('/does-not-exist')
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible()

    expect(await findAccessibilityViolations(page)).toEqual([])
  })
})
