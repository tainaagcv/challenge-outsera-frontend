import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QueryState } from './QueryState'

const messages = {
  emptyMessage: 'No results found',
  errorMessage: 'Unable to load data.',
}

describe('QueryState', () => {
  it('announces loading while pending (CA-10)', () => {
    render(
      <QueryState status="pending" {...messages}>
        content
      </QueryState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
    expect(screen.queryByText('content')).not.toBeInTheDocument()
  })

  it('shows the empty message, distinct from the error (CA-11)', () => {
    render(
      <QueryState status="success" isEmpty {...messages}>
        content
      </QueryState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('No results found')
    expect(screen.queryByText(/Unable to load/)).not.toBeInTheDocument()
  })

  it('shows the error with a retry button that calls onRetry (CA-12, CA-13)', async () => {
    const onRetry = vi.fn()
    render(
      <QueryState status="error" onRetry={onRetry} {...messages}>
        content
      </QueryState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Unable to load data. Please try again.',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('omits the retry button when the failure is not recoverable (D-10)', () => {
    render(
      <QueryState status="error" {...messages}>
        content
      </QueryState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      /^Unable to load data\.$/,
    )
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders the content on success', () => {
    render(
      <QueryState status="success" {...messages}>
        content
      </QueryState>,
    )

    expect(screen.getByText('content')).toBeInTheDocument()
  })

  it('shows a placeholder while pending and still announces loading (NF-52)', () => {
    render(
      <QueryState
        status="pending"
        placeholder={<div data-testid="placeholder" />}
        {...messages}
      >
        content
      </QueryState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
    expect(screen.getByRole('status')).toHaveClass('visually-hidden')
    expect(screen.getByTestId('placeholder')).toBeInTheDocument()
    expect(screen.queryByText('content')).not.toBeInTheDocument()
  })

  it('only announces loading when the placeholder is null (skeleton elsewhere)', () => {
    const { container } = render(
      <QueryState status="pending" placeholder={null} {...messages}>
        content
      </QueryState>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
    expect(screen.getByRole('status')).toHaveClass('visually-hidden')
    expect(container.children).toHaveLength(1)
  })
})
