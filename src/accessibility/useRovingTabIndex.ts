/**
 * useRovingTabIndex hook
 * Implements roving tabindex pattern for keyboard navigation
 *
 * Used for composite widgets like tabs, radio groups, menus, etc.
 * where arrow keys should navigate between items and only one
 * item should be in the tab order at a time.
 *
 * @example
 * ```tsx
 * import { useRovingTabIndex } from '@scaffald/ui'
 *
 * function TabList({ tabs, selectedIndex, onSelect }) {
 *   const { getItemProps } = useRovingTabIndex({
 *     items: tabs.length,
 *     selectedIndex,
 *     orientation: 'horizontal',
 *     // Leave `onSelect` out for manual activation: the arrow keys then move
 *     // focus only, and Enter or Space (the item's own press) selects.
 *     onSelect,
 *   })
 *
 *   return (
 *     <View role="tablist">
 *       {tabs.map((tab, index) => (
 *         <Pressable
 *           key={tab.id}
 *           {...getItemProps(index)}
 *           role="tab"
 *         >
 *           {tab.label}
 *         </Pressable>
 *       ))}
 *     </View>
 *   )
 * }
 * ```
 */

import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { Platform } from 'react-native'
import type { RovingTabIndexConfig, NavigationKey } from './types'

export interface UseRovingTabIndexOptions extends RovingTabIndexConfig {
  /** Total number of items */
  items: number
  /** Currently selected index (controlled) */
  selectedIndex?: number
  /** Default selected index (uncontrolled) */
  defaultSelectedIndex?: number
  /** Indexes of disabled items; the arrow keys step over them */
  disabledItems?: number[]
}

/** The part of a keyboard event the hook reads (a DOM or a React event). */
export interface RovingKeyEvent {
  key: string
  preventDefault: () => void
  stopPropagation: () => void
}

/** The part of a blur event the hook reads. */
export interface RovingBlurEvent {
  relatedTarget?: unknown
  nativeEvent?: { relatedTarget?: unknown }
}

export interface RovingItemProps {
  /** Tab index (-1 for items out of the tab order, 0 for the one tab stop) */
  tabIndex: number
  /** Keyboard event handler */
  onKeyDown?: (event: RovingKeyEvent) => void
  /** Focus event handler */
  onFocus?: () => void
  /** Blur event handler: the tab stop goes back to the selected item */
  onBlur?: (event?: RovingBlurEvent) => void
  /** Ref callback; the hook focuses the element when the keys move to it */
  ref?: (element: unknown) => void
  /** Whether this item is focused */
  'data-focused'?: boolean
}

export interface UseRovingTabIndexReturn {
  /** Current focused index */
  focusedIndex: number
  /** Set focused index programmatically */
  setFocusedIndex: (index: number) => void
  /** Get props for an item at the given index */
  getItemProps: (index: number) => RovingItemProps
  /** Move focus to next item */
  focusNext: () => void
  /** Move focus to previous item */
  focusPrevious: () => void
  /** Move focus to first item */
  focusFirst: () => void
  /** Move focus to last item */
  focusLast: () => void
}

type Focusable = { focus?: () => void } | null

/**
 * Hook for implementing roving tabindex pattern
 */
