/**
 * Background pattern tokens — blocks, net and the opacity scale.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet, type ViewStyle } from 'react-native'
import { blocksPattern, netPattern, patternOpacity } from '../../tokens/patterns'
import { colors } from '../../tokens/colors'
import { radiusScale } from '../../tokens/borders'
import { useThemeContext } from '../../theme'
import { DocPage, DocSection, DocText, Token } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Patterns',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Decorative grounds for empty states and marketing panels. The pattern tokens carry light-theme colours; in dark, draw them with the dark border step instead (shown below).',
      },
    },
  },
}

export default meta
type Story = StoryObj

const BLOCKS = Array.from({ length: 24 }, (_, n) => ({ id: `block-${n}`, alt: (n + Math.floor(n / 8)) % 2 === 1 }))

function Blocks() {
  const { theme } = useThemeContext()
  const [a, b] =
    theme === 'light'
      ? [blocksPattern.colors.primary, blocksPattern.colors.secondary]
      : [colors.bg.dark.emphasis, colors.bg.dark.muted]
  return (
    <View style={styles.blocks}>
      {BLOCKS.map((block) => (
        <View
          key={block.id}
          style={{
            width: blocksPattern.blockSize,
            height: blocksPattern.blockSize,
            borderRadius: blocksPattern.borderRadius,
            backgroundColor: block.alt ? a : b,
            opacity: blocksPattern.opacity,
          }}
        />
      ))}
    </View>
  )
}

export const BlocksPattern: Story = {
  name: 'Blocks',
  render: () => (
    <DocPage title="Blocks pattern" lede={`${blocksPattern.blockSize}px blocks on a ${blocksPattern.gap}px gap, radius ${blocksPattern.borderRadius}, at ${blocksPattern.opacity * 100}% opacity.`}>
      <DocSection title="Preview">
        <Blocks />
        <Token>blocksPattern.colors.primary / .secondary — bg.light.emphasis / bg.light.muted</Token>
      </DocSection>
    </DocPage>
  ),
}

function Net() {
  const { theme } = useThemeContext()
  const stroke = theme === 'light' ? netPattern.strokeColor : colors.border.dark.subtle
  return (
    <View
      style={
        {
          height: 200,
          borderRadius: radiusScale.lg,
          borderWidth: 1,
          borderColor: colors.border[theme].default,
          backgroundImage: `linear-gradient(${stroke} ${netPattern.strokeWidth}px, transparent ${netPattern.strokeWidth}px), linear-gradient(90deg, ${stroke} ${netPattern.strokeWidth}px, transparent ${netPattern.strokeWidth}px)`,
          backgroundSize: '32px 32px',
          opacity: netPattern.opacity,
        } as ViewStyle
      }
    />
  )
}

export const NetPattern: Story = {
  name: 'Net',
  render: () => (
    <DocPage title="Net pattern" lede={`${netPattern.strokeWidth}px lines on a 32px grid at ${netPattern.opacity * 100}% opacity.`}>
      <DocSection title="Preview">
        <Net />
        <Token>netPattern.strokeColor — gray[300]</Token>
      </DocSection>
    </DocPage>
  ),
}

function Opacity() {
  const { theme } = useThemeContext()
  return (
    <View style={styles.opacityRow}>
      {Object.entries(patternOpacity).map(([name, opacity]) => (
        <View key={name} style={styles.opacityCell}>
          <View
            style={{
              height: 56,
              borderRadius: radiusScale.md,
              backgroundColor: theme === 'light' ? colors.primary[500] : colors.primary[300],
              opacity,
            }}
          />
          <Token>patternOpacity.{name}</Token>
          <DocText mono size="caption" tone="tertiary">
            {Math.round(opacity * 100)}%
          </DocText>
        </View>
      ))}
    </View>
  )
}

export const PatternOpacity: Story = {
  name: 'Opacity',
  render: () => (
    <DocPage title="Pattern opacity">
      <DocSection title="Scale">
        <Opacity />
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  blocks: { flexDirection: 'row', flexWrap: 'wrap', gap: blocksPattern.gap, maxWidth: 8 * 44, marginBottom: 12 },
  opacityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  opacityCell: { flexBasis: 140, flexGrow: 1, gap: 6 },
})
