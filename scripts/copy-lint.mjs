#!/usr/bin/env node
// Copy lint: fails on banned wording in site copy, warns on "cost".
// Scans the folders that hold copy shown to travellers or staff. The owner's
// source documents and docs/ are not scanned: they quote the banned words in
// order to ban them.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkText } from './copy-rules.mjs'

// fileURLToPath, not .pathname: the project folder has spaces in its name.
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const FOLDERS = ['app', 'components', 'lib', 'content']
const EXTENSIONS = /\.(ts|tsx|js|jsx|mjs|md|mdx|json|txt)$/
const SKIP = /(^|\/)(node_modules|\.next|__tests__)(\/|$)|\.test\.[a-z]+$/

function* files(dir) {
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return
  }
  for (const name of entries) {
    const path = join(dir, name)
    if (SKIP.test(relative(ROOT, path))) continue
    if (statSync(path).isDirectory()) yield* files(path)
    else if (EXTENSIONS.test(name)) yield path
  }
}

let errors = 0
let warnings = 0
for (const folder of FOLDERS) {
  for (const path of files(join(ROOT, folder))) {
    for (const f of checkText(readFileSync(path, 'utf8'))) {
      const where = `${relative(ROOT, path)}:${f.line}`
      if (f.level === 'error') {
        errors++
        console.error(`error  ${where}  [${f.rule}] ${f.message}\n       ${f.text}`)
      } else {
        warnings++
        console.warn(`warn   ${where}  [${f.rule}] ${f.message}\n       ${f.text}`)
      }
    }
  }
}

console.log(`copy lint: ${errors} error(s), ${warnings} warning(s)`)
process.exit(errors > 0 ? 1 : 0)
