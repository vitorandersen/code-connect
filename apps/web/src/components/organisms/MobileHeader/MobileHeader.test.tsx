import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MobileHeader } from './MobileHeader'

describe('MobileHeader', () => {
  it('opens the menu from the ☰ button', async () => {
    render(<MobileHeader isAuthenticated={false} onSignOut={vi.fn()} />)
    const toggle = screen.getByRole('button', { name: 'Abrir menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()

    await userEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
  })

  it('closes with Escape and gives focus back to the button', async () => {
    render(<MobileHeader isAuthenticated onSignOut={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveFocus()
  })

  it('closes after signing out', async () => {
    const onSignOut = vi.fn()
    render(<MobileHeader isAuthenticated onSignOut={onSignOut} />)
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onSignOut).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })
})
