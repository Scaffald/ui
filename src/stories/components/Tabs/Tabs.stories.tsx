/**
 * Tabs component stories
 *
 * Every story reads the theme (see ../Layout/storyKit), so each renders
 * correctly from the toolbar's Light / Dark switch.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { BarChart3, Bell, Home, Settings, User, Users } from 'lucide-react-native'
import { Tabs } from '../../../components/Tabs'
import type { TabColor, TabSize, TabType } from '../../../components/Tabs'
import { spacing } from '../../../tokens/spacing'
import {
  StoryFrame,
  StoryNote,
  StorySection,
  StoryStack,
  StoryText,
} from '../Layout/storyKit'

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Tabs>

const TYPES: Array<{ type: TabType; note: string }> = [
  { type: 'default', note: 'Underline on a continuous hairline; hover tints the tab.' },
  { type: 'line', note: 'The same underline without the hover tint — for dense toolbars.' },
  { type: 'shadow', note: 'Segmented: a raised chip in a recessed track.' },
  { type: 'folder', note: 'The list screens’ folder tabs (#968): the selected tab joins the panel.' },
]
const SIZES: TabSize[] = ['sm', 'md', 'lg']

function Strip({
  type = 'default',
  size = 'md',
  color = 'gray',
  labels = ['Overview', 'Activity', 'Members', 'Settings'],
  defaultValue,
}: {
  type?: TabType
  size?: TabSize
  color?: TabColor
  labels?: string[]
  defaultValue?: string
}) {
  return (
    <Tabs type={type} size={size} color={color} defaultValue={defaultValue ?? labels[0]}>
      {labels.map((label) => (
        <Tabs.Item key={label} value={label}>
          <Tabs.Trigger>{label}</Tabs.Trigger>
        </Tabs.Item>
      ))}
    </Tabs>
  )
}

// Basic tabs (uncontrolled), with panels.
export const Default: Story = {
  render: () => (
    <View style={{ maxWidth: 640, gap: spacing[16] }}>
      <Tabs defaultValue="summary">
        <Tabs.Item value="summary">
          <Tabs.Trigger>Summary</Tabs.Trigger>
          <Tabs.Content>
            <StoryText>Summary of the job: crew, schedule and the next milestone.</StoryText>
          </Tabs.Content>
        </Tabs.Item>
        <Tabs.Item value="crew">
          <Tabs.Trigger>Crew</Tabs.Trigger>
          <Tabs.Content>
            <StoryText>Six people on site this week.</StoryText>
          </Tabs.Content>
        </Tabs.Item>
        <Tabs.Item value="documents">
          <Tabs.Trigger>Documents</Tabs.Trigger>
          <Tabs.Content>
            <StoryText>Permits, drawings and the safety plan.</StoryText>
          </Tabs.Content>
        </Tabs.Item>
      </Tabs>
    </View>
  ),
}

// Every type at every size — the whole matrix on one screen.
export const TypeVariants: Story = {
  render: () => (
    <StoryStack>
      {TYPES.map(({ type, note }) => (
        <StorySection key={type} title={type} description={note}>
          <View style={{ gap: spacing[20] }}>
            {SIZES.map((size) => (
              <View key={size} style={{ gap: spacing[6] }}>
                <StoryNote>size="{size}"</StoryNote>
                <Strip type={type} size={size} />
              </View>
            ))}
          </View>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// Sizes, with icons, so the label and glyph steps are both visible.
export const Sizes: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      {SIZES.map((size) => (
        <StorySection key={size} title={`size="${size}"`}>
          <Tabs size={size} defaultValue="home">
            <Tabs.Item value="home">
              <Tabs.Trigger iconStart={Home}>Home</Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="team">
              <Tabs.Trigger iconStart={Users}>Team</Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="reports">
              <Tabs.Trigger iconStart={BarChart3}>Reports</Tabs.Trigger>
            </Tabs.Item>
          </Tabs>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// gray (neutral) vs primary (teal, the interactive accent — #983).
export const ColorVariants: Story = {
  render: () => (
    <StoryStack>
      {(['gray', 'primary'] as const).map((color) => (
        <StorySection key={color} title={`color="${color}"`}>
          <View style={{ gap: spacing[20] }}>
            <Strip color={color} />
            <Strip color={color} type="shadow" />
          </View>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// Folder tabs with counts. The folder face is the serif; its counts must use
// lining figures so "0" and "1" do not read as "o" and "ı" (Scaffald/SaaS#1101).
export const FolderWithCounts: Story = {
  render: () => (
    <View style={{ maxWidth: 760 }}>
      <Tabs type="folder" defaultValue="all">
        {[
          ['all', 'All · 12'],
          ['draft', 'Draft · 0'],
          ['open', 'Open · 11'],
          ['closed', 'Closed · 1'],
          ['completed', 'Completed · 0'],
        ].map(([value, label]) => (
          <Tabs.Item key={value} value={value}>
            <Tabs.Trigger>{label}</Tabs.Trigger>
          </Tabs.Item>
        ))}
      </Tabs>
      <StoryFrame
        style={{ borderTopWidth: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
      >
        <StoryText>The panel the selected folder tab opens onto.</StoryText>
      </StoryFrame>
    </View>
  ),
}

const APPLICATION_TABS: Array<[string, string]> = [
  ['all', 'All · 12'],
  ['submitted', 'Submitted · 4'],
  ['review', 'In review · 3'],
  ['interview', 'Interview · 2'],
  ['completed', 'Completed · 3'],
]

function FolderOnPanel({ tabs, initial }: { tabs: Array<[string, string]>; initial: string }) {
  const [value, setValue] = useState(initial)
  return (
    <View>
      <Tabs type="folder" value={value} onValueChange={setValue}>
        {tabs.map(([key, label]) => (
          <Tabs.Item key={key} value={key}>
            <Tabs.Trigger>{label}</Tabs.Trigger>
          </Tabs.Item>
        ))}
      </Tabs>
      <StoryFrame style={{ borderTopWidth: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
        <StoryText>{tabs.find(([key]) => key === value)?.[1]}</StoryText>
      </StoryFrame>
    </View>
  )
}

/**
 * Folder tabs on a phone (Scaffald/SaaS#1534). Below 768px they are one line
 * that scrolls sideways: the selected tab is kept in view, an edge with more
 * tabs past it fades, and the hairline stays put so the folder still joins
 * its panel. They used to wrap 3 + 2, which cut the second row off from the
 * panel. Each tab is 44px tall here; a scroller clips touch slop.
 */
