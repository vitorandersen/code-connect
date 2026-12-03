import { render, screen } from '@testing-library/react'
import { SignupPage } from './SignupPage'

describe('SignupPage', () => {
  it('renders the signup screen', () => {
    render(<SignupPage />)
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /faça seu login/i })).toBeInTheDocument()
  })
})
