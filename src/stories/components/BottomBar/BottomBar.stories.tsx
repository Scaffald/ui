/**
 * BottomBar — the app's bottom bar system (global and page levels) with its
 * presets. On web the bar is position: fixed to the viewport bottom, so these
 * stories are best read in the phone capture.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Filter, Plus, Search, SlidersHorizontal } from 'lucide-react-native'
import { BottomBar, BottomBarProvider } from '../../../components/BottomBar'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { StoryNote, StorySection } from '../Layout/storyKit'

const meta: Meta<typeof BottomBar> = {
  title: 'Components/BottomBar',
  component: BottomBar,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BottomBarProvider>
        <View style={{ minHeight: 320 }}>
          <Story />
        </View>
      </BottomBarProvider>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof BottomBar>

function useIcon() {
  const { theme } = useThemeContext()
  return (Icon: typeof Plus) => <Icon size={20} strokeWidth={2} color={colors.icon[theme].subtle} />
}

export const Actions: Story = {
  render: () => {
    const icon = useIcon()
    return (
      <StorySection title="BottomBar.Actions" description="Buttons share the strip evenly.">
        <StoryNote>The strip is pinned to the bottom of the viewport.</StoryNote>
        <BottomBar level="page" id="story-actions">
          <BottomBar.Actions
            buttons={[
              { key: 'filter', icon: icon(Filter), accessibilityLabel: 'Filter' },
              { key: 'sort', icon: icon(SlidersHorizontal), accessibilityLabel: 'Sort' },
              { key: 'search', icon: icon(Search), accessibilityLabel: 'Search' },
              { key: 'add', icon: icon(Plus), accessibilityLabel: 'Add' },
            ]}
          />
        </BottomBar>
      </StorySection>
    )
  },
}

export const SearchPreset: Story = {
  render: () => {
    const [q, setQ] = useState('')
    return (
      <StorySection title="BottomBar.Search">
        <BottomBar level="page" id="story-search">
          <BottomBar.Search value={q} onChangeText={setQ} placeholder="Search jobs" />
        </BottomBar>
      </StorySection>
    )
  },
}

export const PageControlPreset: Story = {
  render: () => {
    const icon = useIcon()
    const [page, setPage] = useState(0)
    return (
      <StorySection title="BottomBar.PageControl">
        <BottomBar level="page" id="story-pages">
          <BottomBar.PageControl
            pageControl={{ count: 4, current: page, onChange: setPage }}
            leadingButtons={[{ key: 'filter', icon: icon(Filter), accessibilityLabel: 'Filter' }]}
            trailingButtons={[{ key: 'add', icon: icon(Plus), accessibilityLabel: 'Add' }]}
          />
        </BottomBar>
      </StorySection>
    )
  },
}
