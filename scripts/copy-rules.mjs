// Copy rules for Open Book Egypt (opening prompt §3 rule 1; tech spec §4).
// Pure: used by scripts/copy-lint.mjs and its tests.

/** Phrases that fail the build wherever they appear in site copy. */
export const BANNED = [
  { id: 'net-cost', pattern: /\bnet\s+cost\b/i, message: 'Say "operator rate", never "net cost".' },
  { id: 'our-cost', pattern: /\bour\s+cost\b/i, message: 'Say "operator rate", never "our cost".' },
  { id: 'real-cost', pattern: /\breal\s+cost\b/i, message: 'Say "operator rate", never "real cost".' },
  { id: 'true-cost', pattern: /\btrue\s+cost\b/i, message: 'Say "operator rate", never "true cost".' },
  { id: 'unforgettable', pattern: /\bunforgettable\b/i, message: 'Banned word: use a specific detail instead.' },
  { id: 'tailor-made', pattern: /\btailor[\s-]?made\b/i, message: 'Banned word: use a specific detail instead.' },
  { id: 'hidden-gem', pattern: /\bhidden\s+gems?\b/i, message: 'Banned phrase: use a specific detail instead.' },
  { id: 'once-in-a-lifetime', pattern: /\bonce[\s-]in[\s-]a[\s-]lifetime\b/i, message: 'Banned phrase: use a specific detail instead.' },
  { id: 'exclusive-deal', pattern: /\bexclusive\s+deals?\b/i, message: 'Banned phrase: no deal language.' },
  { id: 'only-n-left', pattern: /\bonly\s+(\d+|one|two|three|four|five|a\s+few)\s+(left|remaining|spots?|seats?|places?)\b/i, message: 'No urgency: never "only N left".' },
  { id: 'hurry', pattern: /\b(hurry|book\s+now\s+before|ends\s+(soon|tonight|today)|last\s+chance|limited[\s-]time)\b/i, message: 'No urgency or countdowns.' },
]

/** Words that warn: "cost" near prices is almost always wrong, but code may use it. */
export const WARN = [
  { id: 'cost', pattern: /\bcosts?\b/i, message: '"cost" in copy: prices are "operator rates". Add `copy-lint-ignore` on the line if this is not copy.' },
]

export const IGNORE_MARK = 'copy-lint-ignore'

/**
 * Check one file's text. Returns findings with 1-based line numbers.
 * A line containing `copy-lint-ignore` is skipped for warnings only:
 * banned phrases can never be waved through.
 */
export function checkText(text) {
  const findings = []
  const lines = text.split(/\r?\n/)
  lines.forEach((line, i) => {
    for (const rule of BANNED) {
      if (rule.pattern.test(line)) findings.push({ level: 'error', rule: rule.id, line: i + 1, message: rule.message, text: line.trim() })
    }
    if (line.includes(IGNORE_MARK)) return
    for (const rule of WARN) {
      if (rule.pattern.test(line)) findings.push({ level: 'warn', rule: rule.id, line: i + 1, message: rule.message, text: line.trim() })
    }
  })
  return findings
}