export function useRovingTabIndex(
  options: UseRovingTabIndexOptions
): UseRovingTabIndexReturn {
  const {
    items,
    selectedIndex,
    defaultSelectedIndex = 0,
    orientation = 'horizontal',
    loop = true,
    autoFocus = false,
    disabledItems,
    onSelect,
  } = options

  // Track focused index
  const [focusedIndex, setFocusedIndex] = useState(
    selectedIndex ?? defaultSelectedIndex
  )

  // The mounted items, by index, and one stable ref callback per index.
  const itemRefs = useRef<Focusable[]>([])
  const refCallbacks = useRef(new Map<number, (element: unknown) => void>())
  const getRef = useCallback((index: number) => {
    let callback = refCallbacks.current.get(index)
    if (!callback) {
      callback = (element: unknown) => {
        itemRefs.current[index] = (element as Focusable) ?? null
      }
      refCallbacks.current.set(index, callback)
    }
    return callback
  }, [])

  // Sync with controlled selectedIndex
  useEffect(() => {
    if (selectedIndex !== undefined) {
      setFocusedIndex(selectedIndex)
    }
  }, [selectedIndex])

  // A caller's inline `[1, 3]` is a new array every render; key on its contents.
  const disabledKey = (disabledItems ?? []).join(',')
  const disabledSet = useMemo(
    () => new Set(disabledKey === '' ? [] : disabledKey.split(',').map(Number)),
    [disabledKey]
  )

  // Check if an index is disabled
  const isDisabled = useCallback((index: number) => disabledSet.has(index), [disabledSet])

  // Find next non-disabled index
  const findNextIndex = useCallback(
    (currentIndex: number, direction: 1 | -1): number => {
      let nextIndex = currentIndex
      const totalItems = items

      for (let i = 0; i < totalItems; i++) {
        nextIndex = nextIndex + direction

        if (loop) {
          if (nextIndex >= totalItems) nextIndex = 0
          if (nextIndex < 0) nextIndex = totalItems - 1
        } else {
          if (nextIndex >= totalItems || nextIndex < 0) {
            return currentIndex
          }
        }

        if (!isDisabled(nextIndex)) {
          return nextIndex
        }
      }

      return currentIndex
    },
    [items, loop, isDisabled]
  )

  // The one item in the tab order: the focused (or selected) item, or the
  // first enabled one when that index is missing or disabled. Without the
  // fallback a list with nothing selected could not be reached by Tab at all.
  const isUsable = (index: number) => index >= 0 && index < items && !isDisabled(index)
  const tabStopIndex = isUsable(focusedIndex) ? focusedIndex : findNextIndex(-1, 1)

  // Move to an index: remember it, put DOM focus there, tell the caller.
  // Setting state alone left focus on the old element, so the keys appeared
  // to do nothing.
  const moveTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= items) return
      setFocusedIndex(index)
      if (Platform.OS === 'web') {
        itemRefs.current[index]?.focus?.()
      }
      onSelect?.(index)
    },
    [items, onSelect]
  )

  // Navigation functions
  const focusNext = useCallback(() => {
    moveTo(findNextIndex(focusedIndex, 1))
  }, [focusedIndex, findNextIndex, moveTo])

  const focusPrevious = useCallback(() => {
    moveTo(findNextIndex(focusedIndex, -1))
  }, [focusedIndex, findNextIndex, moveTo])

  const focusFirst = useCallback(() => {
    moveTo(findNextIndex(-1, 1))
  }, [findNextIndex, moveTo])

  const focusLast = useCallback(() => {
    moveTo(findNextIndex(items, -1))
  }, [items, findNextIndex, moveTo])

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: RovingKeyEvent) => {
      if (Platform.OS !== 'web') return

      const key = event.key as NavigationKey
      let handled = false

      switch (key) {
        case 'ArrowRight':
          if (orientation === 'horizontal' || orientation === 'both') {
            focusNext()
            handled = true
          }
          break
        case 'ArrowLeft':
          if (orientation === 'horizontal' || orientation === 'both') {
            focusPrevious()
            handled = true
          }
          break
        case 'ArrowDown':
          if (orientation === 'vertical' || orientation === 'both') {
            focusNext()
            handled = true
          }
          break
        case 'ArrowUp':
          if (orientation === 'vertical' || orientation === 'both') {
            focusPrevious()
            handled = true
          }
          break
        case 'Home':
          focusFirst()
          handled = true
          break
        case 'End':
          focusLast()
          handled = true
          break
        case 'Enter':
        case 'Space':
          // Selection is handled by the component
          break
      }

      if (handled) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
    [orientation, focusNext, focusPrevious, focusFirst, focusLast]
  )

  // Focus leaving the group puts the tab stop back on the selected item, so
  // Tab returns to it rather than to wherever the arrow keys last were.
  const handleBlur = useCallback(
    (event?: RovingBlurEvent) => {
      if (selectedIndex === undefined) return
      const next = event?.relatedTarget ?? event?.nativeEvent?.relatedTarget ?? null
      if (next && itemRefs.current.includes(next as Focusable)) return
      setFocusedIndex(selectedIndex)
    },
    [selectedIndex]
  )

  // Get props for an item
  const getItemProps = useCallback(
    (index: number): RovingItemProps => {
      const isFocused = index === focusedIndex
      const disabled = isDisabled(index)

      if (Platform.OS !== 'web') {
        return {
          tabIndex: 0,
          'data-focused': isFocused,
        }
      }

      return {
        tabIndex: index === tabStopIndex ? 0 : -1,
        onKeyDown: handleKeyDown,
        onFocus: () => {
          if (!disabled) {
            setFocusedIndex(index)
          }
        },
        onBlur: handleBlur,
        ref: getRef(index),
        'data-focused': isFocused,
      }
    },
    [focusedIndex, tabStopIndex, isDisabled, handleKeyDown, handleBlur, getRef]
  )

  // Auto-focus on mount - uses ref to track if already focused
  const hasAutoFocused = useRef(false)
  useEffect(() => {
    if (autoFocus && Platform.OS === 'web' && !hasAutoFocused.current) {
      hasAutoFocused.current = true
      itemRefs.current[focusedIndex]?.focus?.()
    }
  }, [autoFocus, focusedIndex])

  return {
    focusedIndex,
    setFocusedIndex,
    getItemProps,
    focusNext,
    focusPrevious,
    focusFirst,
    focusLast,
  }
}
