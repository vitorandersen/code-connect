import type { ReactNode } from 'react'
import { Icon } from '../../atoms/Icon'
import type { IconName } from '../../atoms/Icon'
import { TextLink } from '../../atoms/TextLink'

type AuthSwitchPromptProps = {
  text: string
  href: string
  icon: IconName
  children: ReactNode
}

export function AuthSwitchPrompt({ text, href, icon, children }: AuthSwitchPromptProps) {
  return (
    <div className="mt-8 flex flex-col items-center gap-3 text-lg">
      <p>{text}</p>
      <TextLink href={href} variant="primary">
        {children} <Icon name={icon} />
      </TextLink>
    </div>
  )
}
