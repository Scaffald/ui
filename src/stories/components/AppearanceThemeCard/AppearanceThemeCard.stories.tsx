/**
 * AppearanceThemeCard Storybook stories
 */

import type { Meta, StoryObj } from '@storybook/react'
import { AppearanceThemeCard } from '../../../components/AppearanceThemeCard'
import { Stack } from '../../../components/Layout'
import { useState } from 'react'
import { View } from 'react-native'
import { Page, Section } from '../Card/SurfaceStoryKit'

const meta: Meta<typeof AppearanceThemeCard> = {
  title: 'Components/AppearanceThemeCard',
  component: AppearanceThemeCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof AppearanceThemeCard>

export const Default: Story = {
  render: () => {
    const [selected, setSelected] = useState<string>('light')
    return (
      <Stack style={{ gap: 16, flexDirection: 'row' }}>
        <AppearanceThemeCard
          variant="light"
          selected={selected === 'light'}
          onPress={() => setSelected('light')}
        />
        <AppearanceThemeCard
          variant="dark"
          selected={selected === 'dark'}
          onPress={() => setSelected('dark')}
        />
        <AppearanceThemeCard
          variant="system"
          selected={selected === 'system'}
          onPress={() => setSelected('system')}
        />
      </Stack>
    )
  },
}

export const Light: Story = {
  render: () => <AppearanceThemeCard variant="light" selected />,
}

export const Dark: Story = {
  render: () => <AppearanceThemeCard variant="dark" selected />,
}

export const System: Story = {
  render: () => <AppearanceThemeCard variant="system" selected />,
}

export const Unselected: Story = {
  render: () => (
    <Stack style={{ gap: 16, flexDirection: 'row' }}>
      <AppearanceThemeCard variant="light" selected={false} />
      <AppearanceThemeCard variant="dark" selected={false} />
      <AppearanceThemeCard variant="system" selected={false} />
    </Stack>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Stack style={{ gap: 16, flexDirection: 'row' }}>
      <AppearanceThemeCard variant="light" selected disabled />
      <AppearanceThemeCard variant="dark" selected={false} disabled />
      <AppearanceThemeCard variant="system" selected={false} disabled />
    </Stack>
  ),
}

// ============================================================================
// Showcase (Scaffald/SaaS#1483)
// ============================================================================

/**
 * The three choices as a radio group: the selected card takes the interactive
 * teal (edge, ring and label), the others firm their edge on hover. Disabled
 * at half opacity. The previews are deliberately fixed light / dark.
 */
export const Showcase: Story = {
  name: 'Showcase - selection',
  render: function Render() {
    const [value, setValue] = useState<'light' | 'dark' | 'system'>('dark')
    return (
      <Page>
        <Section title="Pick one (live)">
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }} accessibilityRole="radiogroup">
            {(['light', 'dark', 'system'] as const).map((v) => (
              <AppearanceThemeCard key={v} variant={v} selected={value === v} onPress={() => setValue(v)} />
            ))}
          </View>
        </Section>
        <Section title="Disabled">
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <AppearanceThemeCard variant="light" disabled />
            <AppearanceThemeCard variant="dark" selected disabled />
          </View>
        </Section>
      </Page>
    )
  },
}
