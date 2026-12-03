/**
 * Chip stories — tones, selection, sizes, leading icons and dismissal, in
 * either theme. Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { MapPin, Clock, Hammer } from 'lucide-react-native'
import { Chip } from '../../../components/Chip'
import type { ChipTone } from '../../../components/Chip'
import { SpecimenRow, Stack, Panel } from '../Button/ControlsStoryKit'

const meta: Meta<typeof Chip> = {
  title: 'Components/Chip',
  component: Chip,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A near-square tag. With `onPress` it is a toggle button (aria-pressed carries `selected`); without one it is a static label and takes no focus. Selection is always the teal accent tag; amber is reserved for `tone="attention"`.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    tone: { control: 'select', options: ['neutral', 'accent', 'attention', 'outline'] },
  },
}

export default meta
type Story = StoryObj<typeof Chip>

export const Default: Story = {
  args: { children: 'Electrician', size: 'md' },
}

const TONES: ChipTone[] = ['neutral', 'accent', 'attention', 'outline']

export const Tones: Story = {
  render: () => (
    <Stack>
      {TONES.map((tone) => (
        <SpecimenRow key={tone} label={tone}>
          <Chip tone={tone}>Static tag</Chip>
          <Chip tone={tone} onPress={() => {}}>
            Pressable
          </Chip>
          <Chip tone={tone} type="icon" icon={Clock}>
            Over SLA
          </Chip>
          <Chip tone={tone} disabled onPress={() => {}}>
            Disabled
          </Chip>
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <SpecimenRow key={size} label={size}>
          <Chip size={size}>Carpentry</Chip>
          <Chip size={size} selected onPress={() => {}}>
            Selected
          </Chip>
          <Chip size={size} type="icon" icon={MapPin}>
            Denver, CO
          </Chip>
          <Chip size={size} closeIcon onClose={() => {}}>
            Removable
          </Chip>
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

/** Filter chips: toggle buttons whose state reaches the DOM as aria-pressed. */
export const FilterChips: Story = {
  render: () => {
    const trades = ['Electrical', 'Plumbing', 'HVAC', 'Carpentry', 'Masonry', 'Welding']
    const [on, setOn] = useState<string[]>(['Electrical', 'HVAC'])
    return (
      <SpecimenRow>
        {trades.map((t) => (
          <Chip
            key={t}
            type="icon"
            icon={Hammer}
            selected={on.includes(t)}
            onPress={() => setOn(on.includes(t) ? on.filter((x) => x !== t) : [...on, t])}
          >
            {t}
          </Chip>
        ))}
      </SpecimenRow>
    )
  },
}

export const DismissibleTags: Story = {
  render: () => {
    const [tags, setTags] = useState(['OSHA 30', 'Forklift', 'First aid', 'CDL Class A'])
    return (
      <Panel width={460}>
        <SpecimenRow>
          {tags.map((t) => (
            <Chip key={t} closeIcon onClose={() => setTags(tags.filter((x) => x !== t))}>
              {t}
            </Chip>
          ))}
          <Chip selected closeIcon onClose={() => {}}>
            Selected
          </Chip>
        </SpecimenRow>
      </Panel>
    )
  },
}

export const KeyboardFocus: Story = {
  render: () => (
    <SpecimenRow>
      <Chip onPress={() => {}}>Focused</Chip>
      <Chip onPress={() => {}} selected>
        Next
      </Chip>
    </SpecimenRow>
  ),
}
