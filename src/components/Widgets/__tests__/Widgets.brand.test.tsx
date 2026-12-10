/**
 * Widgets under a brand. The widgets build their styles in a private
 * `getStyles(theme, tokens)`, and under react-native-web those land in CSS
 * classes jsdom cannot read back, so this reads what does reach the DOM: the
 * KPI sparkline's stroke, an SVG attribute.
 */

import type { ReactElement } from 'react'
import { render } from '@testing-library/react-native'
import { describe, expect, it } from 'vitest'
import { MetricWidget } from '../Metrics/MetricWidget'
import { ThemeProvider } from '../../../theme/ThemeProvider'
import { createTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({ colors: { primary: { 300: '#6bbfb3', 500: '#07877a' } } })

function sparkline(tree: ReactElement): string {
  const { container } = render(tree)
  return container.innerHTML
}

const widget = <MetricWidget type="Chart 01" title="Visits" value={100} chartData={[10, 20, 30]} />

describe('Widgets and a brand', () => {
  it('draw the KPI line in the kit accent without one', () => {
    const html = sparkline(
      <ThemeProvider theme="light" onThemeChange={() => {}}>
        {widget}
      </ThemeProvider>
    )
    expect(html).toContain(colors.primary[500])
  })

  it('draw it in the brand accent with one', () => {
    const html = sparkline(
      <ThemeProvider theme="light" onThemeChange={() => {}} brand={brand}>
        {widget}
      </ThemeProvider>
    )
    expect(html).toContain('#07877a')
    expect(html).not.toContain(colors.primary[500])
  })
})
