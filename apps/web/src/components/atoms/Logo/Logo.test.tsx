import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('is announced once, as an image named CodeConnect', () => {
    render(<Logo />)
    expect(screen.getByRole('img', { name: 'CodeConnect' })).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(1)
  })
})
