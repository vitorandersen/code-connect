import { useState } from 'react'
import { Icon } from '../../atoms/Icon'

type PostThumbnailProps = {
  /** Image URL, or null when the post has none. */
  src: string | null
  /** `feed`: the cards' 240px frame; `detail`: the post page's 320px image. */
  size?: 'feed' | 'detail'
}

const frames = {
  feed: 'h-60 p-6',
  detail: 'px-4 py-6',
}

/**
 * The gray frame around a post's image. Without an image, or if it fails to load, it shows a
 * placeholder of the same size, so the cards keep their layout.
 */
export function PostThumbnail({ src, size = 'feed' }: PostThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = src !== null && failedSrc !== src

  return (
    <div className={`flex flex-col rounded-t-lg bg-frame ${frames[size]}`}>
      <div
        className={`relative overflow-hidden rounded-lg shadow-[0_16px_24px_0_rgb(0_0_0/0.24)] ${size === 'feed' ? 'flex-1' : 'h-80'}`}
      >
        {showImage ? (
          // The title next to it already says what the post is about.
          <img
            src={src}
            alt=""
            // The feed shows many cards; only load the images that scroll into view.
            loading={size === 'feed' ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => setFailedSrc(src)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <ThumbnailPlaceholder />
        )}
      </div>
    </div>
  )
}

/** An editor-like block: the code icon over a few faded "lines of code". */
function ThumbnailPlaceholder() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface p-6">
      <Icon name="code" className="size-12 text-primary" />
      <div aria-hidden="true" className="flex w-full max-w-60 flex-col gap-2">
        <span className="h-2 w-3/4 rounded-full bg-subtle/30" />
        <span className="ml-6 h-2 w-1/2 rounded-full bg-subtle/30" />
        <span className="ml-6 h-2 w-2/3 rounded-full bg-primary/30" />
        <span className="h-2 w-1/3 rounded-full bg-subtle/30" />
      </div>
      <p className="text-xs text-subtle">Post sem imagem</p>
    </div>
  )
}
