/**
 * CarouselPager — arrows and dots for an in-widget carousel. Arrows wash on
 * hover/press instead of fading, and a disabled arrow says so to assistive
 * tech as well as to the eye.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CarouselArrows, CarouselDots } from '../../../components/CarouselPager'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight, lineHeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/CarouselPager',
  component: CarouselArrows,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { onPrev: () => {}, onNext: () => {} },
} satisfies Meta<typeof CarouselArrows>

export default meta
type Story = StoryObj<typeof meta>

const CARDS = ['Open jobs', 'Applicants this week', 'Average time to hire']

export const InAWidget: Story = {
  render: () => {
    const { theme } = useThemeContext()
    const [index, setIndex] = useState(0)
    return (
      <View
        style={[
          styles.widget,
          { borderColor: colors.border[theme].subtle, backgroundColor: colors.bg[theme].default },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text[theme].primary }]}>Hiring</Text>
          <CarouselArrows
            canPrev={index > 0}
            canNext={index < CARDS.length - 1}
            onPrev={() => setIndex((i) => i - 1)}
            onNext={() => setIndex((i) => i + 1)}
          />
        </View>
        <Text style={[styles.body, { color: colors.text[theme].secondary }]}>{CARDS[index]}</Text>
        <CarouselDots count={CARDS.length} activeIndex={index} onDotPress={setIndex} />
      </View>
    )
  },
}

export const States: Story = {
  render: () => (
    <View style={styles.stack}>
      <CarouselArrows onPrev={() => {}} onNext={() => {}} />
      <CarouselArrows onPrev={() => {}} onNext={() => {}} canPrev={false} />
      <CarouselArrows onPrev={() => {}} onNext={() => {}} canNext={false} />
      <CarouselDots count={5} activeIndex={0} />
      <CarouselDots count={5} activeIndex={3} onDotPress={() => {}} />
    </View>
  ),
}

const styles = StyleSheet.create({
  stack: { gap: 16, alignItems: 'flex-start' },
  widget: { width: 320, borderWidth: 1, borderRadius: 7, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: fontSize.md, lineHeight: lineHeight.md, fontWeight: fontWeight.semibold },
  body: { fontSize: fontSize.md, lineHeight: lineHeight.md, minHeight: 44 },
})
