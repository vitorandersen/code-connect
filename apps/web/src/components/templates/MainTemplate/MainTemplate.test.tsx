import { render, screen } from '@testing-library/react'
import { MainTemplate } from './MainTemplate'

describe('MainTemplate', () => {
  it('sets the tab title and renders the content in main', () => {
    render(
      <MainTemplate title="Feed" isAuthenticated={false} onSignOut={vi.fn()}>
        <h1>Feed</h1>
      </MainTemplate>,
    )

    expect(document.title).toBe('Feed | CODE CONNECT')
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1 }))
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
  })
})
