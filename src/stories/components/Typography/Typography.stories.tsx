/**
 * Typography component stories — Heading, Paragraph, Text, Label, Caption.
 *
 * Every story follows the toolbar theme; none pins a colour.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import {
  Caption,
  H1,
  H2,
  H3,
  H4,
  H5,
  H6,
  Heading,
  Label,
  Paragraph,
  Text,
  type TextColor,
  type TextSize,
  type TextWeight,
} from '../../../components/Typography'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, lineHeight } from '../../../tokens/typography'
import { radiusScale } from '../../../tokens/borders'

const meta: Meta = {
  title: 'Components/Typography',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Heading (h1–h6, role="heading" with aria-level on web), Paragraph (selectable body), Text (inline, sized), Label (form labels) and Caption (muted metadata, or an uppercase kicker). Colours resolve against the active theme.',
      },
    },
  },
}

export default meta
type Story = StoryObj

function Spec({ children }: { children: string }) {
  return (
    <Text size="xs" color="tertiary" mono style={styles.spec}>
      {children}
    </Text>
  )
}

function Rule() {
  const { theme } = useThemeContext()
  return <View style={{ height: 1, backgroundColor: colors.border[theme].subtle, marginVertical: 4 }} />
}

// ---------------------------------------------------------------------------
// Headings
// ---------------------------------------------------------------------------

export const HeadingLevels: Story = {
  name: 'Heading - Levels',
  render: () => (
    <View style={styles.stack}>
      {(
        [
          [H1, 'h1', `${fontSize.h1} / ${lineHeight.h1} · bold`, 'Site logistics'],
          [H2, 'h2', `${fontSize.h2} / ${lineHeight.h2} · bold`, 'Lift plan review'],
          [H3, 'h3', `${fontSize.h3} / ${lineHeight.h3} · semibold`, 'Crew assignments'],
          [H4, 'h4', `${fontSize.h4} / ${lineHeight.h4} · semibold`, 'Before the lift'],
          [H5, 'h5', `${fontSize.h5} / ${lineHeight.h5} · semibold`, 'Rigging checklist'],
          [H6, 'h6', `${fontSize.h6} / ${lineHeight.h6} · medium`, 'Notes'],
        ] as const
      ).map(([Component, name, spec, copy]) => (
        <View key={name} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{name}</Spec>
            <Spec>{spec}</Spec>
          </View>
          <View style={styles.specSample}>
            <Component>{copy}</Component>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const HeadingWeights: Story = {
  name: 'Heading - Weights',
  render: () => (
    <View style={styles.stack}>
      {(['regular', 'medium', 'semibold', 'bold'] as TextWeight[]).map((w) => (
        <View key={w} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`weight="${w}"`}</Spec>
          </View>
          <View style={styles.specSample}>
            <H3 weight={w}>Crew assignments</H3>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const HeadingColors: Story = {
  name: 'Heading - Colors',
  render: () => (
    <View style={styles.stack}>
      {(['primary', 'secondary', 'tertiary', 'emphasis', 'attention', 'error', 'disabled'] as TextColor[]).map((c) => (
        <View key={c} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`color="${c}"`}</Spec>
          </View>
          <View style={styles.specSample}>
            <H4 color={c}>Foundation inspection</H4>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const HeadingSerif: Story = {
  name: 'Heading - Serif',
  render: () => (
    <View style={styles.stack}>
      <Heading level={2} serif>
        A note on the foundation inspection
      </Heading>
      <Paragraph color="secondary">
        On web, headings set in the display serif already; `serif` is for the body serif, Roboto Serif.
      </Paragraph>
    </View>
  ),
}

// ---------------------------------------------------------------------------
// Paragraph and Text
// ---------------------------------------------------------------------------

const SIZES: TextSize[] = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']

export const ParagraphSizes: Story = {
  name: 'Paragraph - Sizes',
  render: () => (
    <View style={styles.stack}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as TextSize[]).map((s) => (
        <View key={s} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`size="${s}" · ${fontSize[s]}`}</Spec>
          </View>
          <View style={styles.specSample}>
            <Paragraph size={s} color="secondary" style={styles.measure}>
              Confirm the exclusion zone with the site lead and log the rigging inspection before the first pick.
            </Paragraph>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const ParagraphWeights: Story = {
  name: 'Paragraph - Weights',
  render: () => (
    <View style={styles.stack}>
      {(['regular', 'medium', 'semibold', 'bold'] as TextWeight[]).map((w) => (
        <View key={w} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`weight="${w}"`}</Spec>
          </View>
          <View style={styles.specSample}>
            <Paragraph weight={w}>Crew of six, starting 7:00 on Monday.</Paragraph>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const ParagraphColors: Story = {
  name: 'Paragraph - Colors',
  render: () => (
    <View style={styles.stack}>
      {(
        [
          ['primary', 'Titles and the text that matters most.'],
          ['secondary', 'Body paragraphs. The default reading colour.'],
          ['tertiary', 'Metadata: timestamps, counts, helper text.'],
          ['disabled', 'Unavailable — still legible, clearly inert.'],
          ['emphasis', 'Teal emphasis: a link, the figure in a metric.'],
          ['attention', 'Amber attention: overdue by 3 days.'],
          ['error', 'Error: the permit number is required.'],
          ['success', 'Success: inspection passed.'],
          ['warning', 'Warning: wind is near the crane limit.'],
          ['info', 'Info: a new revision of the drawings is available.'],
        ] as Array<[TextColor, string]>
      ).map(([c, copy]) => (
        <View key={c} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`color="${c}"`}</Spec>
          </View>
          <View style={styles.specSample}>
            <Paragraph color={c}>{copy}</Paragraph>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const TextSizes: Story = {
  name: 'Text - Sizes',
  render: () => (
    <View style={styles.stack}>
      {SIZES.map((s) => (
        <View key={s} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`size="${s}" · ${fontSize[s]}`}</Spec>
          </View>
          <View style={styles.specSample}>
            <Text size={s}>Pour schedule for Level 3</Text>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const TextWeights: Story = {
  name: 'Text - Weights',
  render: () => (
    <View style={styles.row}>
      {(['regular', 'medium', 'semibold', 'bold'] as TextWeight[]).map((w) => (
        <View key={w} style={styles.cell}>
          <Text size="xl" weight={w}>
            Ag 42 m³
          </Text>
          <Spec>{w}</Spec>
        </View>
      ))}
    </View>
  ),
}

export const TextFontFamilies: Story = {
  name: 'Text - Families',
  render: () => (
    <View style={styles.stack}>
      <Text size="lg">Roboto — the interface face</Text>
      <Text size="lg" serif>
        Roboto Serif — long-form reading
      </Text>
      <Text size="lg" mono>
        PO-2026-0418 · $14,250.00
      </Text>
    </View>
  ),
}

// ---------------------------------------------------------------------------
// Label and Caption
// ---------------------------------------------------------------------------

export const LabelBasic: Story = {
  name: 'Label - States',
  render: () => (
    <View style={styles.stack}>
      <Label htmlFor="permit">Permit number</Label>
      <Label htmlFor="permit-req" required>
        Permit number
      </Label>
      <Label htmlFor="permit-dis" disabled>
        Permit number (locked)
      </Label>
      <Label htmlFor="permit-dis-req" disabled required>
        Permit number (locked, required)
      </Label>
    </View>
  ),
}

export const LabelSizes: Story = {
  name: 'Label - Sizes',
  render: () => (
    <View style={styles.stack}>
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <View key={s} style={styles.specRow}>
          <View style={styles.specLabel}>
            <Spec>{`size="${s}"`}</Spec>
          </View>
          <View style={styles.specSample}>
            <Label size={s} required>
              Site address
            </Label>
          </View>
        </View>
      ))}
    </View>
  ),
}

export const CaptionBasic: Story = {
  name: 'Caption - Variants',
  render: () => (
    <View style={styles.stack}>
      <View style={styles.specRow}>
        <View style={styles.specLabel}>
          <Spec>default</Spec>
        </View>
        <View style={styles.specSample}>
          <Caption>Updated 2 hours ago by J. Alvarez</Caption>
        </View>
      </View>
      <View style={styles.specRow}>
        <View style={styles.specLabel}>
          <Spec>weight="medium"</Spec>
        </View>
        <View style={styles.specSample}>
          <Caption weight="medium">3 of 8 inspections complete</Caption>
        </View>
      </View>
      <View style={styles.specRow}>
        <View style={styles.specLabel}>
          <Spec>kicker</Spec>
        </View>
        <View style={styles.specSample}>
          <Caption kicker>Open roles</Caption>
        </View>
      </View>
      <View style={styles.specRow}>
        <View style={styles.specLabel}>
          <Spec>kicker color="attention"</Spec>
        </View>
        <View style={styles.specSample}>
          <Caption kicker color="attention">
            Needs review
          </Caption>
        </View>
      </View>
    </View>
  ),
}

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------

function Composed() {
  const { theme } = useThemeContext()
  return (
    <View
      style={[
        styles.card,
        { borderColor: colors.border[theme].default, backgroundColor: colors.bg[theme].subtle },
      ]}
    >
      <Caption kicker color="attention">
        Tower crane · Phase 2
      </Caption>
      <H2 style={{ marginTop: 4 }}>Lift plan review</H2>
      <Paragraph size="lg" color="secondary" style={{ marginTop: 8 }}>
        Three picks need a second signature before Thursday's pour.
      </Paragraph>
      <Rule />
      <H5 style={{ marginTop: 12 }}>Before the lift</H5>
      <Paragraph color="secondary" style={[styles.measure, { marginTop: 4 }]}>
        Confirm the exclusion zone, check the anemometer against the crane's wind limit, and log the rigging
        inspection. <Text color="emphasis" weight="medium">View the checklist</Text>.
      </Paragraph>
      <Caption style={{ marginTop: 12 }}>Updated 2 hours ago</Caption>
    </View>
  )
}

export const TypographyApiExample: Story = {
  name: 'Inherit inside a coloured parent',
  render: () => {
    function Demo() {
      const { theme } = useThemeContext()
      const fill = theme === 'light' ? colors.primary[600] : colors.primary[300]
      const ink = theme === 'light' ? colors.white : colors.gray[900]
      return (
        <View style={styles.row}>
          <View style={[styles.pill, { backgroundColor: fill }]}>
            <Text color={ink} weight="semibold">
              Parent sets the colour, <Text color="inherit" weight="bold">child inherits</Text>
            </Text>
          </View>
        </View>
      )
    }
    return <Demo />
  },
}

export const CompleteExample: Story = {
  name: 'Composed',
  render: () => <Composed />,
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  cell: { gap: 4 },
  spec: { fontSize: 11, lineHeight: 16 },
  specRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 16 },
  specLabel: { width: 200, gap: 2 },
  specSample: { flex: 1, minWidth: 240 },
  measure: { maxWidth: 640 },
  card: { borderWidth: 1, borderRadius: radiusScale.lg, padding: 24, maxWidth: 680, gap: 4 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radiusScale.md },
})
