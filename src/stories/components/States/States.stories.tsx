/**
 * Empty, error and loading — first-class states for every data view
 * (Scaffald/SaaS#1483). One anatomy: a soft tile, a title, a line of copy,
 * at most two actions. Three sizes: `sm` inside a table or card, `md` for a
 * panel, `lg` for a whole page.
 */

import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { Inbox, SearchX } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'
import { EmptyState, ErrorState, LoadingState } from '../../../components/States'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/States',
  component: EmptyState,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

const noop = () => {}

function Panel({ title, children, height }: { title: string; children: ReactNode; height?: number }) {
  const { theme } = useThemeContext()
  return (
    <View style={styles.section}>
      <Text style={[styles.label, { color: colors.text[theme].tertiary }]}>{title}</Text>
      <View
        style={[
          styles.panel,
          { borderColor: colors.border[theme].subtle, backgroundColor: colors.bg[theme].default },
          height ? { height } : null,
        ]}
      >
        {children}
      </View>
    </View>
  )
}

export const Empty: Story = {
  args: {
    icon: Inbox,
    title: 'No applications yet',
    description: 'When someone applies to this job, they show up here.',
    action: { label: 'Share job', onPress: noop },
  },
}

export const EmptySizes: Story = {
  args: { title: 'No results' },
  render: () => (
    <View style={styles.stack}>
      <Panel title="sm — inside a table">
        <EmptyState size="sm" icon={SearchX} title="No matches" description="Try a different search." />
      </Panel>
      <Panel title="md — a panel">
        <EmptyState
          icon={Inbox}
          title="No applications yet"
          description="When someone applies to this job, they show up here."
          action={{ label: 'Share job', onPress: noop }}
          secondaryAction={{ label: 'Edit job', onPress: noop }}
        />
      </Panel>
      <Panel title="lg — a page">
        <EmptyState
          size="lg"
          icon={Inbox}
          title="Your inbox is clear"
          description="Messages from employers and crews arrive here."
          action={{ label: 'Find jobs', onPress: noop }}
        />
      </Panel>
    </View>
  ),
}

export const ErrorSizes: Story = {
  args: { title: 'Error' },
  render: () => (
    <View style={styles.stack}>
      <Panel title="sm">
        <ErrorState size="sm" title="Couldn't load rows" retry={noop} />
      </Panel>
      <Panel title="md — with details">
        <ErrorState
          title="Couldn't load applications"
          description="Check your connection and try again."
          error={new Error('NetworkError: request to /v1/applications timed out after 30s')}
          retry={noop}
        />
      </Panel>
      <Panel title="lg — no retry">
        <ErrorState size="lg" title="This page is unavailable" description="You may not have access to it." />
      </Panel>
    </View>
  ),
}

export const LoadingSizes: Story = {
  args: { title: 'Loading' },
  render: () => (
    <View style={styles.row}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <View key={size} style={styles.cell}>
          <Panel title={size} height={200}>
            <LoadingState size={size} message={size === 'sm' ? undefined : 'Loading applications…'} />
          </Panel>
        </View>
      ))}
    </View>
  ),
}

const styles = StyleSheet.create({
  stack: { gap: 24, maxWidth: 640 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  cell: { width: 200 },
  section: { gap: 8 },
  label: { fontSize: fontSize.xs, fontWeight: fontWeight.medium, letterSpacing: 0.4 },
  panel: { borderWidth: 1, borderRadius: 7, overflow: 'hidden' },
})
