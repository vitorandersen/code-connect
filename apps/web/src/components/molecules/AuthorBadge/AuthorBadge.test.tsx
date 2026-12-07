import { render, screen } from '@testing-library/react'
import { AuthorBadge } from './AuthorBadge'

describe('AuthorBadge', () => {
  it('shows the author handle', () => {
    render(<AuthorBadge author={{ id: '1', name: 'Júlio Andrade', handle: 'julio' }} />)
    expect(screen.getByText('@julio')).toBeInTheDocument()
  })
})
