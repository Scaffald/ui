/**
 * TabStrip — one line of tabs that scrolls sideways (Scaffald/SaaS#1534).
 *
 * The phone mode of the folder tabs, and what `scrollable` tabs render at any
 * width. Five folder tabs at 375px used to wrap 3 + 2, which detached the
 * second row from the panel the folder is supposed to be part of. Here they
 * stay on one line and:
 *
 * - the selected tab is kept in view, with a little of its neighbour showing,
 *   when the strip mounts and whenever the selection changes;
 * - on the web the strip fades at an edge that has more tabs past it, so a
 *   clipped tab reads as "there is more", not as the end of the list;
 * - the hairline the tabs stand on is drawn by the frame, not by the scrolling
 *   content, so it always spans the full width and never fades.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Platform,
  ScrollView,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ViewStyle,
} from 'react-native'
import { useReducedMotion } from '../../animation/useReducedMotion'
import { spacing } from '../../tokens/spacing'
import { useThemeTokens } from '../../theme'
import type { ResolvedThemeMode } from '../../tokens/colors'
import type { TabType } from './Tabs.types'
import { getTabListStyles } from './Tabs.styles'

/** How much of the neighbouring tab stays visible beside the selected one. */
export const TAB_STRIP_PEEK = spacing[24]

/** Width of the fade at an edge with more tabs past it (web). */
const FADE = spacing[24]

export interface TabStripMetrics {
  /** The tab's left edge and width inside the scrolling content. */
  tab: { x: number; width: number }
  /** Width of the visible window. */
  viewport: number
  /** Current scroll offset. */
  offset: number
  /** Full width of the scrolling content. */
  content: number
}

/**
 * Where to scroll so the tab is in view with a peek of its neighbour, or
 * `null` when it already is. Never scrolls past either end.
 */
export function getRevealOffset({ tab, viewport, offset, content }: TabStripMetrics): number | null {
  if (viewport <= 0) return null
  const max = Math.max(0, content - viewport)
  // A tab wider than the window: show its start.
  const peek = tab.width + TAB_STRIP_PEEK * 2 > viewport ? 0 : TAB_STRIP_PEEK
  let target: number | null = null
  if (tab.x - peek < offset) target = tab.x - peek
  else if (tab.x + tab.width + peek > offset + viewport) target = tab.x + tab.width + peek - viewport
  if (target === null) return null
  const clamped = Math.min(Math.max(target, 0), max)
  return Math.abs(clamped - offset) < 1 ? null : clamped
}

/** Which edges have tabs scrolled past them. */
export function getOverflowEdges(viewport: number, offset: number, content: number) {
  return { start: offset > 1, end: viewport > 0 && offset + viewport < content - 1 }
}

/** The CSS mask that fades the strip at an overflowing edge. */
export function getEdgeFadeMask(edges: { start: boolean; end: boolean }): string | undefined {
  if (!edges.start && !edges.end) return undefined
  const from = edges.start ? `transparent 0, #000 ${FADE}px` : '#000 0'
  const to = edges.end ? `#000 calc(100% - ${FADE}px), transparent 100%` : '#000 100%'
  return `linear-gradient(to right, ${from}, ${to})`
}

export interface TabStripProps {
  type: TabType
  theme: ResolvedThemeMode
  /** Index of the selected tab among `children`, or -1. */
  selectedIndex: number
  /** One element per tab, in order. */
  children: React.ReactElement[]
}

export function TabStrip({ type, theme, selectedIndex, children }: TabStripProps) {
  const prefersReducedMotion = useReducedMotion()
  const tokens = useThemeTokens()
  const scrollRef = useRef<ScrollView>(null)
  const tabs = useRef<Array<{ x: number; width: number } | undefined>>([])
  const metrics = useRef({ viewport: 0, offset: 0, content: 0 })
  const [edges, setEdges] = useState({ start: false, end: false })
  /** The selection the strip last brought into view; -2 before the first. */
  const revealed = useRef(-2)

  const syncEdges = useCallback(() => {
    const { viewport, offset, content } = metrics.current
    const next = getOverflowEdges(viewport, offset, content)
    setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next))
  }, [])

  const reveal = useCallback(
    (animated: boolean) => {
      const tab = tabs.current[selectedIndex]
      const { viewport, offset, content } = metrics.current
      if (!tab || viewport <= 0 || content <= 0) return
      revealed.current = selectedIndex
      const x = getRevealOffset({ tab, viewport, offset, content })
      if (x === null) return
      scrollRef.current?.scrollTo({ x, animated })
      if (!animated) {
        metrics.current.offset = x
        syncEdges()
      }
    },
    [selectedIndex, syncEdges]
  )

  // A change of selection slides the tab into view. The first placement, and
  // every one under reduced motion, is a jump.
  useEffect(() => {
    reveal(revealed.current !== -2 && !prefersReducedMotion)
  }, [reveal, prefersReducedMotion])

  // Layout arrives after mount, a tab at a time. Until the selected tab has
  // been placed once, each new measurement gets another try.
  const onMeasured = () => {
    syncEdges()
    if (revealed.current !== selectedIndex) reveal(false)
  }

  const list = getTabListStyles('horizontal', theme, { type }, tokens)
  const { borderBottomWidth, borderBottomColor, width: _width, ...row } = list
  const ruled = typeof borderBottomWidth === 'number' && borderBottomWidth > 0
  const mask = Platform.OS === 'web' ? getEdgeFadeMask(edges) : undefined

  return (
    // The frame draws the hairline; the scroller sits a pixel over it so the
    // selected tab can paint its foot across the line and join the panel.
    <View
      style={[
        { width: '100%' },
        ruled && { borderBottomWidth, borderBottomColor },
        type === 'shadow' && { alignSelf: 'flex-start', width: undefined, maxWidth: '100%' },
      ]}
    >
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        role="tablist"
        aria-orientation="horizontal"
        scrollEventThrottle={32}
        // A tap on a tab acts even while a field elsewhere has the keyboard up.
        keyboardShouldPersistTaps="handled"
        onLayout={(e: LayoutChangeEvent) => {
          metrics.current.viewport = e.nativeEvent.layout.width
          onMeasured()
        }}
        onContentSizeChange={(width: number) => {
          metrics.current.content = width
          onMeasured()
        }}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          metrics.current.offset = e.nativeEvent.contentOffset.x
          syncEdges()
        }}
        style={[
          { width: '100%', flexGrow: 0 },
          ruled && { marginBottom: -(borderBottomWidth as number) },
          mask ? ({ maskImage: mask, WebkitMaskImage: mask } as unknown as ViewStyle) : null,
        ]}
        contentContainerStyle={[
          row,
          { minWidth: '100%' },
          // Room for the selected folder tab's shadow, which rises above it.
          type === 'folder' && { paddingTop: spacing[6] },
        ]}
      >
        {children.map((child, index) => (
          <View
            key={child.key ?? index}
            style={{ flexShrink: 0 }}
            onLayout={(e: LayoutChangeEvent) => {
              const { x, width } = e.nativeEvent.layout
              tabs.current[index] = { x, width }
              onMeasured()
            }}
          >
            {child}
          </View>
        ))}
      </ScrollView>
    </View>
  )
}
