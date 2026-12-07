import { render } from '@testing-library/react'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('shows up to two initials, hidden from assistive tech', () => {
    const { container } = render(<Avatar name="júlio de andrade" />)
    const avatar = container.firstElementChild
    expect(avatar).toHaveTextContent('JD')
    expect(avatar).toHaveAttribute('aria-hidden', 'true')
  })
})
