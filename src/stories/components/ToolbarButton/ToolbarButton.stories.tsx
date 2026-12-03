/**
 * ToolbarButton stories — icon, text, filled and back, with rest/disabled,
 * in either theme. Scaffald/SaaS#1483.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Plus, Share, MoreHorizontal } from 'lucide-react-native'
import { ToolbarButton } from '../../../components/ToolbarButton'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { SpecimenRow, Stack, Panel } from '../Button/ControlsStoryKit'

const meta: Meta<typeof ToolbarButton> = {
  title: 'Components/ToolbarButton',
  component: ToolbarButton,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof ToolbarButton>

function Icons() {
  const { theme } = useThemeContext()
  const c = colors.icon[theme].default
  return (
    <>
      <ToolbarButton icon={<Plus size={22} color={c} />} accessibilityLabel="Add" onPress={() => {}} />
      <ToolbarButton icon={<Share size={20} color={c} />} accessibilityLabel="Share" onPress={() => {}} />
      <ToolbarButton icon={<MoreHorizontal size={22} color={c} />} accessibilityLabel="More" onPress={() => {}} />
      <ToolbarButton icon={<Plus size={22} color={c} />} accessibilityLabel="Add (disabled)" disabled />
    </>
  )
}

export const Variants: Story = {
  render: () => (
    <Stack>
      <SpecimenRow label="icon">
        <Icons />
      </SpecimenRow>
      <SpecimenRow label="text">
        <ToolbarButton variant="text" label="Edit" onPress={() => {}} />
        <ToolbarButton variant="text" label="Cancel" onPress={() => {}} />
        <ToolbarButton variant="text" label="Disabled" disabled />
      </SpecimenRow>
      <SpecimenRow label="filled">
        <ToolbarButton variant="filled" label="Done" onPress={() => {}} />
        <ToolbarButton variant="filled" label="Disabled" disabled />
      </SpecimenRow>
      <SpecimenRow label="back">
        <ToolbarButton variant="back" label="Jobs" onPress={() => {}} />
        <ToolbarButton variant="back" accessibilityLabel="Back" onPress={() => {}} />
      </SpecimenRow>
    </Stack>
  ),
}

export const InABar: Story = {
  render: () => (
    <Panel width={420}>
      <SpecimenRow wrap={false}>
        <ToolbarButton variant="back" label="Jobs" onPress={() => {}} />
        <ToolbarButton variant="text" label="Edit" onPress={() => {}} />
        <ToolbarButton variant="filled" label="Publish" onPress={() => {}} />
      </SpecimenRow>
    </Panel>
  ),
}

export const KeyboardFocus: Story = {
  render: () => (
    <SpecimenRow>
      <ToolbarButton variant="text" label="Focused" onPress={() => {}} />
      <ToolbarButton variant="filled" label="Done" onPress={() => {}} />
    </SpecimenRow>
  ),
}