export const FolderOnPhone: Story = {
  parameters: { viewport: { defaultViewport: 'phone' } },
  render: () => (
    <StoryStack>
      <StorySection title="five tabs" description="The third is selected, so the strip opens scrolled to it.">
        <FolderOnPanel tabs={APPLICATION_TABS} initial="review" />
      </StorySection>
      <StorySection title="eight tabs" description="Selected at the far end.">
        <FolderOnPanel
          tabs={[...APPLICATION_TABS, ['offer', 'Offer · 1'], ['hired', 'Hired · 2'], ['withdrawn', 'Withdrawn · 0']]}
          initial="hired"
        />
      </StorySection>
      <StorySection title="two tabs" description="Nothing to scroll: no fade, and the line still spans the width.">
        <FolderOnPanel tabs={APPLICATION_TABS.slice(0, 2)} initial="all" />
      </StorySection>
    </StoryStack>
  ),
}

// Controlled mode
export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState<string>('Overview')
    return (
      <View style={{ maxWidth: 640, gap: spacing[12] }}>
        <Tabs value={value} onValueChange={setValue} color="primary">
          {['Overview', 'Activity', 'Members'].map((label) => (
            <Tabs.Item key={label} value={label}>
              <Tabs.Trigger>{label}</Tabs.Trigger>
            </Tabs.Item>
          ))}
        </Tabs>
        <StoryNote>Selected: {value}</StoryNote>
      </View>
    )
  },
}

