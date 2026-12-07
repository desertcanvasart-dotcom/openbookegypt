import type { ReactNode } from 'react'
import { Icon, type IconName } from './icon'

const TONE = {
  neutral: { icon: 'info', colours: 'bg-mist-soft text-ink' },
  provisional: { icon: 'clock', colours: 'bg-provisional-bg text-provisional' },
  error: { icon: 'alert', colours: 'bg-error-bg text-error' },
} as const satisfies Record<string, { icon: IconName; colours: string }>

interface NoticeProps {
  tone: keyof typeof TONE
  /** The bold opening phrase. */
  lead: string
  children: ReactNode
  action?: ReactNode
}

/** A plain statement that is part of the page: never dismissed, never a toast. */
export function Notice({ tone, lead, children, action }: NoticeProps) {
  const { icon, colours } = TONE[tone]
  return (
    <div className={`obe-notice flex gap-12 rounded-control p-16 ${colours}`}>
      <span className="mt-4">
        <Icon name={icon} />
      </span>
      <div>
        <p>
          <strong className="font-semibold">{lead}</strong> {children}
        </p>
        {action && <div className="mt-16">{action}</div>}
      </div>
    </div>
  )
}
