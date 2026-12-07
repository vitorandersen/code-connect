import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from './SearchBar'

describe('SearchBar', () => {
  it('adds the typed term on Enter and clears the box', async () => {
    const onAddTerm = vi.fn()
    render(<SearchBar onAddTerm={onAddTerm} />)
    const box = screen.getByRole('searchbox', { name: 'Buscar posts' })

    await userEvent.type(box, '  React {Enter}')

    expect(onAddTerm).toHaveBeenCalledWith('React')
    expect(box).toHaveValue('')
  })

  it('ignores an empty search', async () => {
    const onAddTerm = vi.fn()
    render(<SearchBar onAddTerm={onAddTerm} />)
    await userEvent.type(screen.getByRole('searchbox'), '   {Enter}')
    expect(onAddTerm).not.toHaveBeenCalled()
  })
})
