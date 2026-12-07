import type { InternalLine, PublicLine, SupplierDisplay } from './types'

// Turns internal lines into what may be shown. Supplier rates are shown like
// any other line and need no permission (G18). A supplier's name is shown only
// where staff have chosen to; its Autoura id never is.

export type SupplierDisplays = readonly SupplierDisplay[]

function displayOf(line: InternalLine, displays: SupplierDisplays): SupplierDisplay | undefined {
  return line.supplier ? displays.find((d) => d.supplierId === line.supplier?.id) : undefined
}

export function toPublicLines(lines: readonly InternalLine[], displays: SupplierDisplays): PublicLine[] {
  return lines.map((line, i) => {
    const display = displayOf(line, displays)
    return {
      number: i + 1,
      label: display?.label?.trim() || line.label,
      basis: line.basis,
      supplierName: display?.showByName ? (line.supplier?.name ?? null) : null,
      quantityRule: line.quantityRule,
      quantity: line.quantity,
      vehicleType: line.vehicle?.type ?? null,
      original: { ...line.original },
      fx: line.fx && { ...line.fx },
      unitRateCents: line.unitRateCents,
      amountCents: line.amountCents,
      status: line.status,
      reference: line.serviceCode ?? line.rateId.slice(0, 8),
      rateUpdatedAt: line.rateUpdatedAt,
      officialUrl: line.officialUrl,
      validFrom: line.validFrom,
      validTo: line.validTo,
    }
  })
}

/** Supplier ids, and the names staff have not chosen to show: never public. */
export function hiddenTerms(lines: readonly InternalLine[], displays: SupplierDisplays): string[] {
  const terms = new Set<string>()
  for (const line of lines) {
    if (!line.supplier) continue
    terms.add(line.supplier.id)
    if (!displayOf(line, displays)?.showByName) terms.add(line.supplier.name)
  }
  return [...terms]
}
