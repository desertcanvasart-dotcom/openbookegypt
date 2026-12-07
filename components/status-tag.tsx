import { Icon, type IconName } from './icon'

const STATUS = {
  confirmed: { word: 'Confirmed', icon: 'check', colours: 'bg-confirmed-bg text-confirmed' },
  provisional: { word: 'Provisional', icon: 'clock', colours: 'bg-provisional-bg text-provisional' },
  unavailable: { word: 'Unavailable', icon: 'slash', colours: 'bg-unavailable-bg text-unavailable' },
  included: { word: 'Included', icon: 'check', colours: 'bg-mist-soft text-ink' },
  'not-included': { word: 'Not included', icon: 'minus', colours: 'bg-mist-soft text-ink' },
} as const satisfies Record<string, { word: string; icon: IconName; colours: string }>

export type Status = keyof typeof STATUS

/** Where an arrangement stands. These five values only: icon, word and colours together. */
export function StatusTag({ status }: { status: Status }) {
  const { word, icon, colours } = STATUS[status]
  return (
    <span className={`obe-status-tag inline-flex items-center gap-4 rounded-tag px-8 text-label ${colours}`}>
      <Icon name={icon} />
      {word}
    </span>
  )
}
