/**
 * Breadcrumb component stories
 *
 * Every story reads the theme from the toolbar (no nested ThemeProvider, no
 * white cards), so each renders correctly in light and dark.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { Folder } from 'lucide-react-native'
import { Breadcrumb } from '../../../components/Breadcrumb'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { fontSize } from '../../../tokens/typography'
import { StoryNote, StorySection, StoryStack } from '../Layout/storyKit'

const meta: Meta<typeof Breadcrumb> = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Breadcrumb>

const TRAIL = [
  { id: 'home', label: 'Home' },
  { id: 'office', label: 'Office' },
  { id: 'ats', label: 'ATS' },
  { id: 'checks', label: 'Background checks' },
]

const LONG_TRAIL = [
  { id: 'home', label: 'Home' },
  { id: 'office', label: 'Office' },
  { id: 'projects', label: 'Projects' },
  { id: 'harbor', label: 'Harbor Point Tower' },
  { id: 'phase', label: 'Phase 2 — Structure' },
  { id: 'rfi', label: 'RFI 118: Embed plate spacing at level 14' },
]

/** A themed, quiet glyph for custom-separator examples. */
function Glyph({ children }: { children: string }) {
  const { theme } = useThemeContext()
  return (
    <Text style={{ fontSize: fontSize.sm, color: colors.icon[theme].emphasis }}>{children}</Text>
  )
}

function FolderGlyph() {
  const { theme } = useThemeContext()
  return <Folder size={16} strokeWidth={2} color={colors.text[theme].secondary} />
}

export const Default: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
  },
}

export const WithHomeIcon: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    showHomeIcon: true,
  },
}

export const WithoutHomeIcon: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    showHomeIcon: false,
  },
}

// Click a crumb to move there; hover and keyboard focus are live on web.
export const Interactive: Story = {
  render: () => {
    const [current, setCurrent] = useState(3)
    return (
      <View style={{ gap: spacing[12] }}>
        <Breadcrumb
          items={TRAIL}
          currentIndex={current}
          onItemPress={(index) => setCurrent(index)}
        />
        <StoryNote>Current: {TRAIL[current].label}</StoryNote>
      </View>
    )
  },
}

export const NonInteractive: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    interactive: false,
  },
}

// maxItems collapses the middle to "…" and keeps the crumb that names the page.
export const LongPath: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      <StorySection title="full">
        <Breadcrumb items={LONG_TRAIL} currentIndex={5} collapseBelow={0} />
      </StorySection>
      <StorySection title="maxItems={4}">
        <Breadcrumb items={LONG_TRAIL} currentIndex={5} maxItems={4} />
      </StorySection>
    </StoryStack>
  ),
}

export const CustomSeparator: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    separator: <Glyph>/</Glyph>,
  },
}

export const DotSeparator: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    separator: <Glyph>·</Glyph>,
  },
}

export const WithDisabledItems: Story = {
  args: {
    items: [
      { id: 'home', label: 'Home' },
      { id: 'office', label: 'Office', disabled: true },
      { id: 'ats', label: 'ATS' },
      { id: 'checks', label: 'Background checks' },
    ],
    currentIndex: 3,
  },
}

export const DifferentActivePositions: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      {[0, 1, 2, 3].map((index) => (
        <StorySection key={index} title={`currentIndex={${index}}`}>
          <Breadcrumb items={TRAIL} currentIndex={index} />
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// Below 768 the trail collapses to Home > … > Current; the last crumb truncates.
export const ResponsiveWrapping: Story = {
  render: () => (
    <View style={{ maxWidth: 360 }}>
      <Breadcrumb items={LONG_TRAIL} currentIndex={5} />
    </View>
  ),
}

export const WithoutSeparators: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    showSeparator: false,
  },
}

// Kept for its story id: the toolbar's Dark switch now renders every story dark.
export const DarkTheme: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      <StorySection
        title="icons on crumbs"
        description="A crumb's own icon sits at the label's cap height."
      >
        <Breadcrumb
          items={[
            { id: 'home', label: 'Home' },
            { id: 'docs', label: 'Documents', icon: <FolderGlyph /> },
            { id: 'plans', label: 'Plans' },
          ]}
          currentIndex={2}
        />
      </StorySection>
    </StoryStack>
  ),
}

export const AllStates: Story = {
  render: () => (
    <StoryStack gap={spacing[24]}>
      <StorySection title="default" description="Ancestors in the secondary colour, regular weight.">
        <Breadcrumb items={TRAIL.slice(0, 3)} currentIndex={2} />
      </StorySection>
      <StorySection title="current page" description="Primary colour at semibold; not a link.">
        <Breadcrumb items={TRAIL.slice(0, 2)} currentIndex={1} />
      </StorySection>
      <StorySection title="disabled crumb" description="Tertiary colour, not focusable.">
        <Breadcrumb
          items={[TRAIL[0], { ...TRAIL[1], disabled: true }, TRAIL[2]]}
          currentIndex={2}
        />
      </StorySection>
      <StorySection title="collapsed" description="The middle folds into an ellipsis.">
        <Breadcrumb items={LONG_TRAIL} currentIndex={5} maxItems={3} />
      </StorySection>
    </StoryStack>
  ),
}

export const Playground: Story = {
  args: {
    items: TRAIL,
    currentIndex: 3,
    showHomeIcon: true,
    showSeparator: true,
    interactive: true,
  },
}
