/**
 * Dropdown Menu component
 * Menu panel with positioning logic
 * Mapped from Figma Forsured Design System
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  View,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native'
import type { DropdownMenuProps } from './Dropdown.types'
import { getDropdownStyles } from './Dropdown.styles'
import { spacing } from '../../tokens/spacing'
import { useThemeContext } from '../../theme'
import { pushEscapeLayer } from '../../accessibility/escapeLayers'
import { useListboxNavigation } from '../AnchoredOverlay/useListboxNavigation'
import { DropdownMenuContext, type DropdownMenuContextValue } from './DropdownMenuContext'

const isWeb = Platform.OS === 'web'

/** The rows the keyboard moves through, whatever they are nested in. */
const ROW_SELECTOR =
  '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"]'

/** Enabled rows in document order. Disabled rows are stepped over. */
function readRows(menu: HTMLElement | null): HTMLElement[] {
  if (!menu?.querySelectorAll) return []
  return (Array.from(menu.querySelectorAll(ROW_SELECTOR)) as HTMLElement[]).filter(
    (row) => row.getAttribute('aria-disabled') !== 'true'
  )
}

const sameRows = (a: HTMLElement[], b: HTMLElement[]) =>
  a.length === b.length && a.every((row, index) => row === b[index])

/** Room kept between the menu and the window edge. */
const MENU_EDGE_MARGIN = spacing[16]
/** Never squeeze a menu below this, even on a short window. */
const MENU_MIN_HEIGHT = 160

/**
 * The tallest the menu panel may be where it is placed: from its top to the
 * window's bottom when it opens downward, or up to the trigger when it opens
 * upward (anchored by `bottom` on web, by a `top` placed above the trigger
 * on native).
 */
export function menuMaxHeight(
  position: Record<string, number | string>,
  layout: { y: number } | null | undefined,
  windowHeight: number
): number {
  const { top, bottom } = position
  let room: number
  if (typeof bottom === 'number') {
    room = windowHeight - bottom - MENU_EDGE_MARGIN
  } else if (typeof top === 'number' && layout && top < layout.y) {
    room = layout.y - top
  } else {
    room = windowHeight - (typeof top === 'number' ? top : 0) - MENU_EDGE_MARGIN
  }
  return Math.max(MENU_MIN_HEIGHT, room)
}

/** Open menus, oldest first. Only the newest one answers the keyboard. */
const openMenus: object[] = []

/**
 * The keyup that follows a key the menu acted on must not reach anything
 * else. By then the menu is usually gone and the layer under it is active
 * again: react-native-web's Modal closes on Escape *keyup*, so without this a
 * single Escape closed the select and then the Popover or Sheet around it.
 */
function swallowNextKeyUp(key: string) {
  if (typeof document === 'undefined') return
  const onKeyUp = (event: KeyboardEvent) => {
    document.removeEventListener('keyup', onKeyUp, true)
    if (event.key === key) event.stopPropagation()
  }
  document.addEventListener('keyup', onKeyUp, true)
}

const isTextEntry = (el: HTMLElement) =>
  el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable === true

