/**
 * BottomToolbar — the edge-pinned action strip on phone screens.
 * Stories render it at the bottom of a phone-sized frame.
 */

import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { View } from 'react-native'
import { Filter, Plus, Search, Share2, SlidersHorizontal } from 'lucide-react-native'
import { BottomToolbar } from '../../../components/BottomToolbar'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { StoryFrame, StorySection, StoryStack, StoryText } from '../Layout/storyKit'

const meta: Meta<typeof BottomToolbar> = {
  title: 'Components/BottomToolbar',
  component: BottomToolbar,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof BottomToolbar>

function Phone({ children }: { children: ReactNode }) {
  return (
    <StoryFrame padded={false} style={{ width: 358, height: 220 }}>
      <View style={{ padding: 16 }}>
        <StoryText>Page content scrolls above the strip.</StoryText>
      </View>
      {children}
    </StoryFrame>
  )
}

function useIcon() {
  const { theme } = useThemeContext()
  return (Icon: typeof Plus) => <Icon size={20} strokeWidth={2} color={colors.icon[theme].subtle} />
}

export const Buttons: Story = {
  render: () => {
    const icon = useIcon()
    return (
      <Phone>
        <BottomToolbar
          variant="buttons"
          buttons={[
            { key: 'filter', icon: icon(Filter), accessibilityLabel: 'Filter' },
            { key: 'sort', icon: icon(SlidersHorizontal), accessibilityLabel: 'Sort' },
            { key: 'share', icon: icon(Share2), accessibilityLabel: 'Share' },
            { key: 'add', icon: icon(Plus), accessibilityLabel: 'Add', disabled: true },
          ]}
        />
      </Phone>
    )
  },
}

export const SearchBar: Story = {
  render: () => {
    const [q, setQ] = useState('')
    return (
      <Phone>
        <BottomToolbar
          variant="search"
          searchBar={{ value: q, onChangeText: setQ, placeholder: 'Search crew' }}
        />
      </Phone>
    )
  },
}

export const PageControl: Story = {
  render: () => {
    const icon = useIcon()
    const [page, setPage] = useState(1)
    return (
      <StoryStack gap={24}>
        <StorySection title='variant="pageControl"'>
          <Phone>
            <BottomToolbar
              variant="pageControl"
              pageControl={{ count: 5, current: page, onChange: setPage }}
              leadingButtons={[{ key: 'search', icon: icon(Search), accessibilityLabel: 'Search' }]}
              trailingButtons={[{ key: 'add', icon: icon(Plus), accessibilityLabel: 'Add' }]}
            />
          </Phone>
        </StorySection>
      </StoryStack>
    )
  },
}
