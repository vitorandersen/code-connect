import { render, screen } from '@testing-library/react'
import { IconStat } from './IconStat'

describe('IconStat', () => {
  it('reads the count with its meaning', () => {
    render(
      <button>
        <IconStat icon="code" count={12} label="curtidas" />
      </button>,
    )
    expect(screen.getByRole('button', { name: '12 curtidas' })).toBeInTheDocument()
  })

  it('reads only the label without a count', () => {
    render(
      <button>
        <IconStat icon="share" label="Compartilhar" />
      </button>,
    )
    expect(screen.getByRole('button', { name: 'Compartilhar' })).toBeInTheDocument()
  })
})
