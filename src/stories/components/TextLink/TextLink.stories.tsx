/**
 * TextLink stories. Scaffald/SaaS#1483.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { TextLink } from '../../../components/TextLink'
import { SpecimenRow, Stack, Panel } from '../Button/ControlsStoryKit'

const meta: Meta<typeof TextLink> = {
  title: 'Components/TextLink',
  component: TextLink,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The one text link: accent, semibold, a trailing arrow. Hover and press deepen the ink, underline it and nudge the arrow 2px; keyboard focus draws the family ring.',
      },
    },
  },
}

export default meta

export const Default: StoryObj<typeof TextLink> = {
  args: { children: 'See all', onPress: () => {} },
}

export const Variants: StoryObj<typeof TextLink> = {
  render: () => (
    <Stack>
      <SpecimenRow label="accent">
        <TextLink onPress={() => {}}>See all</TextLink>
        <TextLink size="md" onPress={() => {}}>
          Open profile
        </TextLink>
        <TextLink arrow={false} onPress={() => {}}>
          Edit
        </TextLink>
      </SpecimenRow>
      <SpecimenRow label="muted">
        <TextLink tone="muted" onPress={() => {}}>
          View history
        </TextLink>
        <TextLink tone="muted" size="md" onPress={() => {}}>
          Manage alerts
        </TextLink>
      </SpecimenRow>
      <SpecimenRow label="disabled">
        <TextLink disabled onPress={() => {}}>
          See all
        </TextLink>
      </SpecimenRow>
      <Panel width={420}>
        <SpecimenRow>
          <TextLink onPress={() => {}}>On a raised surface</TextLink>
        </SpecimenRow>
      </Panel>
    </Stack>
  ),
}

export const KeyboardFocus: StoryObj<typeof TextLink> = {
  render: () => (
    <SpecimenRow>
      <TextLink onPress={() => {}}>Focused from the keyboard</TextLink>
      <TextLink onPress={() => {}}>Next</TextLink>
    </SpecimenRow>
  ),
}
