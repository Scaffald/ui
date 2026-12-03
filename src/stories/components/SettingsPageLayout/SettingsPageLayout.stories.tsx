/**
 * SettingsPageLayout Storybook stories
 */

import type { Meta, StoryObj } from '@storybook/react'
import { SettingsPageLayout } from '../../../components/SettingsPageLayout'
import { Stack } from '../../../components/Layout'
import { User, Palette, Bell, Users, Plug } from 'lucide-react-native'
import { useState, type ReactNode } from 'react'
import { Text } from 'react-native'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight, lineHeight } from '../../../tokens/typography'
import { StoryText } from '../Layout/storyKit'

/** Themed placeholder heading, so the panel reads in light and dark. */
function PanelTitle({ children }: { children: ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <Text
      style={{
        fontSize: fontSize.xl,
        lineHeight: lineHeight.xl,
        fontWeight: fontWeight.semibold,
        color: colors.text[theme].primary,
      }}
    >
      {children}
    </Text>
  )
}

const meta: Meta<typeof SettingsPageLayout> = {
  title: 'Components/SettingsPageLayout',
  component: SettingsPageLayout,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof SettingsPageLayout>

const tabs = [
  { id: 'basic', label: 'Basic Info', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'integrations', label: 'Integrations', icon: Plug },
]

export const Default: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('basic')

    return (
      <div style={{ height: '600px', width: '100%' }}>
        <SettingsPageLayout
          tabs={tabs}
          activeTabId={activeTab}
          onTabChange={setActiveTab}
        >
          <Stack style={{ gap: 12 }}>
            <PanelTitle>{tabs.find((t) => t.id === activeTab)?.label} settings</PanelTitle>
            <StoryText>Content for the {tabs.find((t) => t.id === activeTab)?.label} tab.</StoryText>
          </Stack>
        </SettingsPageLayout>
      </div>
    )
  },
}

export const WithoutIcons: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('basic')

    return (
      <div style={{ height: '600px', width: '100%' }}>
        <SettingsPageLayout
          tabs={tabs.map(({ icon, ...tab }) => tab)}
          activeTabId={activeTab}
          onTabChange={setActiveTab}
        >
          <Stack style={{ gap: 12 }}>
            <PanelTitle>{tabs.find((t) => t.id === activeTab)?.label} settings</PanelTitle>
            <StoryText>Content for the {tabs.find((t) => t.id === activeTab)?.label} tab.</StoryText>
          </Stack>
        </SettingsPageLayout>
      </div>
    )
  },
}
