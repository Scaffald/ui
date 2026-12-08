/**
 * useListboxNavigation — the combobox/listbox wiring for an input with a menu.
 *
 * Spread `inputProps` on the input (role, aria-expanded, aria-controls,
 * aria-activedescendant, and an `onKeyPress` handling ArrowUp / ArrowDown /
 * Enter / Escape), `listboxProps` on the AnchoredOverlay, and
 * `getOptionProps(index)` on each row. If the input already has an
 * `onKeyPress`, call `handleKeyPress` from it instead.
 *
 * A menu or select whose list holds focus itself (no text input) uses the same
 * hook: pass `listKeys` so Home, End and Space act on the list, and
 * `getItemLabel` for type-ahead, then call `handleKeyPress` from the list's
 * `onKeyDown`. `Dropdown` does this.
 */

import { useCallback, useRef, useState } from 'react'

/** A pause this long between keystrokes starts a new type-ahead search. */
const TYPEAHEAD_RESET_MS = 700

export interface UseListboxNavigationOptions {
  /** DOM id of the listbox; option ids are derived from it. */
  id: string
  /** Number of selectable rows currently shown. */
  itemCount: number
  open: boolean
  /** Enter on a highlighted row. */
  onSelectIndex: (index: number) => void
  /** Escape. */
  onClose?: () => void
  /** ArrowDown while closed. */
  onOpen?: () => void
  /**
   * Focus is on the list itself, not in a text input: Home and End jump to the
   * first and last row, and Space chooses like Enter. Off by default, because
   * in a combobox those keys belong to the input's text.
   */
  listKeys?: boolean
  /**
   * The text of row `index`. Enables type-ahead: typing moves the highlight to
   * the next row that starts with what was typed.
   */
  getItemLabel?: (index: number) => string
}

interface KeyModifiers {
  key?: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
}

interface KeyLike extends KeyModifiers {
  nativeEvent?: KeyModifiers
  preventDefault?: () => void
}

export interface ListboxInputProps {
  role: 'combobox'
  'aria-autocomplete': 'list'
  'aria-expanded': boolean
  'aria-controls': string
  'aria-activedescendant'?: string
  onKeyPress: (event: KeyLike) => void
}

export interface ListboxOptionProps {
  id: string
  role: 'option'
  'aria-selected': boolean
}

export function getListboxOptionId(listboxId: string, index: number): string {
  return `${listboxId}-option-${index}`
}

export function useListboxNavigation({
  id,
  itemCount,
  open,
  onSelectIndex,
  onClose,
  onOpen,
  listKeys = false,
  getItemLabel,
}: UseListboxNavigationOptions) {
  const [activeIndex, setActiveIndex] = useState(-1)
  const typeahead = useRef({ buffer: '', at: 0 })

  // A new result set or a closed menu drops the highlight (reset during
  // render, React's pattern for state derived from props).
  const resetKey = `${open}:${itemCount}`
  const [lastResetKey, setLastResetKey] = useState(resetKey)
  if (lastResetKey !== resetKey) {
    setLastResetKey(resetKey)
    setActiveIndex(-1)
  }

  const handleKeyPress = useCallback(
    (event: KeyLike) => {
      const key = event?.nativeEvent?.key ?? event?.key
      switch (key) {
        case 'ArrowDown':
          event.preventDefault?.()
          if (!open) {
            onOpen?.()
            return
          }
          if (itemCount > 0) setActiveIndex((i) => (i + 1) % itemCount)
          return
        case 'ArrowUp':
          event.preventDefault?.()
          if (open && itemCount > 0) setActiveIndex((i) => (i <= 0 ? itemCount - 1 : i - 1))
          return
        case 'Home':
        case 'End':
          if (!listKeys || !open || itemCount === 0) return
          event.preventDefault?.()
          setActiveIndex(key === 'Home' ? 0 : itemCount - 1)
          return
        case ' ':
          // Mid-word, a space is part of what is being typed ("New York").
          if (
            getItemLabel &&
            typeahead.current.buffer !== '' &&
            Date.now() - typeahead.current.at <= TYPEAHEAD_RESET_MS
          ) {
            break
          }
          if (!listKeys) return
          if (open && activeIndex >= 0 && activeIndex < itemCount) {
            event.preventDefault?.()
            onSelectIndex(activeIndex)
          }
          return
        case 'Enter':
          if (open && activeIndex >= 0 && activeIndex < itemCount) {
            event.preventDefault?.()
            onSelectIndex(activeIndex)
          }
          return
        case 'Escape':
          if (open) {
            event.preventDefault?.()
            onClose?.()
          }
          return
        default:
          break
      }

      // Type-ahead: a printable key, no modifier held.
      if (!getItemLabel || !open || itemCount === 0 || !key || key.length !== 1) return
      const modifiers = event?.nativeEvent ?? event
      if (modifiers?.ctrlKey || modifiers?.metaKey || modifiers?.altKey) return
      event.preventDefault?.()
      const now = Date.now()
      const fresh = now - typeahead.current.at > TYPEAHEAD_RESET_MS
      const buffer = (fresh ? '' : typeahead.current.buffer) + key.toLowerCase()
      typeahead.current = { buffer, at: now }
      // One letter, or the same letter repeated, steps through the rows that
      // start with it; a longer run narrows from the current row.
      const repeated = buffer.split('').every((char) => char === buffer[0])
      const term = repeated ? buffer[0] : buffer
      const start = repeated ? activeIndex + 1 : Math.max(activeIndex, 0)
      for (let step = 0; step < itemCount; step++) {
        const index = (start + step + itemCount) % itemCount
        if (getItemLabel(index).trim().toLowerCase().startsWith(term)) {
          setActiveIndex(index)
          return
        }
      }
    },
    [open, itemCount, activeIndex, onSelectIndex, onClose, onOpen, listKeys, getItemLabel],
  )

  const inputProps: ListboxInputProps = {
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-expanded': open,
    'aria-controls': id,
    'aria-activedescendant':
      open && activeIndex >= 0 ? getListboxOptionId(id, activeIndex) : undefined,
    onKeyPress: handleKeyPress,
  }

  const listboxProps = { id, role: 'listbox' as const }

  const getOptionProps = useCallback(
    (index: number, selected?: boolean): ListboxOptionProps => ({
      id: getListboxOptionId(id, index),
      role: 'option',
      'aria-selected': selected ?? index === activeIndex,
    }),
    [id, activeIndex],
  )

  return {
    activeIndex,
    setActiveIndex,
    handleKeyPress,
    inputProps,
    listboxProps,
    getOptionProps,
  }
}
