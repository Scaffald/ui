/**
 * Dropdown Component Stories
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Dropdown, DropdownSection, DropdownItem } from '../../../components/Dropdown'
import { View, StyleSheet } from 'react-native'
import { Copy, Pencil, Share2, Trash2 } from 'lucide-react-native'
import { spacing } from '../../../tokens/spacing'
import { getDropdownStyles } from '../../../components/Dropdown/Dropdown.styles'
import { useThemeContext } from '../../../theme'
import { Cell, Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof Dropdown> = {
  title: 'Components/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Dropdown component with menu sections, items, and flexible positioning.',
      },
    },
  },
  argTypes: {
    position: {
      control: 'select',
      options: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
      description: 'Position of dropdown menu relative to trigger',
    },
    disabled: {
      control: 'boolean',
      description: 'Disabled state',
    },
    trigger: {
      control: 'text',
      description: 'Trigger button text',
    },
  },
}

export default meta
type Story = StoryObj<typeof Dropdown>

export const Default: Story = {
  render: () => {
    const [selected, setSelected] = useState<string>('')
    return (
      <Dropdown trigger="Select">
        <DropdownSection heading="Section 1">
          <DropdownItem checked={selected === 'option1'} onPress={() => setSelected('option1')}>
            Option 1
          </DropdownItem>
          <DropdownItem checked={selected === 'option2'} onPress={() => setSelected('option2')}>
            Option 2
          </DropdownItem>
          <DropdownItem checked={selected === 'option3'} onPress={() => setSelected('option3')}>
            Option 3
          </DropdownItem>
        </DropdownSection>
      </Dropdown>
    )
  },
}

export const WithSections: Story = {
  render: () => {
    const [selected, setSelected] = useState<string>('')
    return (
      <View style={styles.container}>
        <Dropdown trigger="Select">
          <DropdownSection heading="Section 1">
            <DropdownItem checked={selected === 'option1'} onPress={() => setSelected('option1')}>
              Option 1
            </DropdownItem>
            <DropdownItem checked={selected === 'option2'} onPress={() => setSelected('option2')}>
              Option 2
            </DropdownItem>
            <DropdownItem checked={selected === 'option3'} onPress={() => setSelected('option3')}>
              Option 3
            </DropdownItem>
          </DropdownSection>
          <DropdownSection heading="Section 2" divider>
            <DropdownItem checked={selected === 'option4'} onPress={() => setSelected('option4')}>
              Option 4
            </DropdownItem>
            <DropdownItem checked={selected === 'option5'} onPress={() => setSelected('option5')}>
              Option 5
            </DropdownItem>
          </DropdownSection>
        </Dropdown>
      </View>
    )
  },
}

export const Positions: Story = {
  render: () => {
    const [selected1, setSelected1] = useState<string>('')
    const [selected2, setSelected2] = useState<string>('')
    const [selected3, setSelected3] = useState<string>('')
    const [selected4, setSelected4] = useState<string>('')

    return (
      <View style={styles.positionsContainer}>
        <View style={styles.positionRow}>
          <Dropdown trigger="Bottom Right" position="bottom-right">
            <DropdownSection heading="Options">
              <DropdownItem checked={selected1 === '1'} onPress={() => setSelected1('1')}>
                Option 1
              </DropdownItem>
              <DropdownItem checked={selected1 === '2'} onPress={() => setSelected1('2')}>
                Option 2
              </DropdownItem>
            </DropdownSection>
          </Dropdown>

          <Dropdown trigger="Bottom Left" position="bottom-left">
            <DropdownSection heading="Options">
              <DropdownItem checked={selected2 === '1'} onPress={() => setSelected2('1')}>
                Option 1
              </DropdownItem>
              <DropdownItem checked={selected2 === '2'} onPress={() => setSelected2('2')}>
                Option 2
              </DropdownItem>
            </DropdownSection>
          </Dropdown>
        </View>

        <View style={styles.positionRow}>
          <Dropdown trigger="Top Right" position="top-right">
            <DropdownSection heading="Options">
              <DropdownItem checked={selected3 === '1'} onPress={() => setSelected3('1')}>
                Option 1
              </DropdownItem>
              <DropdownItem checked={selected3 === '2'} onPress={() => setSelected3('2')}>
                Option 2
              </DropdownItem>
            </DropdownSection>
          </Dropdown>

          <Dropdown trigger="Top Left" position="top-left">
            <DropdownSection heading="Options">
              <DropdownItem checked={selected4 === '1'} onPress={() => setSelected4('1')}>
                Option 1
              </DropdownItem>
              <DropdownItem checked={selected4 === '2'} onPress={() => setSelected4('2')}>
                Option 2
              </DropdownItem>
            </DropdownSection>
          </Dropdown>
        </View>
      </View>
    )
  },
}

export const States: Story = {
  render: () => {
    const [selected, setSelected] = useState<string>('')
    return (
      <View style={styles.container}>
        <View style={styles.row}>
          <Dropdown trigger="Enabled">
            <DropdownSection heading="Options">
              <DropdownItem checked={selected === '1'} onPress={() => setSelected('1')}>
                Option 1
              </DropdownItem>
              <DropdownItem checked={selected === '2'} onPress={() => setSelected('2')}>
                Option 2
              </DropdownItem>
            </DropdownSection>
          </Dropdown>

          <Dropdown trigger="Disabled" disabled>
            <DropdownSection heading="Options">
              <DropdownItem>Option 1</DropdownItem>
              <DropdownItem>Option 2</DropdownItem>
            </DropdownSection>
          </Dropdown>
        </View>

        <View style={styles.row}>
          <Dropdown trigger="With Disabled Item">
            <DropdownSection heading="Options">
              <DropdownItem checked={selected === '1'} onPress={() => setSelected('1')}>
                Option 1
              </DropdownItem>
              <DropdownItem disabled>Disabled Option</DropdownItem>
              <DropdownItem checked={selected === '2'} onPress={() => setSelected('2')}>
                Option 2
              </DropdownItem>
            </DropdownSection>
          </Dropdown>
        </View>
      </View>
    )
  },
}

/** Trigger variants and sizes. `field` is the select trigger, drawn as an Input. */
export const Variants: Story = {
  render: () => (
    <Showcase>
      <Section title="Solid (menu button)" row>
        <Dropdown trigger="Actions">
          <DropdownItem>Edit</DropdownItem>
        </Dropdown>
        <Dropdown trigger="Disabled" disabled>
          <DropdownItem>Edit</DropdownItem>
        </Dropdown>
      </Section>
      <Section title="Field (select trigger) — sizes" row>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Cell key={size}>
            <Dropdown variant="field" size={size} trigger="Select a trade" placeholder position="bottom-left">
              <DropdownItem>Electrician</DropdownItem>
            </Dropdown>
          </Cell>
        ))}
      </Section>
      <Section title="Field — states" row>
        <Cell>
          <Dropdown variant="field" trigger="Electrician" position="bottom-left">
            <DropdownItem>Electrician</DropdownItem>
          </Dropdown>
        </Cell>
        <Cell>
          <Dropdown variant="field" trigger="Pick one" placeholder error position="bottom-left">
            <DropdownItem>Electrician</DropdownItem>
          </Dropdown>
        </Cell>
        <Cell>
          <Dropdown variant="field" trigger="Locked" disabled position="bottom-left">
            <DropdownItem>Electrician</DropdownItem>
          </Dropdown>
        </Cell>
      </Section>
    </Showcase>
  ),
}