// Horizontal and vertical.
export const Orientations: Story = {
  render: () => (
    <StoryStack>
      <StorySection title="horizontal">
        <Strip />
      </StorySection>
      <StorySection
        title="vertical"
        description="The tab column is the list, on a hairline rail the selected indicator covers; the panel opens beside it."
      >
        <Tabs orientation="vertical" defaultValue="profile">
          <Tabs.Item value="profile">
            <Tabs.Trigger iconStart={User}>Profile</Tabs.Trigger>
            <Tabs.Content>Name, trade and the photo employers see.</Tabs.Content>
          </Tabs.Item>
          <Tabs.Item value="alerts">
            <Tabs.Trigger iconStart={Bell}>Alerts</Tabs.Trigger>
            <Tabs.Content>Which changes to an application reach you, and how.</Tabs.Content>
          </Tabs.Item>
          <Tabs.Item value="settings">
            <Tabs.Trigger iconStart={Settings}>Settings</Tabs.Trigger>
            <Tabs.Content>Sign-in, appearance and your data.</Tabs.Content>
          </Tabs.Item>
        </Tabs>
      </StorySection>
      <StorySection title="vertical, triggers only" description="With no panels the column stands alone.">
        <Tabs orientation="vertical" color="primary" defaultValue="open">
          {['Open', 'Paused', 'Closed'].map((label) => (
            <Tabs.Item key={label} value={label.toLowerCase()}>
              <Tabs.Trigger>{label}</Tabs.Trigger>
            </Tabs.Item>
          ))}
        </Tabs>
      </StorySection>
    </StoryStack>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      <StorySection title="icon start">
        <Tabs defaultValue="home">
          <Tabs.Item value="home">
            <Tabs.Trigger iconStart={Home}>Home</Tabs.Trigger>
          </Tabs.Item>
          <Tabs.Item value="profile">
            <Tabs.Trigger iconStart={User}>Profile</Tabs.Trigger>
          </Tabs.Item>
          <Tabs.Item value="settings">
            <Tabs.Trigger iconStart={Settings}>Settings</Tabs.Trigger>
          </Tabs.Item>
        </Tabs>
      </StorySection>
      <StorySection title="segmented, with icons">
        <Tabs type="shadow" defaultValue="home">
          <Tabs.Item value="home">
            <Tabs.Trigger iconStart={Home}>Home</Tabs.Trigger>
          </Tabs.Item>
          <Tabs.Item value="profile">
            <Tabs.Trigger iconStart={User}>Profile</Tabs.Trigger>
          </Tabs.Item>
          <Tabs.Item value="settings">
            <Tabs.Trigger iconStart={Settings}>Settings</Tabs.Trigger>
          </Tabs.Item>
        </Tabs>
      </StorySection>
    </StoryStack>
  ),
}

