import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NavItem } from './NavItem'

describe('NavItem', () => {
  it('renders a link that can mark the current page', () => {
    render(<NavItem icon="feed" label="Feed" href="#/" current />)
    const link = screen.getByRole('link', { name: 'Feed' })
    expect(link).toHaveAttribute('href', '#/')
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  it('renders a button without href', async () => {
    const onClick = vi.fn()
    render(<NavItem icon="logout" label="Sair" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('announces a feature that is not available yet and ignores clicks', async () => {
    const onClick = vi.fn()
    render(<NavItem icon="info" label="Sobre nós" onClick={onClick} soon />)
    const item = screen.getByRole('button', { name: 'Sobre nós (em breve)' })
    expect(item).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(item)
    expect(onClick).not.toHaveBeenCalled()
  })
})
