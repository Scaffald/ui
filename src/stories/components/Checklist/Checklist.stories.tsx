/**
 * Checklist — ruled rows with a check circle, a progress header and a
 * loading state.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Checklist } from '../../../components/Checklist'
import type { ChecklistItemData } from '../../../components/Checklist'

const ITEMS: ChecklistItemData[] = [
  { id: 'profile', title: 'Add a profile photo', description: 'Crews hire faces, not names.', complete: true },
  { id: 'skills', title: 'List your trade skills', description: 'At least three, with years.', complete: true },
  {
    id: 'certs',
    title: 'Upload certifications',
    description: 'OSHA 10/30, licences, tickets.',
    complete: false,
    actionLabel: 'Upload',
  },
  { id: 'avail', title: 'Set your availability', description: 'Days and travel radius.', complete: false },
]

const meta = {
  title: 'Components/Checklist',
  component: Checklist,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    title: 'Finish your profile',
    subtitle: 'Complete profiles get 3× more invites.',
    items: ITEMS,
    completionPercentage: 50,
  },
  decorators: [
    (Story) => (
      <View style={{ maxWidth: 480 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof Checklist>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Interactive: Story = {
  render: (args) => {
    const [items, setItems] = useState(ITEMS)
    const done = items.filter((i) => i.complete).length
    return (
      <Checklist
        {...args}
        items={items}
        completionPercentage={Math.round((done / items.length) * 100)}
        onItemPress={(item) =>
          setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, complete: !i.complete } : i)))
        }
      />
    )
  },
}

export const AllDone: Story = {
  args: { items: ITEMS.map((i) => ({ ...i, complete: true })), completionPercentage: 100 },
}

export const WithoutProgress: Story = {
  args: { showProgress: false },
}

export const Loading: Story = {
  args: { isLoading: true },
}
