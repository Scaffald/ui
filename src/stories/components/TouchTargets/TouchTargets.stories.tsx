/**
 * Touch targets (Scaffald/SaaS#1540).
 *
 * Every control that is drawn under 44px, at a phone width, with the area
 * that takes its touches outlined in amber. Two mechanisms:
 *
 * - slop: the control is drawn as it always was and takes touches past its
 *   edges (`hitTargetProps`: `hitSlop` on native, a touch-only stylesheet on
 *   the web);
 * - drawn: a control whose parent clips slop is drawn at 44px on touch
 *   layouts instead (`useTouchSizing`): segments, tabs in a scrolling strip.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { Pencil, Trash2 } from 'lucide-react-native'
import { Button } from '../../../components/Button'
import { Chip } from '../../../components/Chip'
import { Input } from '../../../components/Input'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { Tabs } from '../../../components/Tabs'
import { Toggle } from '../../../components/Toggle'
import { hitSlopFor, MIN_HIT_TARGET } from '../../../accessibility/hitTarget'
import { useTouchSizing } from '../../../hooks/useTouchSizing'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { StoryNote, StorySection, StoryStack } from '../Layout/storyKit'

const meta: Meta = {
  title: 'Patterns/Touch targets',
  parameters: {
    layout: 'padded',
    viewport: { defaultViewport: 'phone' },
  },
}

export default meta
type Story = StoryObj

/** Outlines the area that takes the child's touches: its box plus its slop. */
function HitArea({
  height,
  width,
  children,
}: {
  /** The control's drawn height, and its width when that can be under 44. */
  height: number
  width?: number
  children: ReactNode
}) {
  const { theme } = useThemeContext()
  const slop = hitSlopFor(height, width)
  return (
    <View style={{ alignSelf: 'flex-start', marginVertical: spacing[6] }}>
      {children}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -(slop?.top ?? 0),
          bottom: -(slop?.bottom ?? 0),
          left: -(slop?.left ?? 0),
          right: -(slop?.right ?? 0),
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: colors.border[theme].attention,
        }}
      />
    </View>
  )
}

function Row({ children }: { children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing[20] }}>
      {children}
    </View>
  )
}

function TouchTargets() {
  const [segment, setSegment] = useState(0)
  const [on, setOn] = useState(true)
  const [email, setEmail] = useState('')
  const touch = useTouchSizing()
  return (
    <StoryStack>
      <StoryNote>
        The dashed outline is the {MIN_HIT_TARGET}px area that takes the touch. Controls are drawn at
        their usual size unless noted.
      </StoryNote>

      <StorySection title="Button" description="sm is 36px and takes 4px of slop above and below; md is already 44.">
        <Row>
          <HitArea height={36}>
            <Button size="sm">Save</Button>
          </HitArea>
          <HitArea height={36} width={36}>
            <Button size="sm" variant="outline" iconOnly iconStart={Pencil} accessibilityLabel="Edit" />
          </HitArea>
          <HitArea height={36} width={36}>
            <Button size="sm" variant="outline" iconOnly iconStart={Trash2} accessibilityLabel="Remove" />
          </HitArea>
          <HitArea height={44}>
            <Button>Apply</Button>
          </HitArea>
        </Row>
      </StorySection>

      <StorySection title="Chip" description="28px chip; the remove cross is a 44px target round a small glyph.">
        <Row>
          <HitArea height={28}>
            <Chip onPress={() => {}}>Carpentry</Chip>
          </HitArea>
          <HitArea height={28}>
            <Chip closeIcon onClose={() => {}}>
              Within 25 miles
            </Chip>
          </HitArea>
        </Row>
      </StorySection>

      <StorySection title="Toggle" description="A 24px track with 10px of slop above and below.">
        <Row>
          <HitArea height={24}>
            <Toggle checked={on} onChange={setOn} accessibilityLabel="Email me about new jobs" />
          </HitArea>
          <HitArea height={20}>
            <Toggle size="sm" checked={!on} onChange={(v) => setOn(!v)} accessibilityLabel="Text me" />
          </HitArea>
        </Row>
      </StorySection>

      <StorySection
        title="Segmented control"
        description={`Drawn: ${touch ? '44px here' : '32px here'}. Its box clips slop, so on touch layouts the segments are 44px tall; on a desktop browser they stay 32px.`}
      >
        <SegmentedControl
          segments={['Sign in', 'Create account']}
          selectedIndex={segment}
          onSelectionChange={setSegment}
        />
      </StorySection>

      <StorySection
        title="Folder tabs"
        description="Drawn: one scrolling line below 768px, each tab 44px tall where a finger is the pointer."
      >
        <Tabs type="folder" defaultValue="review">
          {[
            ['all', 'All · 12'],
            ['submitted', 'Submitted · 4'],
            ['review', 'In review · 3'],
            ['interview', 'Interview · 2'],
            ['completed', 'Completed · 3'],
          ].map(([value, label]) => (
            <Tabs.Item key={value} value={value}>
              <Tabs.Trigger>{label}</Tabs.Trigger>
            </Tabs.Item>
          ))}
        </Tabs>
      </StorySection>

      <StorySection
        title="Input"
        description="Typed text is 16px under a phone browser, so iOS Safari does not zoom the page on focus. The box keeps its height."
      >
        <Input label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail} />
      </StorySection>
    </StoryStack>
  )
}

/** Each small control at 390px with its touch area outlined. */
export const Phone: Story = {
  render: () => <TouchTargets />,
}

/** The same controls at a desktop width: compact sizes, no drawn growth. */
export const Desktop: Story = {
  parameters: { viewport: { defaultViewport: 'desktop' } },
  render: () => <TouchTargets />,
}
