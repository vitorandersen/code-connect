import { render, screen } from '@testing-library/react'
import { AuthSwitchPrompt } from './AuthSwitchPrompt'

describe('AuthSwitchPrompt', () => {
  it('renders the prompt text and a link to the other page', () => {
    render(
      <AuthSwitchPrompt text="Já tem conta?" href="#/login" icon="login">
        Faça seu login!
      </AuthSwitchPrompt>,
    )
    expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /faça seu login/i })).toHaveAttribute('href', '#/login')
  })
})
