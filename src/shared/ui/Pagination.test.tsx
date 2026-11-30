import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

function setup(
  currentPage: number,
  totalPages = 14,
  {
    isFirst = currentPage === 1,
    isLast = currentPage === totalPages,
  }: { isFirst?: boolean; isLast?: boolean } = {},
) {
  const onPageChange = vi.fn()
  render(
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      isFirst={isFirst}
      isLast={isLast}
      onPageChange={onPageChange}
    />,
  )
  const nav = within(screen.getByRole('navigation', { name: 'Pagination' }))
  const pageNumbers = () =>
    nav
      .getAllByRole('button', { name: /^Page \d+$/ })
      .map((button) => button.textContent)
  return { nav, onPageChange, pageNumbers }
}

describe('Pagination', () => {
  it('disables first and previous when the API says it is the first page (CA-43)', () => {
    const { nav } = setup(1)

    expect(nav.getByRole('button', { name: 'First page' })).toBeDisabled()
    expect(nav.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    expect(nav.getByRole('button', { name: 'Next page' })).toBeEnabled()
    expect(nav.getByRole('button', { name: 'Last page' })).toBeEnabled()
  })

  it('disables next and last when the API says it is the last page (CA-43)', () => {
    const { nav } = setup(14)

    expect(nav.getByRole('button', { name: 'Next page' })).toBeDisabled()
    expect(nav.getByRole('button', { name: 'Last page' })).toBeDisabled()
  })

  it('follows the first/last flags rather than computing them (D-17)', () => {
    const { nav } = setup(5, 14, { isFirst: true, isLast: true })

    expect(nav.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    expect(nav.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('marks the current page and disables its button (D-17)', () => {
    const { nav } = setup(3)

    const current = nav.getByRole('button', { name: 'Page 3' })
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(current).toBeDisabled()
    expect(nav.getByRole('button', { name: 'Page 2' })).not.toHaveAttribute(
      'aria-current',
    )
    expect(nav.getByRole('button', { name: 'Page 2' })).toBeEnabled()
  })

  it.each([
    [1, ['1', '2', '3', '4', '5']],
    [7, ['5', '6', '7', '8', '9']],
    [14, ['10', '11', '12', '13', '14']],
  ])('shows a window of five page numbers around page %i', (page, expected) => {
    expect(setup(page).pageNumbers()).toEqual(expected)
  })

  it('shows only the existing pages when there are fewer than five', () => {
    expect(setup(1, 2).pageNumbers()).toEqual(['1', '2'])
  })

  it.each([
    ['First page', 1],
    ['Previous page', 6],
    ['Page 9', 9],
    ['Next page', 8],
    ['Last page', 14],
  ])('%s requests page %i (CA-42)', async (name, expected) => {
    const { nav, onPageChange } = setup(7)

    await userEvent.click(nav.getByRole('button', { name }))

    expect(onPageChange).toHaveBeenCalledWith(expected)
  })
})
