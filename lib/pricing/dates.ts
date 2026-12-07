// Calendar dates are "YYYY-MM-DD" strings in UTC, so they compare as text.

export function utcDate(at: Date): string {
  return at.toISOString().slice(0, 10)
}

export function addDays(date: string, days: number): string {
  const at = new Date(`${date}T00:00:00Z`)
  at.setUTCDate(at.getUTCDate() + days)
  return utcDate(at)
}

export function earliest(dates: readonly [string, ...string[]]): string {
  return dates.reduce((a, b) => (b < a ? b : a))
}
