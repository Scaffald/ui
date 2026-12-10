/**
 * Charts under a brand: the data palette and the chart style builder take
 * their colours and typeface from the theme they are handed, and from the
 * kit's own when they are handed none. The palette's hues stay the ones the
 * kit chose (teal, slate, amber, moss, terracotta, grey); a brand moves the
 * steps of those ramps, not which ramps a chart uses.
 */

import { describe, expect, it } from 'vitest'
import { getChartStyles } from '../Chart.styles'
import { calculatePieAngles, getBarChartColors, getChartColors } from '../Chart.utils'
import {
  chartAccent,
  chartAccentRamp,
  chartAxisText,
  chartGrid,
  chartSeriesColors,
  chartTrack,
  chartTrendColor,
} from '../chartPalette'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { typography } from '../../../tokens/typography'

const brand = createTheme({
  colors: { primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
})

describe('Charts and a brand', () => {
  it('are unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(chartSeriesColors(theme, 8)).toEqual(chartSeriesColors(theme, 8, defaultTheme))
      expect(chartAccentRamp(theme, 6)).toEqual(chartAccentRamp(theme, 6, defaultTheme))
      expect(chartAccent(theme)).toBe(chartAccent(theme, defaultTheme))
      expect(chartTrack(theme)).toBe(chartTrack(theme, defaultTheme))
      expect(chartGrid(theme)).toBe(chartGrid(theme, defaultTheme))
      expect(chartAxisText(theme)).toBe(chartAxisText(theme, defaultTheme))
      expect(chartTrendColor(theme, 'up')).toBe(chartTrendColor(theme, 'up', defaultTheme))
      expect(getChartStyles(theme)).toEqual(getChartStyles(theme, defaultTheme))
      expect(getChartColors('primary', 5, theme)).toEqual(getChartColors('primary', 5, theme, defaultTheme))
      expect(getChartColors('colorful', 5, theme)).toEqual(getChartColors('colorful', 5, theme, defaultTheme))
      expect(getBarChartColors('1', theme)).toEqual(getBarChartColors('1', theme, defaultTheme))
    }
  })

  it('keep the palette the kit chose', () => {
    expect(chartSeriesColors('light', 7)).toEqual([
      colors.primary[500],
      colors.info[400],
      colors.warning[500],
      colors.success[400],
      colors.error[400],
      colors.gray[400],
      colors.primary[500],
    ])
    expect(chartSeriesColors('dark', 6)).toEqual([
      colors.primary[300],
      colors.info[300],
      colors.warning[400],
      colors.success[300],
      colors.error[300],
      colors.gray[400],
    ])
    expect(chartAccent('light')).toBe(colors.primary[500])
    expect(chartAccent('dark')).toBe(colors.primary[300])
    expect(chartTrack('light')).toBe(colors.bg.light.muted)
    expect(chartGrid('dark')).toBe(colors.border.dark.subtle)
    expect(getChartStyles('light').axisLabel).toMatchObject({ ...typography.caption, letterSpacing: 0 })
    expect(calculatePieAngles([{ label: 'a', value: 1 }])[0].color).toBe(colors.primary[600])
  })

  it('lead the series with the brand accent and leave the other hues alone', () => {
    expect(chartAccent('light', brand)).toBe('#07877a')
    expect(chartAccent('dark', brand)).toBe('#6bbfb3')
    const series = chartSeriesColors('light', 6, brand)
    expect(series[0]).toBe('#07877a')
    expect(series.slice(1)).toEqual(chartSeriesColors('light', 6).slice(1))
    expect(chartAccentRamp('light', 2, brand)).toEqual(['#056f64', '#39a497'])
    expect(getChartColors('primary', 1, 'light', brand)).toEqual(['#056f64'])
    expect(getChartColors('colorful', 1, 'dark', brand)).toEqual(['#6bbfb3'])
    expect(getBarChartColors('1', 'light', brand)[0]).toBe('#07877a')
    expect(calculatePieAngles([{ label: 'a', value: 1 }], brand)[0].color).toBe('#056f64')
    // A slice that names its colour keeps it.
    expect(calculatePieAngles([{ label: 'a', value: 1, color: '#123456' }], brand)[0].color).toBe('#123456')
  })

  it('set axis labels in the brand face and on its scale', () => {
    expect(getChartStyles('light', brand).axisLabel.fontFamily).toBe('Barlow_400Regular')
    const roomy = createTheme({ fontScale: { [stepOf(typography.caption.fontSize)]: 13 } })
    expect(getChartStyles('light', roomy).axisLabel.fontSize).toBe(13)
    expect(getChartStyles('light').axisLabel.fontSize).toBe(typography.caption.fontSize)
  })

  it('weights hand-set chart text the way the kit did', () => {
    // DeltaBadge, ProgressRing and RadarChart set `font('body', '600')` where
    // they used to pair the caption/body family with a 600 weight.
    expect(defaultTheme.font('body', '600')).toEqual({ fontFamily: typography.caption.fontFamily, fontWeight: '600' })
    expect(typography.body.fontFamily).toBe(typography.caption.fontFamily)
    expect(brand.font('body', '600')).toEqual({ fontFamily: 'Barlow_600SemiBold', fontWeight: '400' })
  })
})

/** The type step a size sits on, looked up so the test follows the kit's scale. */
function stepOf(size: number): keyof typeof defaultTheme.fontScale {
  const step = (Object.keys(defaultTheme.fontScale) as (keyof typeof defaultTheme.fontScale)[]).find(
    (key) => defaultTheme.fontScale[key] === size
  )
  if (!step) throw new Error(`no type step is ${size}`)
  return step
}