// Icon-only tabs take their string child as the accessible name.
export const IconOnly: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      {(['default', 'shadow'] as const).map((type) => (
        <StorySection key={type} title={type}>
          <Tabs type={type} defaultValue="home">
            <Tabs.Item value="home">
              <Tabs.Trigger iconStart={Home} iconOnly>
                Home
              </Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="profile">
              <Tabs.Trigger iconStart={User} iconOnly>
                Profile
              </Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="settings">
              <Tabs.Trigger iconStart={Settings} iconOnly>
                Settings
              </Tabs.Trigger>
            </Tabs.Item>
          </Tabs>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// One disabled tab in each type.
export const Disabled: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      {TYPES.map(({ type }) => (
        <StorySection key={type} title={type}>
          <Tabs type={type} defaultValue="active">
            <Tabs.Item value="active">
              <Tabs.Trigger>Active</Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="available">
              <Tabs.Trigger>Available</Tabs.Trigger>
            </Tabs.Item>
            <Tabs.Item value="locked" disabled>
              <Tabs.Trigger>Locked</Tabs.Trigger>
            </Tabs.Item>
          </Tabs>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

export const AllDisabled: Story = {
  render: () => (
    <View style={{ maxWidth: 640 }}>
      <Tabs disabled defaultValue="Overview">
        {['Overview', 'Activity', 'Members'].map((label) => (
          <Tabs.Item key={label} value={label}>
            <Tabs.Trigger>{label}</Tabs.Trigger>
          </Tabs.Item>
        ))}
      </Tabs>
    </View>
  ),
}

// Equal-width triggers across the full width.
export const FullWidth: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      {(['default', 'shadow'] as const).map((type) => (
        <StorySection key={type} title={type}>
          <Tabs type={type} fullWidth triggerSizing="equal" defaultValue="Day">
            {['Day', 'Week', 'Month', 'Year'].map((label) => (
              <Tabs.Item key={label} value={label}>
                <Tabs.Trigger>{label}</Tabs.Trigger>
              </Tabs.Item>
            ))}
          </Tabs>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// Many tabs: below 768 the strip wraps rather than running off the edge;
// `scrollable` opts into a scroller instead.
export const MultipleTabs: Story = {
  render: () => {
    const labels = ['Dashboard', 'Projects', 'Crew', 'Schedule', 'Documents', 'Invoices', 'Audit log']
    return (
      <StoryStack gap={spacing[24]}>
        <StorySection title="wraps on a narrow screen">
          <Strip labels={labels} />
        </StorySection>
        <StorySection title="scrollable">
          <Tabs scrollable defaultValue="Dashboard">
            {labels.map((label) => (
              <Tabs.Item key={label} value={label}>
                <Tabs.Trigger>{label}</Tabs.Trigger>
              </Tabs.Item>
            ))}
          </Tabs>
        </StorySection>
      </StoryStack>
    )
  },
}

export const BorderedContent: Story = {
  render: () => (
    <View style={{ maxWidth: 640 }}>
      <Tabs contentVariant="bordered" defaultValue="account">
        <Tabs.Item value="account">
          <Tabs.Trigger>Account</Tabs.Trigger>
          <Tabs.Content>
            <StoryText>Name, email and the company you work for.</StoryText>
          </Tabs.Content>
        </Tabs.Item>
        <Tabs.Item value="security">
          <Tabs.Trigger>Security</Tabs.Trigger>
          <Tabs.Content>
            <StoryText>Password and two-factor authentication.</StoryText>
          </Tabs.Content>
        </Tabs.Item>
      </Tabs>
    </View>
  ),
}

export const TriggerSizing: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      {(['auto', 'equal', 'fixed'] as const).map((sizing) => (
        <StorySection key={sizing} title={`triggerSizing="${sizing}"`}>
          <View style={{ maxWidth: 640 }}>
            <Tabs triggerSizing={sizing} defaultValue="Tab">
              {['Tab', 'Longer tab', 'A much longer tab'].map((label) => (
                <Tabs.Item key={label} value={label}>
                  <Tabs.Trigger>{label}</Tabs.Trigger>
                </Tabs.Item>
              ))}
            </Tabs>
          </View>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

export const Playground: Story = {
  args: {
    type: 'default',
    color: 'gray',
    size: 'md',
    orientation: 'horizontal',
    disabled: false,
  },
  argTypes: {
    type: { control: 'select', options: ['default', 'line', 'shadow', 'folder'] },
    color: { control: 'select', options: ['gray', 'primary'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
  render: (args) => (
    <View style={{ maxWidth: 640 }}>
      <Tabs {...args} defaultValue="Overview">
        {['Overview', 'Activity', 'Members'].map((label) => (
          <Tabs.Item key={label} value={label}>
            <Tabs.Trigger iconStart={label === 'Overview' ? Home : undefined}>{label}</Tabs.Trigger>
            <Tabs.Content>
              <StoryText>{label} panel</StoryText>
            </Tabs.Content>
          </Tabs.Item>
        ))}
      </Tabs>
    </View>
  ),
}
