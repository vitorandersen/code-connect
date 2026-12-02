import { render, screen } from '@testing-library/react'
import { DividerWithText } from './DividerWithText'

describe('DividerWithText', () => {
  it('renders its text where assistive tech can read it', () => {
    render(<DividerWithText>ou entre com outras contas</DividerWithText>)
    const text = screen.getByText('ou entre com outras contas')
    expect(text).toBeVisible()
    expect(text.closest('[role="separator"], [aria-hidden="true"]')).toBeNull()
  })
})
