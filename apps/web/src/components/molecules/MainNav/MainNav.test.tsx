import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MainNav } from './MainNav'

describe('MainNav', () => {
  it('offers "Sair" to a logged-in user', async () => {
    const onSignOut = vi.fn()
    const onNavigate = vi.fn()
    render(<MainNav isAuthenticated onSignOut={onSignOut} onNavigate={onNavigate} current="feed" />)

    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onSignOut).toHaveBeenCalledTimes(1)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('offers "Login" to a visitor', () => {
    render(<MainNav isAuthenticated={false} onSignOut={vi.fn()} />)
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '#/login')
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  })
})
