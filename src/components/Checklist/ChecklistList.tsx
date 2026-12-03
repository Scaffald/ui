import { Stack } from '../Layout'
import { ChecklistItem } from './ChecklistItem'
import type { ChecklistListProps } from './Checklist.types'

export function ChecklistList({ items, onItemPress }: ChecklistListProps) {
  return (
    <Stack gap={0}>
      {items.map((item) => (
        <ChecklistItem
          key={item.id}
          item={item}
          onPress={() => onItemPress?.(item)}
        />
      ))}
    </Stack>
  )
}
