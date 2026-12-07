import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CodeBlock } from './CodeBlock'

describe('CodeBlock', () => {
  it('shows the code in a labelled region reachable with the keyboard', async () => {
    render(<CodeBlock code={'const a = 1\nconst b = 2'} />)

    expect(screen.getByRole('heading', { name: 'Código:' })).toBeInTheDocument()
    const region = screen.getByRole('region', { name: 'Código:' })
    expect(region).toHaveTextContent('const a = 1 const b = 2')

    await userEvent.tab()
    expect(region).toHaveFocus()
  })
})
