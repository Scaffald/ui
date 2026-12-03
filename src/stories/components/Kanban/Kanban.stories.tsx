/**
 * Kanban — columns of cards. The columns are a quiet subtle ground, the
 * cards sit on it with a hairline (no shadow in dark), and an empty column
 * says so in a dashed well rather than collapsing.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { StyleSheet, Text, View } from 'react-native'
import { KanbanBoard, KanbanCard, KanbanColumn } from '../../../components/Kanban'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/Kanban',
  component: KanbanBoard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof KanbanBoard>

export default meta
type Story = StoryObj<typeof meta>

const noop = () => {}

function CardBody({ title, meta: line }: { title: string; meta: string }) {
  const { theme } = useThemeContext()
  return (
    <View style={styles.cardBody}>
      <Text style={[styles.cardTitle, { color: colors.text[theme].primary }]}>{title}</Text>
      <Text style={[styles.cardMeta, { color: colors.text[theme].tertiary }]}>{line}</Text>
    </View>
  )
}

const LANES = [
  {
    id: 'applied',
    title: 'Applied',
    cards: [
      { id: 'a1', title: 'Marisol Vega', meta: 'Journeyman electrician · 2d' },
      { id: 'a2', title: 'Dev Patel', meta: 'Apprentice · 3d' },
      { id: 'a3', title: 'Hana Kim', meta: 'Foreman · 5d' },
    ],
  },
  {
    id: 'interview',
    title: 'Interview',
    cards: [{ id: 'i1', title: 'Theo Grant', meta: 'Thu 10:00 · On site' }],
  },
  { id: 'offer', title: 'Offer', cards: [] as { id: string; title: string; meta: string }[] },
  {
    id: 'hired',
    title: 'Hired',
    cards: [
      { id: 'h1', title: 'Ana Ruiz', meta: 'Starts Mon' },
      { id: 'h2', title: 'Owen Li', meta: 'Started 12 Nov' },
    ],
  },
]

export const Board: Story = {
  render: () => (
    <KanbanBoard>
      {LANES.map((lane) => (
        <KanbanColumn
          key={lane.id}
          id={lane.id}
          title={lane.title}
          count={lane.cards.length}
          onAdd={noop}
          onMenuClick={noop}
          emptyMessage="No candidates at this stage"
        >
          {lane.cards.map((c) => (
            <KanbanCard key={c.id} id={c.id}>
              <CardBody title={c.title} meta={c.meta} />
            </KanbanCard>
          ))}
        </KanbanColumn>
      ))}
    </KanbanBoard>
  ),
}

export const CardStates: Story = {
  render: () => (
    <View style={styles.row}>
      <KanbanColumn id="resting" title="Resting" count={1}>
        <KanbanCard id="r">
          <CardBody title="Marisol Vega" meta="Journeyman electrician" />
        </KanbanCard>
      </KanbanColumn>
      <KanbanColumn id="dragging" title="Dragging" count={1}>
        <KanbanCard id="d" isDragging>
          <CardBody title="Dev Patel" meta="Apprentice" />
        </KanbanCard>
      </KanbanColumn>
      <KanbanColumn id="empty" title="Empty" count={0} emptyMessage="Drop a card here" />
    </View>
  ),
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  cardBody: { gap: 2 },
  cardTitle: { fontSize: fontSize.md, fontWeight: fontWeight.medium },
  cardMeta: { fontSize: fontSize.sm },
})
