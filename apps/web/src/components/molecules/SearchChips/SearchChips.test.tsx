import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchChips } from './SearchChips'

describe('SearchChips', () => {
  it('renders nothing without terms', () => {
    const { container } = render(<SearchChips terms={[]} onRemove={vi.fn()} onClear={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('removes one term or clears them all', async () => {
    const onRemove = vi.fn()
    const onClear = vi.fn()
    render(<SearchChips terms={['React', 'CSS']} onRemove={onRemove} onClear={onClear} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Remover "CSS"' }))
    expect(onRemove).toHaveBeenCalledWith('CSS')

    await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    expect(onClear).toHaveBeenCalledTimes(1)
  })
})
