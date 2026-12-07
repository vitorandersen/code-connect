import { fireEvent, render, screen } from '@testing-library/react'
import { PostThumbnail } from './PostThumbnail'

describe('PostThumbnail', () => {
  it('shows the image when there is one', () => {
    render(<PostThumbnail src="/thumbnails/1.png" />)
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/thumbnails/1.png')
    expect(screen.queryByText('Post sem imagem')).not.toBeInTheDocument()
  })

  it('shows a placeholder when the post has no image', () => {
    render(<PostThumbnail src={null} />)
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument()
    expect(screen.getByText('Post sem imagem')).toBeInTheDocument()
  })

  it('falls back to the placeholder when the image fails to load', () => {
    render(<PostThumbnail src="/thumbnails/missing.png" size="detail" />)
    fireEvent.error(screen.getByRole('presentation'))
    expect(screen.getByText('Post sem imagem')).toBeInTheDocument()
  })
})
