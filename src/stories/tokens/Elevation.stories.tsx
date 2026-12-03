/**
 * Elevation and focus tokens — themed shadows, and the keyboard focus ring.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet, type ViewStyle } from 'react-native'
import { boxShadows, focusRing, themedBoxShadows } from '../../tokens/shadows'
import { colors } from '../../tokens/colors'
import { radiusScale } from '../../tokens/borders'
import { DocPage, DocSection, DocText, ThemePair, Token, contrast } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Elevation',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Warm-tinted shadows in light; a hairline plus a deeper shadow in dark, where a shadow alone is invisible. Focus is a teal ring that clears 3:1 on every ground.',
      },
    },
  },
}

export default meta
type Story = StoryObj

const LEVELS = [
  ['xs', 'Resting controls'],
  ['s', 'Cards that lift on hover'],
  ['m', 'Menus, popovers, dropdowns'],
  ['l', 'Drawers, side sheets'],
  ['xl', 'Modals'],
  ['xxl', 'Top-level overlays'],
] as const

export const Shadows: Story = {
  render: () => (
    <DocPage
      title="Elevation"
      lede="themedBoxShadows[theme][level] keeps one name across themes. The light column is boxShadows unchanged; the dark column adds a white-at-6–8% hairline so the edge reads, and a pure-black shadow deep enough to lift."
    >
      <DocSection title="Levels on the page and on a raised surface">
        <ThemePair minWidth={300}>
          {(theme) => (
            <View style={[styles.levels, { backgroundColor: colors.bg[theme].subtle }]}>
              {LEVELS.map(([level, use]) => (
                <View key={level} style={styles.levelCell}>
                  <View
                    style={
                      {
                        height: 64,
                        borderRadius: radiusScale.lg,
                        // In dark a surface gets lighter as it lifts: muted on a subtle ground.
                        backgroundColor: theme === 'light' ? colors.bg.light.default : colors.bg.dark.muted,
                        boxShadow: themedBoxShadows[theme][level],
                      } as ViewStyle
                    }
                  />
                  <Token>{level}</Token>
                  <DocText size="caption" tone="tertiary">
                    {use}
                  </DocText>
                </View>
              ))}
            </View>
          )}
        </ThemePair>
      </DocSection>
    </DocPage>
  ),
}

function FocusSample({ theme, kind }: { theme: 'light' | 'dark'; kind: 'ring' | 'base' | 'field' | 'error' }) {
  const shadow = {
    ring: focusRing[theme].boxShadow,
    base: boxShadows.focusBase,
    field: boxShadows.focusPrimary,
    error: boxShadows.focusError,
  }[kind]
  const border =
    kind === 'field'
      ? colors.border[theme].focus
      : kind === 'error'
        ? colors.border[theme].error
        : colors.border[theme].default
  const filled = kind === 'ring' || kind === 'base'
  return (
    <View
      style={
        {
          height: 36,
          paddingHorizontal: 14,
          justifyContent: 'center',
          borderRadius: radiusScale.md,
          borderWidth: filled ? 0 : 1,
          borderColor: border,
          backgroundColor: filled
            ? theme === 'light'
              ? colors.primary[600]
              : colors.primary[300]
            : colors.bg[theme].default,
          boxShadow: shadow,
        } as ViewStyle
      }
    >
      <DocText
        size="caption"
        weight="medium"
        style={{
          color: filled ? (theme === 'light' ? '#ffffff' : colors.gray[900]) : colors.text[theme].tertiary,
        }}
      >
        {kind === 'ring' || kind === 'base' ? 'Save changes' : kind === 'field' ? 'name@company.com' : 'Required'}
      </DocText>
    </View>
  )
}

export const FocusRing: Story = {
  name: 'Focus ring',
  render: () => (
    <DocPage
      title="Focus ring"
      lede="Keyboard focus is teal, the interactive accent. focusRing[theme] steps with the ground — primary[600] on light, primary[300] on dark — behind a 2px page-coloured gap, so it reads against a filled teal control too (#1004)."
    >
      <DocSection title="On a control, per theme">
        <ThemePair>
          {(theme) => (
            <View style={styles.focusGrid}>
              {(
                [
                  ['ring', 'focusRing[theme].boxShadow'],
                  ['base', 'boxShadows.focusBase (theme-neutral)'],
                  ['field', 'boxShadows.focusPrimary + border.focus'],
                  ['error', 'boxShadows.focusError + border.error'],
                ] as const
              ).map(([kind, label]) => (
                <View key={kind} style={styles.focusCell}>
                  <FocusSample theme={theme} kind={kind} />
                  <Token>{label}</Token>
                </View>
              ))}
              <DocText mono size="caption" tone="tertiary">
                ring {contrast(focusRing[theme].color, colors.bg[theme].default)?.toFixed(2)}:1 on bg.default ·{' '}
                {contrast(focusRing[theme].color, colors.bg[theme].muted)?.toFixed(2)}:1 on bg.muted
              </DocText>
            </View>
          )}
        </ThemePair>
      </DocSection>
      <DocSection
        title="Outside React"
        description="The root ThemeProvider publishes --scaffald-focus-ring and --scaffald-focus-ring-gap on <html>, so a global :focus-visible rule can follow the theme without a literal."
      >
        <Token>{':focus-visible { outline: 2px solid var(--scaffald-focus-ring); outline-offset: 2px }'}</Token>
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, padding: 20, borderRadius: radiusScale.lg },
  levelCell: { flexGrow: 1, flexBasis: 110, gap: 6 },
  focusGrid: { gap: 20, padding: 8 },
  focusCell: { gap: 8, alignItems: 'flex-start' },
})
