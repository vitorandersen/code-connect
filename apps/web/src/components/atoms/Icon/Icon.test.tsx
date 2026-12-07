import { render } from '@testing-library/react'
import { Icon } from './Icon'

describe('Icon', () => {
  it('renders an svg hidden from assistive tech', () => {
    const { container } = render(<Icon name="check" />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it.each(['code', 'share', 'chat', 'search', 'menu'] as const)('draws the %s icon', (name) => {
    const { container } = render(<Icon name={name} />)
    expect(container.querySelector('path')).toHaveAttribute('d')
  })
})
