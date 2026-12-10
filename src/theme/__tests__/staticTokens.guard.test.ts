/**
 * The ratchet behind the brand seam: see `../staticTokens.ts`.
 *
 * To move a component onto the theme, change it to read tokens from the
 * provider, then delete its line from `staticTokenImports.json`. To refresh
 * the list after a larger change, run this file with `UPDATE_STATIC_TOKENS=1`.
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { staticTokenImports } from '../staticTokens'
import listed from '../staticTokenImports.json'

const themeDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const componentsDir = join(themeDir, '..', 'components')

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (entry !== '__tests__') sourceFiles(full, out)
    } else if (/\.tsx?$/.test(entry) && !/\.(test|spec|stories)\.tsx?$/.test(entry)) {
      out.push(full)
    }
  }
  return out
}

const offenders = sourceFiles(componentsDir)
  .filter((file) => staticTokenImports(readFileSync(file, 'utf8')).length > 0)
  .map((file) => relative(componentsDir, file).split(sep).join('/'))
  .sort()

if (process.env.UPDATE_STATIC_TOKENS) {
  writeFileSync(join(themeDir, 'staticTokenImports.json'), `${JSON.stringify(offenders, null, 2)}\n`)
}

describe('staticTokenImports', () => {
  it('finds value imports of brandable tokens', () => {
    expect(staticTokenImports(`import { colors } from '../../tokens/colors'`)).toEqual(['colors'])
    expect(
      staticTokenImports(`import {\n  typography,\n  fontSize,\n} from '../../tokens/typography'`)
    ).toEqual(['fontSize', 'typography'])
    expect(staticTokenImports(`import { borderRadius, borderWidth } from '../../tokens/borders'`)).toEqual([
      'borderRadius',
    ])
    expect(staticTokenImports(`import { colors as c, spacing } from '../../tokens'`)).toEqual(['colors'])
    expect(staticTokenImports(`import { focusRing, shadows } from '../tokens/shadows'`)).toEqual([
      'focusRing',
      'shadows',
    ])
  })

  it('ignores types, weights, spacing and other modules', () => {
    expect(staticTokenImports(`import type { ResolvedThemeMode } from '../../tokens/colors'`)).toEqual([])
    expect(staticTokenImports(`import { type ColorToken } from '../../tokens/colors'`)).toEqual([])
    expect(staticTokenImports(`import { fontWeight, letterSpacing } from '../../tokens/typography'`)).toEqual([])
    expect(staticTokenImports(`import { spacing } from '../../tokens/spacing'`)).toEqual([])
    expect(staticTokenImports(`import { colors } from './chartColors'`)).toEqual([])
  })
})

describe('components read brandable tokens from the theme', () => {
  const allowed = new Set<string>(listed)

  it('no component outside the list imports them from the token modules', () => {
    expect(offenders.filter((file) => !allowed.has(file))).toEqual([])
  })

  it('every listed file still does (delete the line when a component is moved)', () => {
    const current = new Set(offenders)
    expect(listed.filter((file) => !current.has(file))).toEqual([])
  })
})
