/**
 * Button Component Stories
 *
 * The gold standard of the actions & controls family (Scaffald/SaaS#1483):
 * every variant × colour, the size matrix, icon placement, icon-only, loading,
 * disabled, destructive, full width and the keyboard focus ring — in both
 * themes (toggle Theme in the toolbar).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ArrowRight, Download, Plus, Settings, Trash2, Search } from 'lucide-react-native'
import { Button } from '../../../components/Button'
import type { ButtonColor, ButtonVariant } from '../../../components/Button'
import { spacing } from '../../../tokens/spacing'
import { Section, SpecimenRow, Stack, Panel } from './ControlsStoryKit'

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Outline is the default; filled is reserved for the one CTA a screen leads with. Sizes sm 36 / md 44 / lg 52. Loading keeps the colours and label and adds a spinner in the label colour. Focus ring shows on keyboard focus only.',
      },
    },
  },
  argTypes: {
    color: { control: 'select', options: ['gray', 'primary', 'success', 'error'] },
    variant: {
      control: 'select',
      options: ['filled', 'outline', 'subtle', 'ghost', 'glass', 'bordered-prominent', 'bordered', 'borderless'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    destructive: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    children: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof Button>

const VARIANTS: ButtonVariant[] = ['filled', 'outline', 'subtle', 'ghost']
const COLORS: ButtonColor[] = ['primary', 'gray', 'success', 'error']

export const Default: Story = {
  args: {
    children: 'Save changes',
    variant: 'filled',
    size: 'md',
  },
}

/** Every classic variant in every colour. */
export const Variants: Story = {
  render: () => (
    <Stack>
      {COLORS.map((color) => (
        <SpecimenRow key={color} label={color}>
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} color={color}>
              {variant[0].toUpperCase() + variant.slice(1)}
            </Button>
          ))}
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

/** sm 36 · md 44 · lg 52, with and without icons, and the square icon-only form. */
export const Sizes: Story = {
  render: () => (
    <Stack>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <SpecimenRow key={size} label={size}>
          <Button size={size} variant="filled">
            Continue
          </Button>
          <Button size={size} iconStart={Plus}>
            New job
          </Button>
          <Button size={size} iconEnd={ArrowRight} variant="subtle" color="primary">
            Next
          </Button>
          <Button size={size} iconStart={Settings} iconOnly accessibilityLabel="Settings" />
          <Button size={size} iconStart={Search} iconOnly variant="ghost" accessibilityLabel="Search" />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

/** Rest, disabled and loading for each variant. Disabled labels clear 3:1 (#1000). */
export const States: Story = {
  render: () => (
    <Stack>
      {VARIANTS.map((variant) => (
        <SpecimenRow key={variant} label={variant}>
          <Button variant={variant} color="primary">
            Default
          </Button>
          <Button variant={variant} color="primary" disabled>
            Disabled
          </Button>
          <Button variant={variant} color="primary" loading loadingText="Saving…">
            Save
          </Button>
          <Button variant={variant} color="primary" iconStart={Plus} iconOnly loading accessibilityLabel="Add" />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

/** The spinner and label take the button's own ink (#471) — no hand-rolled Text. */
export const Loading: Story = {
  render: () => (
    <Stack>
      <SpecimenRow label="filled">
        <Button variant="filled" loading loadingText="Saving…">
          Save changes
        </Button>
        <Button variant="filled" color="gray" loading>
          Publishing
        </Button>
        <Button variant="filled" destructive loading loadingText="Deleting…">
          Delete
        </Button>
      </SpecimenRow>
      <SpecimenRow label="quiet">
        <Button loading>Refreshing</Button>
        <Button variant="subtle" color="primary" loading>
          Syncing
        </Button>
        <Button variant="ghost" loading>
          Loading
        </Button>
      </SpecimenRow>
    </Stack>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <Stack>
      <SpecimenRow label="start">
        <Button variant="filled" iconStart={Plus}>
          Post a job
        </Button>
        <Button iconStart={Download}>Export CSV</Button>
        <Button variant="ghost" color="primary" iconStart={Settings}>
          Settings
        </Button>
      </SpecimenRow>
      <SpecimenRow label="end">
        <Button variant="filled" iconEnd={ArrowRight}>
          Continue
        </Button>
        <Button iconEnd={ArrowRight}>View all</Button>
      </SpecimenRow>
      <SpecimenRow label="icon only">
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} color="primary" iconStart={Plus} iconOnly accessibilityLabel="Add" />
        ))}
      </SpecimenRow>
    </Stack>
  ),
}

/** `destructive` is the error colour on every variant. */
export const Destructive: Story = {
  render: () => (
    <SpecimenRow>
      <Button variant="filled" destructive iconStart={Trash2}>
        Delete account
      </Button>
      <Button destructive>Revoke key</Button>
      <Button variant="subtle" destructive>
        Remove
      </Button>
      <Button variant="ghost" destructive>
        Discard
      </Button>
      <Button variant="filled" destructive disabled>
        Delete
      </Button>
    </SpecimenRow>
  ),
}

export const FullWidth: Story = {
  render: () => (
    <View style={{ width: 360, gap: spacing[12] }}>
      <Button variant="filled" fullWidth>
        Create account
      </Button>
      <Button fullWidth>Continue with email</Button>
    </View>
  ),
}

/** On a raised surface: quiet variants sit on transparent, so they take the panel's ground. */
export const OnSurface: Story = {
  render: () => (
    <Panel width={420}>
      <SpecimenRow>
        <Button variant="filled">Approve</Button>
        <Button>Request changes</Button>
        <Button variant="ghost">Skip</Button>
      </SpecimenRow>
    </Panel>
  ),
}

export const ModalActionsWithLoading: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[8], width: 420 }}>
      <Button disabled>Cancel</Button>
      <Button variant="filled" loading loadingText="Sending…">
        Send invite
      </Button>
    </View>
  ),
}

/**
 * The keyboard focus ring: 2px of page ground, then 2px of teal. It appears
 * on Tab focus only, never on a click. Click the canvas, then press Tab.
 */
export const KeyboardFocus: Story = {
  render: () => (
    <Section title="Focus-visible">
      <SpecimenRow>
        <Button variant="filled">Focused</Button>
        <Button>Outline</Button>
        <Button variant="ghost">Ghost</Button>
      </SpecimenRow>
    </Section>
  ),
}

/** iOS 26 variants, kept for native sheets and toolbars. */
export const IOSVariants: Story = {
  render: () => (
    <Stack>
      {(['bordered-prominent', 'bordered', 'borderless'] as const).map((variant) => (
        <SpecimenRow key={variant} label={variant}>
          <Button variant={variant} size="sm">
            Small
          </Button>
          <Button variant={variant}>Medium</Button>
          <Button variant={variant} size="lg">
            Large
          </Button>
          <Button variant={variant} destructive>
            Delete
          </Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
        </SpecimenRow>
      ))}
    </Stack>
  ),
}
