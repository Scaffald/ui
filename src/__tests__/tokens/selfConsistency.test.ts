/**
 * Tokens that used to disagree with themselves (Scaffald/SaaS#1538).
 *
 * One focus colour per theme, one kicker style, comments that match their
 * values, and no type under the 11px floor outside the named exceptions.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { colors } from '../../tokens/colors'
import { focusRing } from '../../tokens/shadows'
import { radius, radiusScale } from '../../tokens/borders'
import { spacing } from '../../tokens/spacing'
import {
  chartFontSize,
  fontScale,
  kickerStyle,
  letterSpacing,
  typography,
} from '../../tokens/typography'
import { focusRingStyle } from '../../components/Button/interaction'
import { getFieldBorderColor } from '../../components/Input/field'
import { getFocusBoxShadow } from '../../components/Input/Input.styles'
import { getFocusRingStyle, getCombinedFocusStyle } from '../../utils/focusRing'

const src = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (path: string) => readFileSync(join(src, path), 'utf8')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      return name === '__tests__' ? [] : sourceFiles(path)
    }
    return /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) ? [path] : []
  })
}

describe('one focus colour per theme', () => {
  it('light is primary[600] from one token, and the others alias it', () => {
    expect(colors.border.light.focus).toBe(colors.primary[600])
    expect(colors.border.focus).toBe(colors.border.light.focus)
    expect(focusRing.light.color).toBe(colors.border.light.focus)
    expect(focusRing.light.boxShadow).toContain(colors.border.light.focus)
    expect(focusRing.light.outline).toContain(colors.border.light.focus)
  })

  it('dark is primary[300] from one token', () => {
    expect(colors.border.dark.focus).toBe(colors.primary[300])
    expect(focusRing.dark.color).toBe(colors.border.dark.focus)
    expect(focusRing.dark.boxShadow).toContain(colors.border.dark.focus)
  })

  it('colors.ts writes each focus hex once', () => {
    const file = read('tokens/colors.ts')
    expect(file.match(/^const FOCUS_LIGHT = /gm)).toHaveLength(1)
    expect(file.match(/focus: FOCUS_LIGHT/g)).toHaveLength(2) // border.light.focus + the legacy alias
    expect(file.match(/focus: FOCUS_DARK/g)).toHaveLength(1)
    expect(file).not.toMatch(/focus: '#/)
  })

  it.each(['light', 'dark'] as const)('every ring and the field border read it (%s)', (theme) => {
    const focus = colors.border[theme].focus
    expect(JSON.stringify(focusRingStyle(theme))).toContain(focus)
    expect(getFieldBorderColor(theme, { focused: true })).toBe(focus)
    expect(JSON.stringify(getFocusRingStyle(true, false, 'base', theme))).toContain(focus)
    expect(JSON.stringify(getCombinedFocusStyle(true, false, 'card', theme))).toContain(focus)
  })

  it('the deprecated field helper follows the theme it is given (#1484)', () => {
    expect(getFocusBoxShadow('focused')).toBe(getFocusBoxShadow('focused', 'light'))
    expect(getFocusBoxShadow('focused', 'dark')).not.toBe(getFocusBoxShadow('focused', 'light'))
    expect(getFocusBoxShadow('default', 'dark')).toBeUndefined()
  })

  it('no component reads the theme-neutral focusBase ring (#1484)', () => {
    const offenders = sourceFiles(join(src, 'components')).filter((file) =>
      readFileSync(file, 'utf8').includes('focusBase')
    )
    expect(offenders.map((file) => relative(src, file))).toEqual([])
  })
})

describe('one kicker style', () => {
  it('typography.kicker is 11px, uppercase, on the kicker tracking', () => {
    expect(typography.kicker).toBe(kickerStyle)
    expect(typography.kicker.fontSize).toBe(fontScale.step1)
    expect(typography.kicker.letterSpacing).toBe(letterSpacing.kicker)
    expect(typography.kicker.textTransform).toBe('uppercase')
  })

  it.each(['components/Metric/Metric.tsx', 'components/ScreenHeader/ScreenHeader.tsx'])(
    '%s uses it and sets no tracking of its own',
    (path) => {
      const file = read(path)
      expect(file).toContain('typography.kicker')
      expect(file).not.toMatch(/letterSpacing:\s*\d/)
      expect(file).not.toMatch(/textTransform:\s*'uppercase'/)
    }
  )

  // The decision on Scaffald/SaaS#1538: a sidebar section heading is a
  // kicker; a filter-sheet heading is sentence case.
  it('the sidebar section heading spreads it', () => {
    const file = read('components/Sidebar/SidebarMenuItem.styles.ts')
    expect(file).toContain('...typography.kicker')
    expect(file).not.toMatch(/textTransform:\s*'uppercase'/)
  })

  it('filter-sheet headings are not uppercase', () => {
    expect(read('components/BottomBar/hooks/useFilterSheet.tsx')).not.toMatch(
      /textTransform:\s*'uppercase'/
    )
  })
})

describe('comments match values', () => {
  it('spacing has the number of steps its comment says', () => {
    const steps = Object.keys(spacing).length
    expect(steps).toBe(28)
    expect(read('tokens/spacing.ts')).toContain(`Spacing scale: ${steps} steps`)
  })

  it('radius.sm is the 4px step, and borders.ts says so', () => {
    expect(radius.sm).toBe(radiusScale.md)
    expect(radius.sm).not.toBe(radiusScale.sm)
    expect(radius.xxxs).toBe(radiusScale.sm)
    expect(radius.lg).toBe(radiusScale.lg)
    expect(read('tokens/borders.ts')).toContain('`radius.sm` is 4, `radiusScale.sm` is 2')
  })

  it('fields are listed under the radius step they draw at', () => {
    const file = read('tokens/borders.ts')
    expect(file).not.toMatch(/md 4\s+— inputs/)
    expect(file).toMatch(/lg 7\s+— field boxes/)
  })
})

describe('the 11px floor', () => {
  it('chart axis labels are the named exception, and stay under it', () => {
    expect(chartFontSize.axis).toBeLessThan(fontScale.step1)
    expect(chartFontSize.axisCompact).toBeLessThan(chartFontSize.axis)
    expect(chartFontSize.axisCompact).toBeGreaterThanOrEqual(9)
  })

  it('no component writes a font size under 11', () => {
    // Avatar's size table is the documented exception: initials are a glyph
    // sized to a 16/20/24px circle, drawn with allowFontScaling={false}.
    const allowed = new Set(['components/Avatar/Avatar.tsx'])
    const small = /\b\w*[fF]ontSize\w*['"]?\s*[:=]\s*\{?\s*['"]?(?:10|[0-9])(?:\.\d+)?(?:px)?['"]?\s*(?=[,}\s;)]|$)/
    const offenders: string[] = []
    for (const file of sourceFiles(join(src, 'components'))) {
      const path = relative(src, file)
      if (allowed.has(path)) continue
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
          if (small.test(line) || /fontSize[^\n]*\?\s*(?:10|[0-9])\s*:/.test(line) || /fontSize[^\n]*:\s*(?:10|[0-9])\s*,?\s*$/.test(line)) {
            offenders.push(`${path}:${index + 1}: ${line.trim()}`)
          }
        })
    }
    expect(offenders).toEqual([])
  })
})
