/**
 * Which component files still read brandable tokens straight from the token
 * modules instead of from the theme.
 *
 * A component that imports `colors` (or `typography`, `shadows`, `focusRing`,
 * `fontSize`, `borderRadius`)
 * as a value is fixed to the kit's own look: a `brand` on the provider cannot
 * reach it, and in the past the same shortcut is how components ended up
 * reading the light palette in dark mode. The fix is to take the tokens from
 * `useThemeContext().tokens` / `useThemeTokens()` and pass them to the style
 * builder (see `Button`).
 *
 * `staticTokenImports.json` lists the files not yet moved. The guard test
 * fails when a file outside the list starts importing them, and when a listed
 * file stops (so the list only ever shrinks, and says what is left).
 */

/** Names a brand can change: colours, typefaces, type sizes and corners. Weights and spacing are not. */
const BRANDABLE = new Set([
  'colors',
  'typography',
  'typographyVariants',
  'fontFamily',
  'fontScale',
  'fontSize',
  'lineHeight',
  'radiusScale',
  'borderRadius',
  'radius',
  'shadows',
  'boxShadows',
  'themedBoxShadows',
  'focusRing',
])

/** Modules where every value export is brandable. */
const BRANDABLE_MODULES = /(^|\/)tokens\/(colors|shadows)$/
/** Modules that mix brandable names with ones that are not. */
const MIXED_MODULES = /(^|\/)tokens(\/(typography|borders|index))?$/

const IMPORT = /import\s+(type\s+)?([^;'"]*?)\s+from\s+['"]([^'"]+)['"]/g

/** The brandable names a source file imports as values from the token modules. */
export function staticTokenImports(source: string): string[] {
  const found = new Set<string>()
  for (const match of source.matchAll(IMPORT)) {
    const [, typeOnly, clause, module] = match
    if (typeOnly) continue
    if (!BRANDABLE_MODULES.test(module) && !MIXED_MODULES.test(module)) continue
    const braces = /\{([^}]*)\}/.exec(clause)
    if (!braces) continue
    for (const part of braces[1].split(',')) {
      const spec = part.trim()
      if (!spec || spec.startsWith('type ')) continue
      const name = spec.split(/\s+as\s+/)[0].trim()
      if (BRANDABLE.has(name)) found.add(name)
    }
  }
  return [...found].sort()
}
