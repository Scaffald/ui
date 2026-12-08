/**
 * useFocusTrap hook
 * Traps keyboard focus within a container element
 *
 * Essential for modal dialogs, sheets, and other overlay components
 * to meet WCAG 2.1 AAA requirements for keyboard accessibility.
 *
 * @example
 * ```tsx
 * import { useFocusTrap } from '@scaffald/ui'
 *
 * function Modal({ visible, onClose, children }) {
 *   const containerRef = useRef<View>(null)
 *   const { activate, deactivate } = useFocusTrap(containerRef, {
 *     enabled: visible,
 *     escapeDeactivates: true,
 *     onDeactivate: onClose,
 *   })
 *
 *   return (
 *     <View ref={containerRef}>
 *       {children}
 *     </View>
 *   )
 * }
 * ```
 */

import { useEffect, useCallback, useRef } from 'react'
import { Platform } from 'react-native'
import type { FocusTrapConfig } from './types'
import { pushEscapeLayer } from './escapeLayers'

// Focusable element selectors for web
const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ')

export interface UseFocusTrapReturn {
  /** Manually activate the trap */
  activate: () => void
  /** Manually deactivate the trap */
  deactivate: () => void
  /** Whether the trap is currently active */
  isActive: boolean
}

/**
 * Get all focusable elements within a container (web only)
 */
function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const elements = container.querySelectorAll(FOCUSABLE_SELECTORS)
  return Array.from(elements) as HTMLElement[]
}

/** Focus without scrolling: an overlay is often still animating into place. */
function focusQuietly(element: { focus?: (options?: { preventScroll?: boolean }) => void } | null) {
  element?.focus?.({ preventScroll: true })
}

/**
 * Hook for trapping focus within a container
 *
 * `Modal`, `Sheet` and `Popover` share this: focus moves in when the trap is
 * enabled, Tab and Shift+Tab stay inside, and focus goes back to where it was
 * when the trap is disabled or unmounts.
 *
 * Initial focus is `initialFocus` if given, else the first focusable element
 * inside, else the container itself (which needs `tabIndex={-1}` to take it).
 * A field inside that focused itself on mount (`autoFocus`) keeps the focus.
 */
