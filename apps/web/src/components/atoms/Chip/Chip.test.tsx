import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Chip } from './Chip'

describe('Chip', () => {
  it('renders its label without a remove button by default', () => {
    render(<Chip label="React" />)
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('calls onRemove from its × button', async () => {
    const onRemove = vi.fn()
    render(<Chip label="React" onRemove={onRemove} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remover "React"' }))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })
})
