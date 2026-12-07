import { render, screen } from '@testing-library/react'
import { PublishButton } from './PublishButton'

describe('PublishButton', () => {
  it('is announced as not available yet', () => {
    render(<PublishButton />)
    const button = screen.getByRole('button', { name: 'Publicar (em breve)' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
  })
})
