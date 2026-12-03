import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getCurrentUser } from '../api/auth'
import { HomePage } from '../components/pages/HomePage'
import { LoginPage } from '../components/pages/LoginPage'
import { SignupPage } from '../components/pages/SignupPage'
import html from '../../index.html?raw'
import { findA11yViolations } from './a11y'

// WCAG 2.2 AA checks that can run without a browser. Color contrast lives in contrast.test.ts.

vi.mock('../api/auth')

const pages = [
  { name: 'LoginPage', Page: LoginPage, submit: /login/i, title: /login/i },
  { name: 'SignupPage', Page: SignupPage, submit: /cadastrar/i, title: /cadastro/i },
]

describe.each(pages)('$name accessibility (WCAG 2.2 AA)', ({ Page, submit, title }) => {
  it('sets a document title that names the page (2.4.2)', () => {
    render(<Page />)
    expect(document.title).toMatch(title)
  })

  it('has no axe violations in its initial state', async () => {
    const { container } = render(<Page />)
    expect(await findA11yViolations(container)).toEqual([])
  })

  it('has no axe violations while showing validation errors', async () => {
    const { container } = render(<Page />)
    await userEvent.click(screen.getByRole('button', { name: submit }))
    expect(await findA11yViolations(container)).toEqual([])
  })

  it('links invalid fields to their error messages (3.3.1)', async () => {
    render(<Page />)
    await userEvent.click(screen.getByRole('button', { name: submit }))
    const invalid = screen.getAllByRole('textbox').concat(
      [...document.querySelectorAll<HTMLInputElement>('input[type="password"]')],
    )
    for (const field of invalid) {
      expect(field).toHaveAttribute('aria-invalid', 'true')
      expect(field).toHaveAccessibleDescription()
    }
  })

  it('has exactly one level-1 heading (1.3.1, 2.4.6)', () => {
    render(<Page />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('exposes a main landmark (1.3.1)', () => {
    render(<Page />)
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('reaches every interactive control with the keyboard (2.1.1)', async () => {
    render(<Page />)
    const controls = [
      ...screen.getAllByRole('textbox'),
      ...document.querySelectorAll('input[type="password"]'),
      ...screen.getAllByRole('checkbox'),
      ...screen.getAllByRole('button'),
      ...screen.getAllByRole('link'),
    ]
    const reached = new Set<Element>()
    for (let i = 0; i < controls.length + 2; i++) {
      await userEvent.tab()
      if (document.activeElement) reached.add(document.activeElement)
    }
    for (const control of controls) expect(reached.has(control), control.outerHTML).toBe(true)
  })

  it('keeps the text of the "ou entre com outras contas" divider available to assistive tech (1.3.1)', () => {
    render(<Page />)
    // Children of role="separator" are presentational, so its text is hidden from screen readers.
    const divider = screen.getByText('ou entre com outras contas')
    expect(divider.closest('[role="separator"]')).toBeNull()
  })
})

describe('HomePage accessibility (WCAG 2.2 AA)', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: '1', name: 'Ana', email: 'ana@exemplo.com', createdAt: '' })
  })

  it('sets a document title that names the page (2.4.2)', () => {
    render(<HomePage />)
    expect(document.title).toMatch(/início/i)
  })

  it('has one h1 inside a main landmark (1.3.1)', () => {
    render(<HomePage />)
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1 }))
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('has no axe violations once the user is loaded', async () => {
    const { container } = render(<HomePage />)
    await screen.findByText('Olá, Ana!')
    expect(await findA11yViolations(container)).toEqual([])
  })
})

describe('findA11yViolations', () => {
  it('reports real violations (sanity check of the axe setup)', async () => {
    const { container } = render(<input type="text" />)
    expect(await findA11yViolations(container)).toEqual([expect.stringContaining('[label]')])
  })
})

describe('index.html (WCAG 2.2 AA)', () => {
  it('declares the page language (3.1.1)', () => {
    expect(html).toMatch(/<html[^>]*\slang="pt-BR"/)
  })

  it('has a descriptive title (2.4.2)', () => {
    expect(html).toMatch(/<title>[^<]+<\/title>/)
  })

  it('does not block zoom (1.4.4)', () => {
    expect(html).not.toMatch(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/)
  })
})
