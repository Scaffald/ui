/**
 * Input Component Stories
 *
 * Every story renders in both themes from the toolbar. The `state` prop pins a
 * visual state (hover, focused) so the matrix can show them side by side.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { AtSign, Mail, Search, Info } from 'lucide-react-native'
import { Input, PasswordInput, TextArea } from '../../../components/Input'
import { spacing } from '../../../tokens/spacing'
import { Cell, Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Text field. Shares its anatomy (label, required marker, helper/error text, addons, sizes, focus ring) with every select and picker — see `Components/Field Anatomy`.',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    helperText: { control: 'text' },
    errorMessage: { control: 'text' },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['classic', 'line'] },
  },
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: {
    label: 'Email',
    placeholder: 'you@company.com',
    helperText: 'We only use this to send receipts.',
    size: 'md',
  },
  render: (args) => {
    const [value, setValue] = useState('')
    return (
      <View style={styles.container}>
        <Input {...args} value={value} onChangeText={setValue} />
      </View>
    )
  },
}

export const Sizes: Story = {
  render: () => (
    <Showcase>
      <Section title="Sizes" note="sm 36 · md 40 · lg 44 — sm and lg match Button heights" row>
        <Cell>
          <Input size="sm" label="Small" placeholder="Search" iconStart={Search} />
        </Cell>
        <Cell>
          <Input size="md" label="Medium" placeholder="Search" iconStart={Search} />
        </Cell>
        <Cell>
          <Input size="lg" label="Large" placeholder="Search" iconStart={Search} />
        </Cell>
      </Section>
    </Showcase>
  ),
}

export const States: Story = {
  render: () => (
    <Showcase>
      <Section
        title="Interaction states"
        note="A disabled field dims its label and value; the helper text under it stays text.tertiary, because it is what explains the lock"
        row
      >
        <Cell>
          <Input label="Default" placeholder="Placeholder" />
        </Cell>
        <Cell>
          <Input label="Hover" placeholder="Placeholder" state="hover" />
        </Cell>
        <Cell>
          <Input label="Focused" value="Typing…" state="focused" />
        </Cell>
        <Cell>
          <Input label="Filled" value="Scaffald Inc." />
        </Cell>
        <Cell>
          <Input
            label="Error"
            value="not-an-email"
            error
            errorMessage="Enter a valid email address"
          />
        </Cell>
        <Cell>
          <Input label="Error + focused" value="not-an-email" error state="focused" />
        </Cell>
        <Cell>
          <Input label="Disabled" value="Read only value" disabled helperText="Managed by your admin" />
        </Cell>
        <Cell>
          <Input label="Disabled empty" placeholder="Unavailable" disabled />
        </Cell>
      </Section>
    </Showcase>
  ),
}

export const Validation: Story = {
  render: () => {
    const [value1, setValue1] = useState('')
    const [value2, setValue2] = useState('jo@')
    return (
      <View style={styles.container}>
        <Input
          label="Company name"
          placeholder="Required"
          value={value1}
          onChangeText={setValue1}
          required
        />
        <Input
          label="Email"
          placeholder="Enter email"
          value={value2}
          onChangeText={setValue2}
          error
          errorMessage="Please enter a valid email address"
          required
        />
      </View>
    )
  },
}

export const WithHelperText: Story = {
  render: () => {
    const [value, setValue] = useState('')
    return (
      <View style={styles.container}>
        <Input
          label="Display name"
          note="(optional)"
          placeholder="How should we greet you?"
          value={value}
          onChangeText={setValue}
          helperText="Shown on your public profile."
        />
      </View>
    )
  },
}

export const IconsAndAddons: Story = {
  render: () => (
    <Showcase width={480}>
      <Section title="Leading and trailing icons">
        <Input label="Email" placeholder="you@company.com" iconStart={Mail} />
        <Input label="Handle" placeholder="username" iconStart={AtSign} iconEnd={Info} />
        <PasswordInput label="Password" placeholder="Enter your password" value="hunter22" />
      </Section>
      <Section title="Addons" note="Prefix and suffix join the field edge and follow its state">
        <Input label="Website" externalAddon="https://" placeholder="example.com" />
        <Input label="Subdomain" externalAddonEnd=".scaffald.com" placeholder="your-team" />
        <Input
          label="Hourly rate"
          externalAddon="$"
          externalAddonEnd="USD"
          value="85"
          keyboardType="decimal-pad"
        />
        <Input label="Focused" externalAddon="https://" value="scaffald.com" state="focused" />
        <Input label="Error" externalAddon="https://" value="bad url" error errorMessage="That is not a URL" />
        <Input label="Disabled" externalAddon="https://" value="scaffald.com" disabled />
      </Section>
    </Showcase>
  ),
}

// An external addon (a URL prefix) beside the field. The field must take the
// rest of the row at any width, and a long value must clip with an ellipsis
// rather than collapse (iOS) or stop at its content width (web)
// (Scaffald/SaaS#1089). The narrow column is a 390pt phone's card.
export const WithExternalAddon: Story = {
  render: () => {
    const [value, setValue] = useState('zach')
    return (
      <View style={styles.container}>
        <Input label="Your Profile URL" value="https://scaffald.com/users/zach" editable={false} />
        <Input
          label="Profile Vanity URL"
          externalAddon="scaffald.com/users/"
          value={value}
          onChangeText={setValue}
        />
        <Input
          label="Long value"
          externalAddon="scaffald.com/users/"
          value="a-very-long-vanity-slug-that-overflows-the-field"
          editable={false}
        />
        <View style={styles.narrow}>
          <Input
            label="Phone width"
            externalAddon="scaffald.com/users/"
            value="zach-sullivan-construction"
            editable={false}
          />
        </View>
      </View>
    )
  },
}

export const LineType: Story = {
  render: () => (
    <Showcase width={480}>
      <Section title="Line (underline) type">
        <Input type="line" label="Default" placeholder="Placeholder" />
        <Input type="line" label="Focused" value="Typing…" state="focused" />
        <Input type="line" label="Error" value="Wrong" error errorMessage="Try again" />
        <Input type="line" label="Disabled" value="Locked" disabled />
      </Section>
    </Showcase>
  ),
}

export const TextAreas: Story = {
  render: () => (
    <Showcase width={480}>
      <Section title="TextArea">
        <TextArea label="Notes" placeholder="Anything the crew should know?" helperText="Markdown is not supported." />
        <TextArea
          label="Cover letter"
          rows={3}
          value={'I have twelve years on commercial sites.\nOSHA 30, forklift certified.'}
        />
        <TextArea label="Error" rows={2} value="" error errorMessage="Add a few words" required />
        <TextArea label="Disabled" rows={2} value="Submitted" disabled />
      </Section>
    </Showcase>
  ),
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[16],
    padding: spacing[16],
    width: 400,
  },
  narrow: {
    width: 300,
  },
})
