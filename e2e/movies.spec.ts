import type { Page } from '@playwright/test'
import { mockMoviesListApi } from './api'
import { expect, test } from './test'

test.beforeEach(async ({ page }) => {
  await mockMoviesListApi(page)
})

const pagination = (page: Page) =>
  page.getByRole('navigation', { name: 'Pagination' })

test('paginates the movie list and keeps the page in the URL', async ({
  page,
}) => {
  await page.goto('/movies')
  await expect(
    page.getByRole('table', { name: 'Movies, page 1 of 14' }),
  ).toBeVisible()

  await pagination(page).getByRole('button', { name: 'Page 2' }).click()

  await expect(page).toHaveURL('/movies?page=2')
  const table = page.getByRole('table', { name: 'Movies, page 2 of 14' })
  await expect(table.locator('tbody tr').first()).toContainText('16')
})

test('restores the page after reload and with back/forward', async ({
  page,
}) => {
  await page.goto('/movies?page=3')
  await page.reload()
  await expect(
    page.getByRole('table', { name: 'Movies, page 3 of 14' }),
  ).toBeVisible()

  await pagination(page).getByRole('button', { name: 'Next page' }).click()
  await expect(page).toHaveURL('/movies?page=4')

  await page.goBack()
  await expect(
    page.getByRole('table', { name: 'Movies, page 3 of 14' }),
  ).toBeVisible()

  await page.goForward()
  await expect(
    page.getByRole('table', { name: 'Movies, page 4 of 14' }),
  ).toBeVisible()
})

test('normalizes invalid parameters in the URL', async ({ page }) => {
  await page.goto('/movies?page=-1&year=abc&winner=maybe')

  await expect(page).toHaveURL('/movies')
  await expect(
    page.getByRole('table', { name: 'Movies, page 1 of 14' }),
  ).toBeVisible()
})

test('filters by year and winner, resetting to page 1 and keeping them on reload', async ({
  page,
}) => {
  await page.goto('/movies?page=4')
  await expect(
    page.getByRole('table', { name: 'Movies, page 4 of 14' }),
  ).toBeVisible()

  const yearRequest = page.waitForRequest(
    (request) => new URL(request.url()).searchParams.get('year') === '1986',
  )
  await page.getByRole('textbox', { name: 'Filter by year' }).fill('1986')
  const yearParams = new URL((await yearRequest).url()).searchParams
  expect(yearParams.get('page')).toBe('0')
  await expect(page).toHaveURL('/movies?year=1986')

  const winnerRequest = page.waitForRequest(
    (request) => new URL(request.url()).searchParams.get('winner') === 'true',
  )
  await page
    .getByRole('combobox', { name: 'Filter by winner' })
    .selectOption('Yes')
  expect(new URL((await winnerRequest).url()).searchParams.get('year')).toBe(
    '1986',
  )
  await expect(page).toHaveURL('/movies?year=1986&winner=true')

  await page.reload()
  await expect(
    page.getByRole('textbox', { name: 'Filter by year' }),
  ).toHaveValue('1986')
  await expect(
    page.getByRole('combobox', { name: 'Filter by winner' }),
  ).toHaveValue('true')
})
