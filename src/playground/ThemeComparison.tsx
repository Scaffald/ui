/**
 * Theme Comparison Component
 * Side-by-side light and dark mode preview
 */

import type React from 'react'
import { View, StyleSheet } from 'react-native'
import { spacing } from '../tokens/spacing'
import { colors } from '../tokens/colors'
import { ThemeProvider } from '../theme/ThemeProvider'

interface ThemeComparisonProps {
  /** A render function receives the column's theme; plain children render in both columns. */
  children: React.ReactNode | ((theme: 'light' | 'dark') => React.ReactNode)
}

export function ThemeComparison({ children }: ThemeComparisonProps) {
  // The kit's provider, controlled: each column is pinned to its theme. The
  // playground's own provider restored a stored preference over
  // `initialTheme`, so both columns could come out the same colour, and the
  // kit components inside never read it anyway.
  return (
    <View style={styles.container}>
      {(['light', 'dark'] as const).map((mode) => (
        <ThemeProvider key={mode} theme={mode} onThemeChange={() => {}}>
          <View style={[styles.themeColumn, { backgroundColor: colors.bg[mode].default }]}>
            {typeof children === 'function' ? children(mode) : children}
          </View>
        </ThemeProvider>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing[0],
  },
  themeColumn: {
    flex: 1,
    padding: spacing[40],
    minHeight: '100%',
  },
})