/**
 * The open menu, drawn in place so its items can be compared in both themes:
 * plain, icon, selected (select menus), checked, shortcut, badge, submenu,
 * hover and disabled rows.
 */
export const MenuAnatomy: Story = {
  render: () => {
    const { theme } = useThemeContext()
    const menu = getDropdownStyles(theme).menu
    return (
      <Showcase width={560}>
        <Section title="Menu panel" row>
          <View style={menu}>
            <DropdownSection heading="Item">
              <DropdownItem icon={Pencil} shortcut="⌘E">
                Edit
              </DropdownItem>
              <DropdownItem icon={Copy} state="hover" shortcut="⌘D">
                Duplicate (hover)
              </DropdownItem>
              <DropdownItem icon={Share2} hasSubmenu>
                Share
              </DropdownItem>
              <DropdownItem badge="3">Comments</DropdownItem>
              <DropdownItem disabled>Archive (disabled)</DropdownItem>
            </DropdownSection>
            <DropdownSection divider>{null}</DropdownSection>
            <DropdownItem icon={Trash2}>Delete</DropdownItem>
          </View>
          <View style={menu}>
            <DropdownSection heading="Select menu">
              <DropdownItem>Carpenter</DropdownItem>
              <DropdownItem selected>Electrician</DropdownItem>
              <DropdownItem>Plumber</DropdownItem>
            </DropdownSection>
            <DropdownSection heading="Multi-select">
              <DropdownItem checkable checked>
                Weekdays
              </DropdownItem>
              <DropdownItem checkable>Weekends</DropdownItem>
              <DropdownItem showToggle toggleValue>
                Notify me
              </DropdownItem>
            </DropdownSection>
          </View>
        </Section>
      </Showcase>
    )
  },
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[16],
    padding: spacing[16],
  },
  row: {
    flexDirection: 'row',
    gap: spacing[16],
    flexWrap: 'wrap',
  },
  positionsContainer: {
    gap: spacing[80],
    padding: spacing[40],
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 400,
  },
  positionRow: {
    flexDirection: 'row',
    gap: spacing[40],
    width: '100%',
    justifyContent: 'space-around',
  },
})
