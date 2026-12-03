/**
 * DatePicker Storybook stories
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { DatePicker } from '../../../components/DatePicker'
import type { DatePickerPresetOption } from '../../../components/DatePicker'
import { dateToSimple, type DateObject } from '../../../components/DatePickerBase/DatePickerBase.utils'

const meta: Meta<typeof DatePicker> = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Main date picker component with variants (blank, one-day-selected, date-range) and sizes (small, expanded).',
      },
    },
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['blank', 'one-day-selected', 'date-range'],
      description: 'Date picker type variant',
    },
    size: {
      control: 'select',
      options: ['small', 'expanded'],
      description: 'Date picker size variant',
    },
  },
}

export default meta
type Story = StoryObj<typeof DatePicker>

export const Blank: Story = {
  render: () => {
    const [selectedDate, setSelectedDate] = useState<DateObject | null>(null)

    return (
      <DatePicker
        type="blank"
        size="small"
        value={selectedDate}
        onChange={(date) => {
          if (date && !Array.isArray(date)) {
            setSelectedDate(date)
          }
        }}
      />
    )
  },
}

export const OneDaySelected: Story = {
  render: () => {
    const today = new Date()
    const [selectedDate, setSelectedDate] = useState<DateObject>(
      dateToSimple(new Date(today.getFullYear(), today.getMonth(), 16))
    )

    return (
      <DatePicker
        type="one-day-selected"
        size="small"
        value={selectedDate}
        onChange={(date) => {
          if (date && !Array.isArray(date)) {
            setSelectedDate(date)
          }
        }}
      />
    )
  },
}

export const DateRange: Story = {
  render: () => {
    const today = new Date()
    const [dateRange, setDateRange] = useState<[DateObject, DateObject]>([
      dateToSimple(new Date(today.getFullYear(), today.getMonth(), 12)),
      dateToSimple(new Date(today.getFullYear(), today.getMonth(), 16)),
    ])

    return (
      <DatePicker
        type="date-range"
        size="small"
        value={dateRange}
        onChange={(range) => {
          if (range && Array.isArray(range)) {
            setDateRange(range)
          }
        }}
      />
    )
  },
}

/** A DateObject in the current month (or `monthOffset` months away). */
function d(day: number, monthOffset = 0): DateObject {
  const t = new Date()
  return dateToSimple(new Date(t.getFullYear(), t.getMonth() + monthOffset, day))
}
type Value = DateObject | [DateObject, DateObject] | null

export const WithActions: Story = {
  render: () => {
    const [selectedDate, setSelectedDate] = useState<Value>(d(16))
    return (
      <DatePicker
        type="one-day-selected"
        size="small"
        value={selectedDate ?? undefined}
        onChange={(date) => setSelectedDate(date as Value)}
        onCancel={() => console.log('Canceled')}
        onApply={() => console.log('Applied:', selectedDate)}
      />
    )
  },
}

export const Expanded: Story = {
  render: () => {
    const [selectedDate, setSelectedDate] = useState<Value>(null)
    const presetOptions: DatePickerPresetOption[] = [
      { label: 'Today', onSelect: () => setSelectedDate([d(new Date().getDate()), d(new Date().getDate())]) },
      { label: 'Last 7 days', onSelect: () => setSelectedDate([d(new Date().getDate() - 6), d(new Date().getDate())]) },
      { label: 'This month', onSelect: () => setSelectedDate([d(1), d(0, 1)]) },
      { label: 'Last 3 months', onSelect: () => setSelectedDate([d(1, -2), d(0, 1)]) },
      { label: 'This year', onSelect: () => setSelectedDate([d(1, -new Date().getMonth()), d(0, 12 - new Date().getMonth())]) },
    ]
    return (
      <DatePicker
        type="date-range"
        size="expanded"
        value={selectedDate ?? undefined}
        onChange={(date) => setSelectedDate(date as Value)}
        presetOptions={presetOptions}
        onCancel={() => console.log('Canceled')}
        onApply={() => console.log('Applied:', selectedDate)}
      />
    )
  },
}

export const ExpandedWithSelectedRange: Story = {
  render: () => {
    const [dateRange, setDateRange] = useState<Value>([d(12), d(16)])
    const presetOptions: DatePickerPresetOption[] = [
      { label: 'Today', onSelect: () => setDateRange([d(new Date().getDate()), d(new Date().getDate())]) },
      { label: 'Last 7 days', onSelect: () => setDateRange([d(new Date().getDate() - 6), d(new Date().getDate())]) },
    ]
    return (
      <DatePicker
        type="date-range"
        size="expanded"
        value={dateRange ?? undefined}
        onChange={(range) => setDateRange(range as Value)}
        presetOptions={presetOptions}
        onCancel={() => console.log('Canceled')}
        onApply={() => console.log('Applied:', dateRange)}
      />
    )
  },
}

export const WithIndicators: Story = {
  render: () => {
    const [selectedDate, setSelectedDate] = useState<Value>(d(11))
    return (
      <DatePicker
        type="blank"
        size="small"
        value={selectedDate ?? undefined}
        onChange={(date) => setSelectedDate(date as Value)}
        showIndicators
        indicatorDays={[d(7), d(11), d(16), d(23)]}
      />
    )
  },
}

export const WithMinMaxDates: Story = {
  render: () => {
    const [selectedDate, setSelectedDate] = useState<Value>(null)
    return (
      <DatePicker
        type="blank"
        size="small"
        value={selectedDate ?? undefined}
        onChange={(date) => setSelectedDate(date as Value)}
        minDate={d(5)}
        maxDate={d(25)}
      />
    )
  },
}
