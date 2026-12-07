import type { ReactNode } from 'react'

interface TravellerSelectorProps {
  /** Unique on the page: the radio group's name. */
  name: string
  sizes: readonly number[]
  selected: number
}

/**
 * Native radios that switch between approved ledgers already in the HTML. The
 * switching is CSS (`.obe-sizes` in globals.css), so it works without
 * JavaScript and cannot recalculate anything. Use inside <PricesBySize>.
 */
export function TravellerSelector({ name, sizes, selected }: TravellerSelectorProps) {
  return (
    <fieldset className="obe-traveller-selector">
      <legend className="mb-8 text-label">Travellers</legend>
      <div className="flex flex-wrap gap-8">
        {sizes.map((size) => (
          <label
            key={size}
            className="tabular relative flex size-control cursor-pointer items-center justify-center rounded-control border border-line-strong bg-surface-raised text-label transition-colors hover:bg-mist has-checked:border-graphite has-checked:bg-graphite has-checked:text-on-graphite has-checked:underline has-checked:underline-offset-4 has-focus-visible:shadow-focus"
          >
            <input
              type="radio"
              name={name}
              value={size}
              defaultChecked={size === selected}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {size}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Holds one selector and everything that follows it. One selector each. */
export function PricesBySize({ children }: { children: ReactNode }) {
  return <div className="obe-sizes">{children}</div>
}

/** Shown only while `pax` is selected: a ledger, a total, a DateStamp. */
export function ForSize({ pax, children }: { pax: number; children: ReactNode }) {
  return <div data-pax={pax}>{children}</div>
}
