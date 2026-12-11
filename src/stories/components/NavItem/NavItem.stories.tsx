import type { Meta, StoryObj } from '@storybook/react'
import { BookOpen, Calendar, Home, Search, Store } from 'lucide-react-native'
import { View } from 'react-native'
import { NavItem } from '../../../components/NavItem'
import { useThemeTokens } from '../../../theme'

const meta: Meta<typeof NavItem> = {
  title: 'Navigation/NavItem',
  component: NavItem,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof NavItem>

const PAGES = [
  { label: 'Events', href: '#events', icon: Calendar },
  { label: 'Partners', href: '#partners', icon: Store },
  { label: 'Guides', href: '#guides', icon: BookOpen },
]
const pad = { paddingHorizontal: 12 }

export const HeaderBar: Story = {
  render: () => (
    <View role="navigation" aria-label="Site" style={{ flexDirection: 'row' }}>
      <NavItem icon={Home} accessibilityLabel="Home" href="#home" style={pad} />
      {PAGES.map((page, i) => (
        <NavItem
          key={page.href}
          href={page.href}
          label={page.label}
          current={i === 1}
          marker="bottom"
          style={pad}
        />
      ))}
      <NavItem icon={Search} accessibilityLabel="Search" href="#search" style={pad} />
    </View>
  ),
}

export const PhoneBar: Story = {
  render: () => (
    <View role="navigation" aria-label="Sections" style={{ flexDirection: 'row', maxWidth: 390 }}>
      {PAGES.map((page, i) => (
        <NavItem
          key={page.href}
          {...page}
          current={i === 0 && 'section'}
          marker="top"
          stacked
          style={{ flex: 1 }}
        />
      ))}
    </View>
  ),
}

function DarkSidebar() {
  const { colors } = useThemeTokens()
  return (
    <View
      role="navigation"
      aria-label="Admin"
      style={{ width: 240, backgroundColor: colors.gray[900], padding: 8 }}
    >
      {PAGES.map((page, i) => (
        <NavItem
          key={page.href}
          {...page}
          iconSize={18}
          current={i === 2}
          marker="start"
          color={colors.gray[100]}
          currentColor="#ffffff"
          markerColor={colors.primary[200]}
          ringColor="#ffffff"
          style={pad}
        />
      ))}
    </View>
  )
}

/** On a ground of its own the bar passes its colours. */
export const Sidebar: Story = { render: () => <DarkSidebar /> }
