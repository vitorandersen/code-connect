import { render, screen } from '@testing-library/react'
import { AppTemplate } from './AppTemplate'

describe('AppTemplate', () => {
  it('renders the title, tab title and children inside main', () => {
    render(
      <AppTemplate title="Início">
        <p>conteúdo</p>
      </AppTemplate>,
    )
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
    expect(document.title).toBe('Início | CODE CONNECT')
    expect(screen.getByText('conteúdo')).toBeInTheDocument()
  })
})
