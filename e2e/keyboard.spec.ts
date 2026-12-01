import { mockDashboardApi, mockMoviesListApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockDashboardApi(page)
  await mockMoviesListApi(page)
})

test('skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/')

  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})

test('menu, filters and pagination are reachable and usable by keyboard (CA-72)', async ({
  page,
}) => {
  await page.goto('/movies')
  await expect(
    page.getByRole('table', { name: 'Movies, page 1 of 14' }),
  ).toBeVisible()

  const expectedFocusOrder = [
    page.getByRole('link', { name: 'Skip to content' }),
    page.getByRole('link', { name: 'Dashboard' }),
    page.getByRole('link', { name: 'List' }),
    page.getByRole('region', { name: 'Movies, page 1 of 14' }),
    page.getByRole('textbox', { name: 'Filter by year' }),
    page.getByRole('combobox', { name: 'Filter by winner' }),
    // Indisponíveis na página 1, mas focáveis (aria-disabled, D-17).
    page.getByRole('button', { name: 'First page' }),
    page.getByRole('button', { name: 'Previous page' }),
    page.getByRole('button', { name: 'Page 1' }),
    page.getByRole('button', { name: 'Page 2' }),
  ]
  for (const target of expectedFocusOrder) {
    await page.keyboard.press('Tab')
    await expect(target).toBeFocused()
  }

  // A página 2 vira a atual (aria-disabled) e o foco continua no botão (D-17).
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/movies?page=2')
  const page2 = page.getByRole('button', { name: 'Page 2' })
  await expect(page2).toHaveAttribute('aria-current', 'page')
  await expect(page2).toBeFocused()

  await page.getByRole('button', { name: 'Next page' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/movies?page=3')

  // Na última página, "Next page" fica indisponível e o foco continua nele.
  await page.getByRole('button', { name: 'Last page' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/movies?page=14')
  const lastPage = page.getByRole('button', { name: 'Last page' })
  await expect(lastPage).toHaveAttribute('aria-disabled', 'true')
  await expect(lastPage).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/movies?page=14')

  await page.getByRole('combobox', { name: 'Filter by winner' }).focus()
  // "n" seleciona "No" no Linux e no macOS; ArrowDown abre a lista no macOS.
  await page.keyboard.press('n')
  await expect(page).toHaveURL('/movies?winner=false')

  await page.getByRole('link', { name: 'Dashboard' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/')
})

test('dashboard search works by keyboard (CA-72)', async ({ page }) => {
  await page.goto('/')
  const search = page.getByRole('region', {
    name: 'List movie winners by year',
  })
  const input = search.getByRole('textbox', { name: 'Search by year' })

  await input.focus()
  await page.keyboard.type('1990')
  await page.keyboard.press('Enter')
  await expect(
    search.getByRole('table', { name: 'Winners of 1990' }),
  ).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(search.getByRole('button', { name: 'Search' })).toBeFocused()
})
