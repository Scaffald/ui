/**
 * ActionSheet stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { ActionSheet } from '../../../components/ActionSheet'
import { Button } from '../../../components/Button'

const meta: Meta = {
  title: 'Components/ActionSheet',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'An iOS 26 action sheet: a short list of choices over the shared scrim, with an optional title, description and a Cancel row.',
      },
    },
  },
}

export default meta

const ACTIONS = [
  { label: 'Message foreman', onPress: () => {} },
  { label: 'Copy job link', onPress: () => {} },
  { label: 'Unavailable action', onPress: () => {}, disabled: true },
  { label: 'Remove from crew', onPress: () => {}, destructive: true },
]

/** Open on load: title, description, a disabled row and a destructive one. */
export const Showcase: StoryObj = {
  name: 'Showcase - open sheet',
  render: () => (
    <ActionSheet
      visible
      onClose={() => {}}
      title="Dana Ortiz"
      description="Electrician, on site since March"
      actions={ACTIONS}
    />
  ),
}

/** No title, no Cancel row. */
export const ActionsOnly: StoryObj = {
  render: () => <ActionSheet visible onClose={() => {}} actions={ACTIONS.slice(0, 2)} cancelLabel={null} />,
}

/** Opens from a button. */
export const Interactive: StoryObj = {
  render: function Render() {
    const [visible, setVisible] = useState(false)
    return (
      <View style={{ alignItems: 'flex-start' }}>
        <Button onPress={() => setVisible(true)}>Open action sheet</Button>
        <ActionSheet
          visible={visible}
          onClose={() => setVisible(false)}
          title="Dana Ortiz"
          actions={ACTIONS.map((a) => ({ ...a, onPress: () => setVisible(false) }))}
        />
      </View>
    )
  },
}
