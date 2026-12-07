import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SortTabs } from './SortTabs'

describe('SortTabs', () => {
  it('marks the current order and switches to the other', async () => {
    const onChange = vi.fn()
    render(<SortTabs value="-createdAt" onChange={onChange} />)

    expect(screen.getByRole('button', { name: 'Recentes' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Populares' })).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    expect(onChange).toHaveBeenCalledWith('-likes')
  })
})
