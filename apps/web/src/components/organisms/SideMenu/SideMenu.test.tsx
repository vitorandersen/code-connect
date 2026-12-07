import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SideMenu } from './SideMenu'

describe('SideMenu', () => {
  it('shows the logo, "Publicar" and "Sair" for a logged-in user', async () => {
    const onSignOut = vi.fn()
    render(<SideMenu isAuthenticated onSignOut={onSignOut} current="feed" />)

    expect(screen.getByRole('img', { name: 'CodeConnect' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /publicar/i })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onSignOut).toHaveBeenCalledTimes(1)
  })

  it('shows "Login" instead of "Sair" for a visitor', () => {
    render(<SideMenu isAuthenticated={false} onSignOut={vi.fn()} />)
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  })
})
