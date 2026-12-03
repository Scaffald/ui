/**
 * SearchAccessory — toolbar search with optional scope segments.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { SearchAccessory } from '../../../components/SearchAccessory'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof SearchAccessory> = {
  title: 'Components/SearchAccessory',
  component: SearchAccessory,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof SearchAccessory>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState('')
    const [scope, setScope] = useState('all')
    return (
      <Showcase width={640}>
        <Section title="With scopes">
          <SearchAccessory
            value={value}
            onChangeText={setValue}
            placeholder="Search"
            scopes={[
              { label: 'All', value: 'all' },
              { label: 'Jobs', value: 'jobs' },
              { label: 'People', value: 'people' },
            ]}
            selectedScope={scope}
            onScopeChange={setScope}
          />
        </Section>
        <Section title="Search only">
          <SearchAccessory placeholder="Search messages" showMicrophone={false} />
        </Section>
      </Showcase>
    )
  },
}