export function useFocusTrap<T extends { focus?: () => void } | null>(
  containerRef: React.RefObject<T>,
  config: FocusTrapConfig = {}
): UseFocusTrapReturn {
  const {
    enabled = true,
    initialFocus,
    returnFocus = true,
    escapeDeactivates = true,
    clickOutsideDeactivates = false,
    onActivate,
    onDeactivate,
  } = config

  const isActiveRef = useRef(false)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  // Where focus was as the overlay began to open, read during the render that
  // turns the trap on (Scaffald/SaaS#1578). `activate` runs in an effect, and
  // by then a field inside with `autoFocus` has already taken focus: reading
  // `document.activeElement` there stored that field as the place to go back
  // to, and closing dropped focus on <body>.
  const wasEnabledRef = useRef(false)
  const focusBeforeOpenRef = useRef<HTMLElement | null>(null)
  if (enabled !== wasEnabledRef.current) {
    wasEnabledRef.current = enabled
    if (enabled && Platform.OS === 'web' && typeof document !== 'undefined') {
      focusBeforeOpenRef.current = document.activeElement as HTMLElement | null
    }
  }

  // Activate the trap
  const activate = useCallback(() => {
    if (isActiveRef.current) return
    isActiveRef.current = true

    // Web-only implementation
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const container = containerRef.current as unknown as HTMLElement
      const focused = document.activeElement as HTMLElement | null
      const alreadyInside =
        container != null &&
        focused != null &&
        focused !== container &&
        container.contains?.(focused) === true

      // Store the element to go back to. Never one inside the overlay: it will
      // be gone when the overlay closes. A field that focused itself on mount
      // is inside, so fall back to what had focus before the overlay opened.
      const before = focusBeforeOpenRef.current
      const beforeIsOutside =
        before != null && before.isConnected !== false && !container?.contains?.(before)
      previousFocusRef.current = alreadyInside ? (beforeIsOutside ? before : null) : focused
      focusBeforeOpenRef.current = null

      // Focus initial element or first focusable
      if (container && !alreadyInside) {
        try {
          if (initialFocus?.current) {
            focusQuietly(initialFocus.current)
          } else {
            const focusables = getFocusableElements(container)
            // Nothing focusable inside (a sheet of plain text): the container
            // takes focus, so the keyboard and the screen reader are still in
            // the overlay rather than on the page behind it.
            focusQuietly(focusables.length > 0 ? focusables[0] : container)
          }
        } catch (error) {
          // Silently fail if focus can't be set - modal content might not be ready yet
          if (process.env.NODE_ENV === 'development') {
            console.warn('[useFocusTrap] Failed to set initial focus:', error)
          }
        }
      }
    }

    onActivate?.()
  }, [containerRef, initialFocus, onActivate])

  // Deactivate the trap
  const deactivate = useCallback(() => {
    if (!isActiveRef.current) return
    isActiveRef.current = false

    // Return focus to previous element
    if (Platform.OS === 'web' && returnFocus && previousFocusRef.current) {
      if (typeof returnFocus === 'boolean') {
        previousFocusRef.current?.focus?.()
      } else if (returnFocus.current) {
        returnFocus.current.focus()
      }
    }

    onDeactivate?.()
  }, [returnFocus, onDeactivate])

  // Handle keyboard navigation
  useEffect(() => {
    if (!enabled || Platform.OS !== 'web' || typeof document === 'undefined') {
      return
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (!isActiveRef.current) return

      const container = containerRef.current as unknown as HTMLElement
      if (!container) return

      // Handle Escape key
      if (event.key === 'Escape' && escapeDeactivates) {
        event.preventDefault()
        deactivate()
      }
    }

    const handleTab = (event: KeyboardEvent) => {
      if (!isActiveRef.current) return

      const container = containerRef.current as unknown as HTMLElement
      if (!container) return

      // Handle Tab key for focus trapping
      if (event.key === 'Tab') {
        const focusables = getFocusableElements(container)
        const activeElement = document.activeElement

        if (focusables.length === 0) {
          // Nowhere to go inside; stay on the container rather than leave.
          if (activeElement === container) event.preventDefault()
          return
        }

        const firstElement = focusables[0]
        const lastElement = focusables[focusables.length - 1]

        if (activeElement === container) {
          // Focus is on the container itself (initial focus): step inside.
          event.preventDefault()
          ;(event.shiftKey ? lastElement : firstElement).focus()
          return
        }

        if (event.shiftKey) {
          // Shift+Tab: if on first element, go to last
          if (activeElement === firstElement) {
            event.preventDefault()
            lastElement.focus()
          }
        } else {
          // Tab: if on last element, go to first
          if (activeElement === lastElement) {
            event.preventDefault()
            firstElement.focus()
          }
        }
      }
    }

    const handleClick = (event: MouseEvent) => {
      if (!isActiveRef.current || !clickOutsideDeactivates) return

      const container = containerRef.current as unknown as HTMLElement
      if (!container) return

      // Check if click was outside the container
      if (!container.contains(event.target as Node)) {
        deactivate()
      }
    }

    // Tab is caught on the way down. React Native Web's TextInput stops its
    // keydown from bubbling, so a bubble-phase listener never saw Tab pressed
    // in a text field and focus walked out of the trap from there. Escape
    // goes through the shared layer stack for the same reason, and so that
    // an inner layer (an open menu) takes it first (Scaffald/SaaS#1581).
    document.addEventListener('keydown', handleTab, true)
    const popEscapeLayer = escapeDeactivates ? pushEscapeLayer(handleEscape) : undefined
    if (clickOutsideDeactivates) {
      document.addEventListener('click', handleClick, true)
    }

    return () => {
      document.removeEventListener('keydown', handleTab, true)
      popEscapeLayer?.()
      if (clickOutsideDeactivates) {
        document.removeEventListener('click', handleClick, true)
      }
    }
  }, [enabled, escapeDeactivates, clickOutsideDeactivates, containerRef, deactivate])

  // Store latest deactivate in a ref so cleanup never triggers stale onDeactivate
  const deactivateRef = useRef(deactivate)
  deactivateRef.current = deactivate

  // Activate/deactivate based on enabled prop
  // Only re-run when `enabled` changes — not when callback refs change —
  // so that dependency-driven cleanup doesn't call onDeactivate and close the modal.
  useEffect(() => {
    if (enabled) {
      activate()
    } else {
      deactivateRef.current()
    }

    return () => {
      if (isActiveRef.current) {
        // On unmount or when enabled flips to false, clean up the trap
        // but do NOT call onDeactivate — the consumer handles close logic separately
        isActiveRef.current = false
        if (Platform.OS === 'web' && returnFocus && previousFocusRef.current) {
          if (typeof returnFocus === 'boolean') {
            previousFocusRef.current?.focus?.()
          } else if (returnFocus.current) {
            returnFocus.current.focus()
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, activate, returnFocus])

  return {
    activate,
    deactivate,
    isActive: isActiveRef.current,
  }
}
