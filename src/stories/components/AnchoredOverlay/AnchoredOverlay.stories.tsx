/**
 * AnchoredOverlay stories (Scaffald/SaaS#1483)
 *
 * The menu surface every autocomplete and select draws on. On web it portals
 * to document.body and is drawn fixed from the anchor (Scaffald/SaaS#1330).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { AnchoredOverlay, getMenuItemStyle, useListboxNavigation } from '../../../components/AnchoredOverlay'
import { Input } from '../../../components/Input'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, lineHeight } from '../../../tokens/typography'
import { Copy, Page, Section } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/AnchoredOverlay',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A menu that hangs off an anchor and always draws above the page. Rows use getMenuItemStyle, so every menu highlights the same way: the muted wash for the active row, the selected teal for the current value.',
      },
    },
  },
}

export default meta

const CITIES = ['Portland', 'Portsmouth', 'Port Angeles', 'Porterville', 'Port Arthur']

function CityCombobox({ initialOpen = true, selectedIndex = 1 }: { initialOpen?: boolean; selectedIndex?: number }) {
  const { theme } = useThemeContext()
  const anchorRef = useRef<View>(null)
  const [open, setOpen] = useState(initialOpen)
  const [value, setValue] = useState('Port')
  const nav = useListboxNavigation({
    id: 'city-results',
    itemCount: CITIES.length,
    open,
    onSelectIndex: (i) => {
      setValue(CITIES[i])
      setOpen(false)
    },
    onClose: () => setOpen(false),
    onOpen: () => setOpen(true),
  })

  return (
    <View ref={anchorRef} style={{ position: 'relative', width: 320 }}>
      <Input
        value={value}
        onChangeText={(t: string) => {
          setValue(t)
          setOpen(true)
        }}
        placeholder="City"
        {...nav.inputProps}
      />
      <AnchoredOverlay
        anchorRef={anchorRef}
        open={open}
        onRequestClose={() => setOpen(false)}
        aria-label="Cities"
        {...nav.listboxProps}
      >
        {CITIES.map((city, i) => (
          <Pressable
            key={city}
            onPress={() => {
              setValue(city)
              setOpen(false)
            }}
            onHoverIn={() => nav.setActiveIndex(i)}
            style={({ pressed }) =>
              getMenuItemStyle(theme, {
                active: nav.activeIndex === i,
                selected: i === selectedIndex,
                pressed,
              })
            }
            {...nav.getOptionProps(i, i === selectedIndex)}
          >
            <Text
              style={{
                fontSize: fontSize.md,
                lineHeight: lineHeight.md,
                color: i === selectedIndex ? colors.text[theme].emphasis : colors.text[theme].primary,
              }}
            >
              {city}
            </Text>
          </Pressable>
        ))}
      </AnchoredOverlay>
    </View>
  )
}

/** Open on load, with the current value selected. Arrow keys move the active row. */
export const Showcase: StoryObj = {
  name: 'Showcase - open listbox',
  render: () => (
    <Page maxWidth={480}>
      <Section title="Combobox with an anchored listbox">
        <Copy muted>Type, or use the arrow keys; Enter picks, Escape closes.</Copy>
        <View style={{ paddingBottom: 260 }}>
          <CityCombobox />
        </View>
      </Section>
    </Page>
  ),
}

/** Closed until the field is used. */
export const Closed: StoryObj = {
  render: () => (
    <View style={{ paddingBottom: 260 }}>
      <CityCombobox initialOpen={false} selectedIndex={-1} />
    </View>
  ),
}
