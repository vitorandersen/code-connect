import { Icon } from '../Icon'
import type { IconName } from '../Icon'

type IconStatProps = {
  icon: IconName
  count?: number
  /** What the count means, read after it by screen readers ("12 curtidas"). */
  label: string
}

/** An icon over a number, as in the post cards' stats. Wrap it in a button or link to make it interactive. */
export function IconStat({ icon, count, label }: IconStatProps) {
  return (
    <span className="inline-flex flex-col items-center">
      <Icon name={icon} className="size-6" />
      {count === undefined ? (
        <span className="sr-only">{label}</span>
      ) : (
        <span className="text-sm">
          {count}
          {' '}
          <span className="sr-only">{label}</span>
        </span>
      )}
    </span>
  )
}
