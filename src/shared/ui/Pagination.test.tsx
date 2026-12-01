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
  const button = (name: string) => nav.getByRole('button', { name })
  const pageNumbers = () =>
    nav
      .getAllByRole('button', { name: /^Page \d+$/ })
      .map((element) => element.textContent)
  return { button, onPageChange, pageNumbers }
}

/** Indisponível (D-17): aria-disabled, ainda focável e sem efeito ao ativar. */
async function expectUnavailable(
  element: HTMLElement,
  onPageChange: ReturnType<typeof vi.fn>,
) {
  expect(element).toHaveAttribute('aria-disabled', 'true')
  expect(element).toBeEnabled()
  element.focus()
  expect(element).toHaveFocus()
  await userEvent.click(element)
  await userEvent.keyboard('{Enter}')
  expect(onPageChange).not.toHaveBeenCalled()
}

const expectAvailable = (element: HTMLElement) =>
  expect(element).not.toHaveAttribute('aria-disabled')

describe('Pagination', () => {
  it('makes first and previous unavailable when the API says it is the first page (CA-43)', async () => {
    const { button, onPageChange } = setup(1)

    await expectUnavailable(button('First page'), onPageChange)
    await expectUnavailable(button('Previous page'), onPageChange)
    expectAvailable(button('Next page'))
    expectAvailable(button('Last page'))
  })

  it('makes next and last unavailable when the API says it is the last page (CA-43)', async () => {
    const { button, onPageChange } = setup(14)

    await expectUnavailable(button('Next page'), onPageChange)
    await expectUnavailable(button('Last page'), onPageChange)
  })

  it('follows the first/last flags rather than computing them (D-17)', () => {
    const { button } = setup(5, 14, { isFirst: true, isLast: true })

    expect(button('Previous page')).toHaveAttribute('aria-disabled', 'true')
    expect(button('Next page')).toHaveAttribute('aria-disabled', 'true')
  })

  it('marks the current page and makes it unavailable, keeping it focusable (D-17)', async () => {
    const { button, onPageChange } = setup(3)

    expect(button('Page 3')).toHaveAttribute('aria-current', 'page')
    await expectUnavailable(button('Page 3'), onPageChange)
    expect(button('Page 2')).not.toHaveAttribute('aria-current')
    expectAvailable(button('Page 2'))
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
    const { button, onPageChange } = setup(7)

    await userEvent.click(button(name))

    expect(onPageChange).toHaveBeenCalledWith(expected)
  })
})
