/**
 * ActivityView — the share sheet: contacts, apps, quick actions and grouped
 * list actions.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Copy, Link, Mail, MessageSquare, Printer, Trash2 } from 'lucide-react-native'
import { View } from 'react-native'
import { ActivityView } from '../../../components/ActivityView'

const noop = () => {}

const meta = {
  title: 'Components/ActivityView',
  component: ActivityView,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: {
    visible: true,
    onClose: noop,
    title: 'Journeyman electrician',
    subtitle: 'scaffald.com/jobs/1842',
    contacts: [
      { name: 'Marisol Vega' },
      { name: 'Dev Patel' },
      { name: 'Hana Kim' },
    ],
    apps: [
      { name: 'Mail', icon: <Mail size={24} color="#ffffff" />, onPress: noop },
      { name: 'Messages', icon: <MessageSquare size={24} color="#ffffff" />, onPress: noop },
    ],
    actions: [
      { label: 'Copy', icon: <Copy size={20} />, onPress: noop },
      { label: 'Print', icon: <Printer size={20} />, onPress: noop },
    ],
    sections: [
      {
        title: 'Job',
        items: [
          { label: 'Copy link', icon: <Link size={18} />, onPress: noop },
          { label: 'Remove listing', icon: <Trash2 size={18} />, onPress: noop },
        ],
      },
    ],
  },
  decorators: [
    (Story) => (
      <View style={{ minHeight: 720 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof ActivityView>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {}