export function DropdownMenu({
  children,
  position,
  visible,
  triggerLayout,
  onDismiss,
  style,
  matchTriggerWidth = false,
  id,
  'aria-labelledby': labelledBy,
  role = 'menu',
}: DropdownMenuProps) {
  const { theme, tokens } = useThemeContext()
  const styles = getDropdownStyles(theme, tokens)
  const [calculatedLayout, setCalculatedLayout] = useState(triggerLayout)

  // --- Keyboard (web, Scaffald/SaaS#1546) ---------------------------------
  // The menu itself takes focus when it opens and the highlight moves with
  // aria-activedescendant, the same model (and the same hook) as SearchSelect:
  // Up/Down step through the rows and wrap, Home/End jump, typing finds a row
  // by its first letters, Enter or Space choose, Escape and Tab close. Rows are
  // read from the DOM, so they can sit in sections or any wrapper, and a
  // choice is the row's own press.
  const menuRef = useRef<View>(null)
  const { height: windowHeight } = useWindowDimensions()
  const [rows, setRows] = useState<HTMLElement[]>([])
  const focusMenu = useCallback(() => {
    ;(menuRef.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true })
  }, [])

  // No dependency list on purpose: the children decide the rows, so they are
  // read again after every render.
  useEffect(() => {
    if (!isWeb || !visible) return
    const next = readRows(menuRef.current as unknown as HTMLElement | null)
    setRows((current) => (sameRows(current, next) ? current : next))
  })

  const getItemLabel = useCallback((index: number) => rows[index]?.textContent ?? '', [rows])
  const onSelectIndex = useCallback((index: number) => rows[index]?.click(), [rows])
  const { activeIndex, setActiveIndex, handleKeyPress } = useListboxNavigation({
    id: id ?? 'dropdown-menu',
    itemCount: rows.length,
    open: visible,
    onSelectIndex,
    onClose: onDismiss,
    listKeys: true,
    getItemLabel,
  })

  // Focus moves into the menu when it opens. If a Modal's trap moves it (see
  // the keyboard listener below), `onShow` and the backdrop's `onFocus` put it
  // back: aria-activedescendant only speaks while the menu has focus.
  useEffect(() => {
    if (!isWeb || !visible) return
    focusMenu()
  }, [visible, focusMenu])

  // A select opens on its current value; a menu with nothing chosen opens
  // with no row lit, and the first ArrowDown lands on the first row.
  useEffect(() => {
    if (!visible || rows.length === 0) return
    const chosen = rows.findIndex(
      (row) =>
        row.getAttribute('aria-selected') === 'true' || row.getAttribute('aria-checked') === 'true'
    )
    if (chosen >= 0) setActiveIndex(chosen)
  }, [visible, rows, setActiveIndex])

  const activeRow = activeIndex >= 0 ? rows[activeIndex] : undefined
  const activeId = activeRow?.id || null
  useEffect(() => {
    activeRow?.scrollIntoView?.({ block: 'nearest' })
  }, [activeRow])

  // While it is open the menu owns the keyboard, wherever focus happens to
  // be. It listens on the document, on the way down, rather than on itself,
  // for two reasons found in a real browser:
  //
  // - Focus is not reliably on the menu. Each react-native-web Modal has its
  //   own focus trap, live only once its fade has ended. A select opened
  //   inside a Popover has its focus pulled back by the Popover's trap for
  //   that long, and is then handed the first thing in its own Modal that
  //   will take focus. (Focus is put back on the menu below; the keys must
  //   not depend on it.)
  // - The layer underneath (Popover, Sheet, Modal) listens for Escape on the
  //   document too. Taking the key here, first, is what makes one Escape
  //   close one layer.
  const latest = useRef({ handleKeyPress, onDismiss })
  latest.current = { handleKeyPress, onDismiss }
  useEffect(() => {
    if (!isWeb || !visible || typeof document === 'undefined') return
    const token = {}
    openMenus.push(token)

    const onKeyDown = (event: KeyboardEvent) => {
      if (openMenus[openMenus.length - 1] !== token) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const menu = menuRef.current as unknown as HTMLElement | null
      const target = event.target as HTMLElement | null
      // A control inside a row (a switch, a field) keeps its own keys.
      if (menu && target && target !== menu && menu.contains(target)) {
        const isRow = target.matches?.(ROW_SELECTOR) ?? false
        if (isTextEntry(target)) return
        if (!isRow && (event.key === 'Enter' || event.key === ' ')) return
      }

      if (event.key === 'Tab') {
        // A menu is one stop: Tab leaves it, and focus goes back to the trigger.
        event.preventDefault()
        event.stopPropagation()
        latest.current.onDismiss?.()
        return
      }
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        swallowNextKeyUp(event.key)
      }
      latest.current.handleKeyPress(event)
      event.stopPropagation()
    }

    document.addEventListener('keydown', onKeyDown, true)
    // The menu handles Escape itself, above; this keeps the Popover, Sheet
    // or Modal beneath from closing on the same key press.
    const popEscapeLayer = pushEscapeLayer(null)
    return () => {
      popEscapeLayer()
      document.removeEventListener('keydown', onKeyDown, true)
      const index = openMenus.indexOf(token)
      if (index >= 0) openMenus.splice(index, 1)
    }
  }, [visible])

  const setActiveId = useCallback(
    (rowId: string) => {
      const index = rows.findIndex((row) => row.id === rowId)
      if (index >= 0) setActiveIndex(index)
    },
    [rows, setActiveIndex]
  )
  const menuContext = useMemo<DropdownMenuContextValue | null>(
    () => (isWeb ? { role, activeId, setActiveId } : null),
    [role, activeId, setActiveId]
  )

  // Update calculated layout when triggerLayout changes
  useEffect(() => {
    if (visible && triggerLayout) {
      setCalculatedLayout(triggerLayout)
    }
  }, [visible, triggerLayout])

  // Calculate menu position based on trigger layout and position prop
  const getMenuPosition = () => {
    const menuWidth = 246 // Fixed width from styles
    const gap = spacing[4] // the menu sits just off the trigger, not floating away from it
    const estimatedMenuHeight = 200 // Estimate for top positioning

    const positionStyle: Record<string, number | string> = {
      position: 'absolute' as const,
      zIndex: 9999,
      elevation: 9999, // Android
    }

    const layout = calculatedLayout || triggerLayout
    if (!layout) {
      // Fallback positioning if layout not available - position relative to viewport
      positionStyle.top = 100
      positionStyle.left = 100
      return positionStyle
    }

    const { x, y, width, height } = layout

    // On web, Modal coordinates are relative to the viewport (0,0 at top-left)
    // measureInWindow also gives viewport coordinates, so they should match
    // Ensure we're calculating from the button's bottom edge for bottom positions

    switch (position) {
      case 'bottom-right': {
        // Menu appears BELOW the button, right-aligned
        // top = button's bottom edge (y + height) + gap
        const bottomRightTop = y + height + gap
        // Ensure menu is below button (top should be greater than button bottom)
        if (bottomRightTop > y) {
          positionStyle.top = bottomRightTop
        } else {
          // Fallback: position below with minimum gap
          positionStyle.top = y + height + spacing[8]
        }

        if (Platform.OS === 'web') {
          // Right edge aligned: window width - (button left + button width)
          const rightPos = typeof window !== 'undefined' ? window.innerWidth - (x + width) : 0
          positionStyle.right = Math.max(0, rightPos)
          delete positionStyle.left
        } else {
          // Calculate left position: button left + button width - menu width
          positionStyle.left = Math.max(0, x + width - menuWidth)
          delete positionStyle.right
        }
        delete positionStyle.bottom
        break
      }
      case 'bottom-left': {
        // Menu appears BELOW the button, left-aligned
        // top = button's bottom edge (y + height) + gap
        const bottomLeftTop = y + height + gap
        // Ensure menu is below button (top should be greater than button bottom)
        if (bottomLeftTop > y) {
          positionStyle.top = bottomLeftTop
        } else {
          // Fallback: position below with minimum gap
          positionStyle.top = y + height + spacing[8]
        }
        // Left edge aligned with button's left edge
        positionStyle.left = Math.max(0, x)
        delete positionStyle.right
        delete positionStyle.bottom
        break
      }
      case 'top-right':
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') {
            positionStyle.bottom = window.innerHeight - y + gap
            positionStyle.right = window.innerWidth - (x + width)
          }
          delete positionStyle.top
          delete positionStyle.left
        } else {
          positionStyle.top = Math.max(0, y - estimatedMenuHeight - gap)
          positionStyle.left = Math.max(0, x + width - menuWidth)
          delete positionStyle.right
          delete positionStyle.bottom
        }
        break
      case 'top-left':
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') {
            positionStyle.bottom = window.innerHeight - y + gap
          }
          positionStyle.left = x
          delete positionStyle.top
          delete positionStyle.right
        } else {
          positionStyle.top = Math.max(0, y - estimatedMenuHeight - gap)
          positionStyle.left = Math.max(0, x)
          delete positionStyle.right
          delete positionStyle.bottom
        }
        break
    }

    return positionStyle
  }

  if (!visible) {
    return null
  }

  const menuPosition = getMenuPosition()
  const layout = calculatedLayout || triggerLayout
  // A long list (50 US states) must scroll inside the menu rather than run
  // off the screen: on iPad, ResponsiveSelect draws this menu, not the phone
  // sheet, and App Review could not reach most states (Scaffald/SaaS#1586).
  const maxMenuHeight = menuMaxHeight(menuPosition, layout, windowHeight)
  const widthStyle =
    matchTriggerWidth && layout ? { width: Math.max(layout.width, 160) } : undefined

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      onShow={isWeb ? focusMenu : undefined}
      statusBarTranslucent
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onDismiss}
        // The backdrop is for the pointer; it is not a keyboard stop. It is
        // still the first thing in the Modal that accepts focus(), which is
        // where react-native-web's trap puts it: pass that on to the menu.
        {...(isWeb && {
          tabIndex: -1 as const,
          onFocus: (event: { target: unknown; currentTarget: unknown }) => {
            if (event.target === event.currentTarget) focusMenu()
          },
        })}
      >
        <View
          ref={menuRef}
          style={[
            styles.menu,
            menuPosition,
            widthStyle,
            style,
            // Focus is on the menu; the lit row shows where the keyboard is.
            isWeb && ({ outlineStyle: 'none' } as unknown as ViewStyle),
          ]}
          accessibilityRole="menu"
          {...(isWeb &&
            ({
              role,
              id,
              tabIndex: -1,
              'aria-labelledby': labelledBy,
              'aria-activedescendant': activeId ?? undefined,
            } as object))}
          onStartShouldSetResponder={() => true}
          onTouchEnd={(e) => {
            // Prevent touch events from bubbling to dismiss handler
            e.stopPropagation()
          }}
        >
          <DropdownMenuContext.Provider value={menuContext}>
            <ScrollView
              style={{ maxHeight: maxMenuHeight }}
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              nestedScrollEnabled
              testID="dropdown-menu-scroll"
            >
              {children}
            </ScrollView>
          </DropdownMenuContext.Provider>
        </View>
      </Pressable>
    </Modal>
  )
}
