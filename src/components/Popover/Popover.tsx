/**
 * Popover component
 * Floating container for interactive content
 *
 * @example
 * ```tsx
 * import { Popover, PopoverHeader, PopoverContent, PopoverFooter } from '@scaffald/ui'
 *
 * <Popover
 *   placement="bottom"
 *   content={
 *     <>
 *       <PopoverHeader title="Settings" />
 *       <PopoverContent>
 *         <Text>Popover content here</Text>
 *       </PopoverContent>
 *       <PopoverFooter>
 *         <Button size="sm">Save</Button>
 *       </PopoverFooter>
 *     </>
 *   }
 * >
 *   <Button>Open Popover</Button>
 * </Popover>
 * ```
 */

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  cloneElement,
  isValidElement,
  createContext,
  useContext,
} from 'react'
import {
  View,
  Pressable,
  Modal,
  Platform,
  StyleSheet,
} from 'react-native'
import type { LayoutChangeEvent, ViewStyle } from 'react-native'
import type {
  PopoverProps,
  PopoverHeaderProps,
  PopoverContentProps,
  PopoverFooterProps,
  PopoverPlacement,
  TriggerLayout,
} from './Popover.types'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { useFocusTrap } from '../../accessibility/useFocusTrap'
import { pushEscapeLayer } from '../../accessibility/escapeLayers'
import { useDialogName, useDialogTitleId } from '../../accessibility/useDialogName'
import { getSurfaceFill, getSurfaceHairline } from '../Card/surface'
import { H4 } from '../Typography'
import { Button } from '../Button'
import { useModalHostRef } from '../../accessibility/modalHost'
import {
  getPopoverStyles,
  getPopoverHeaderStyles,
  getPopoverContentStyles,
  getPopoverFooterStyles,
} from './Popover.styles'

// ============================================================================
// Context
// ============================================================================

interface PopoverContextValue {
  onClose: () => void
  /** The id `PopoverHeader` gives its title, so the dialog can be named by it. */
  titleId: string
  /** Called by `PopoverHeader` while it renders a title; returns its unregister. */
  registerTitle: () => () => void
}

const PopoverContext = createContext<PopoverContextValue | null>(null)

function usePopoverContext() {
  return useContext(PopoverContext)
}

// ============================================================================
// Position Calculation
// ============================================================================

interface Position {
  top: number
  left: number
  arrowLeft?: number
  arrowTop?: number
}

/** Exported for its test; not part of the package's public API. */
export function calculatePosition(
  triggerLayout: TriggerLayout,
  popoverSize: { width: number; height: number },
  placement: PopoverPlacement,
  offset: number,
  showArrow: boolean,
  // The live window, not a module constant: a constant is read once at import
  // and keeps the old size after a resize or a rotation (Scaffald/SaaS#1549).
  windowSize: { width: number; height: number }
): Position {
  const arrowSize = showArrow ? 8 : 0
  const totalOffset = offset + arrowSize

  let top = 0
  let left = 0
  let arrowLeft: number | undefined
  let arrowTop: number | undefined

  // Calculate base position
  switch (placement) {
    case 'top':
    case 'top-start':
    case 'top-end':
      top = triggerLayout.pageY - popoverSize.height - totalOffset
      break
    case 'bottom':
    case 'bottom-start':
    case 'bottom-end':
      top = triggerLayout.pageY + triggerLayout.height + totalOffset
      break
    case 'left':
    case 'left-start':
    case 'left-end':
      left = triggerLayout.pageX - popoverSize.width - totalOffset
      break
    case 'right':
    case 'right-start':
    case 'right-end':
      left = triggerLayout.pageX + triggerLayout.width + totalOffset
      break
  }

  // Calculate horizontal alignment
  switch (placement) {
    case 'top':
    case 'bottom':
      left = triggerLayout.pageX + (triggerLayout.width - popoverSize.width) / 2
      arrowLeft = popoverSize.width / 2 - arrowSize
      break
    case 'top-start':
    case 'bottom-start':
      left = triggerLayout.pageX
      arrowLeft = Math.min(triggerLayout.width / 2, 24)
      break
    case 'top-end':
    case 'bottom-end':
      left = triggerLayout.pageX + triggerLayout.width - popoverSize.width
      arrowLeft = popoverSize.width - Math.min(triggerLayout.width / 2, 24) - arrowSize * 2
      break
    case 'left':
    case 'right':
      top = triggerLayout.pageY + (triggerLayout.height - popoverSize.height) / 2
      arrowTop = popoverSize.height / 2 - arrowSize
      break
    case 'left-start':
    case 'right-start':
      top = triggerLayout.pageY
      arrowTop = Math.min(triggerLayout.height / 2, 16)
      break
    case 'left-end':
    case 'right-end':
      top = triggerLayout.pageY + triggerLayout.height - popoverSize.height
      arrowTop = popoverSize.height - Math.min(triggerLayout.height / 2, 16) - arrowSize * 2
      break
  }

  // Clamp to screen bounds
  const padding = 8
  const wantedLeft = left
  const wantedTop = top
  left = Math.max(padding, Math.min(left, windowSize.width - popoverSize.width - padding))
  top = Math.max(padding, Math.min(top, windowSize.height - popoverSize.height - padding))

  // The clamp moves the panel, not the trigger: carry the arrow back by the
  // same distance so it still points at what opened it. On a phone a centred
  // panel under a left-hand button slid right and left its arrow pointing at
  // nothing (Scaffald/SaaS#1638). Kept clear of the rounded corners.
  const corner = 12
  if (arrowLeft !== undefined && left !== wantedLeft) {
    const max = popoverSize.width - corner - arrowSize * 2
    arrowLeft = Math.max(corner, Math.min(arrowLeft + (wantedLeft - left), max))
  }
  if (arrowTop !== undefined && top !== wantedTop) {
    const max = popoverSize.height - corner - arrowSize * 2
    arrowTop = Math.max(corner, Math.min(arrowTop + (wantedTop - top), max))
  }

  return { top, left, arrowLeft, arrowTop }
}

function getArrowStyleWithColor(placement: PopoverPlacement, position: Position, bgColor: string) {
  const arrowSize = 8
  const transparent = 'rgba(0,0,0,0)'
  const base = {
    position: 'absolute' as const,
    width: 0,
    height: 0,
    borderStyle: 'solid' as const,
  }

  switch (placement) {
    case 'top':
    case 'top-start':
    case 'top-end':
      return {
        ...base,
        bottom: -arrowSize,
        left: position.arrowLeft,
        borderLeftWidth: arrowSize,
        borderRightWidth: arrowSize,
        borderTopWidth: arrowSize,
        borderTopColor: bgColor,
        borderLeftColor: transparent,
        borderRightColor: transparent,
      }
    case 'bottom':
    case 'bottom-start':
    case 'bottom-end':
      return {
        ...base,
        top: -arrowSize,
        left: position.arrowLeft,
        borderLeftWidth: arrowSize,
        borderRightWidth: arrowSize,
        borderBottomWidth: arrowSize,
        borderBottomColor: bgColor,
        borderLeftColor: transparent,
        borderRightColor: transparent,
      }
    case 'left':
    case 'left-start':
    case 'left-end':
      return {
        ...base,
        right: -arrowSize,
        top: position.arrowTop,
        borderTopWidth: arrowSize,
        borderBottomWidth: arrowSize,
        borderLeftWidth: arrowSize,
        borderLeftColor: bgColor,
        borderTopColor: transparent,
        borderBottomColor: transparent,
      }
    case 'right':
    case 'right-start':
    case 'right-end':
      return {
        ...base,
        left: -arrowSize,
        top: position.arrowTop,
        borderTopWidth: arrowSize,
        borderBottomWidth: arrowSize,
        borderRightWidth: arrowSize,
        borderRightColor: bgColor,
        borderTopColor: transparent,
        borderBottomColor: transparent,
      }
    default:
      return base
  }
}

/**
 * Move an arrow out by the panel's 1px border (`inset` 0), or keep it 1px
 * further in (`inset` 1) so it covers the border under its base.
 */
function nudgeArrow(
  style: ReturnType<typeof getArrowStyleWithColor>,
  placement: PopoverPlacement,
  inset: 0 | 1,
): ViewStyle {
  const shift = inset === 1 ? 0 : -1
  const s = style as ViewStyle & Record<string, unknown>
  const side = placement.split('-')[0]
  const key = side === 'top' ? 'bottom' : side === 'bottom' ? 'top' : side === 'left' ? 'right' : 'left'
  const current = typeof s[key] === 'number' ? (s[key] as number) : 0
  return { ...s, [key]: current + shift } as ViewStyle
}

// ============================================================================
// Popover Component
// ============================================================================

export function Popover({
  children,
  content,
  placement = 'bottom',
  trigger = 'press',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  closeOnBackdropPress = true,
  closeOnEscapeKey = true,
  showArrow = true,
  offset = 8,
  variant = 'default',
  width,
  maxWidth = 320,
  style,
  contentStyle,
  accessibilityLabel,
  testID,
}: PopoverProps) {
  const { theme, tokens } = useThemeContext()
  const { width: windowWidth, height: windowHeight } = useResponsive()
  const triggerRef = useRef<View>(null)
  const surfaceRef = useRef<View>(null)

  // Controlled/uncontrolled state
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : internalOpen

  // Layout state
  const [triggerLayout, setTriggerLayout] = useState<TriggerLayout | null>(null)
  const [popoverSize, setPopoverSize] = useState({ width: 0, height: 0 })
  const [position, setPosition] = useState<Position>({ top: 0, left: 0 })

  // Handle open/close
  const handleOpen = useCallback(() => {
    if (!isControlled) {
      setInternalOpen(true)
    }
    onOpenChange?.(true)
  }, [isControlled, onOpenChange])

  const handleClose = useCallback(() => {
    if (!isControlled) {
      setInternalOpen(false)
    }
    onOpenChange?.(false)
  }, [isControlled, onOpenChange])

  const dialogName = useDialogName('Popover', accessibilityLabel, isOpen)
  // The surface is the dialog, not react-native-web's Modal wrapper (#1623).
  const hostRef = useModalHostRef()
  const { titleId, registerTitle } = dialogName
  const popoverContext = useMemo<PopoverContextValue>(
    () => ({ onClose: handleClose, titleId, registerTitle }),
    [handleClose, titleId, registerTitle]
  )

  const handleToggle = useCallback(() => {
    if (isOpen) {
      handleClose()
    } else {
      handleOpen()
    }
  }, [isOpen, handleOpen, handleClose])

  // Measure trigger on open
  useEffect(() => {
    if (isOpen && triggerRef.current) {
      triggerRef.current.measureInWindow((x, y, w, h) => {
        setTriggerLayout({
          x: 0,
          y: 0,
          width: w,
          height: h,
          pageX: x,
          pageY: y,
        })
      })
    }
  }, [isOpen])

  // Calculate position when layout changes
  useEffect(() => {
    if (triggerLayout && popoverSize.width > 0) {
      const newPosition = calculatePosition(
        triggerLayout,
        popoverSize,
        placement,
        offset,
        showArrow,
        { width: windowWidth, height: windowHeight }
      )
      setPosition(newPosition)
    }
  }, [triggerLayout, popoverSize, placement, offset, showArrow, windowWidth, windowHeight])

  // Focus (web, Scaffald/SaaS#1546): the same trap Modal uses. Opening moves
  // focus to the first control in the popover (or the popover itself when it
  // has none), Tab and Shift+Tab stay inside, and closing puts focus back on
  // whatever had it, normally the trigger. The popover renders in a Modal over
  // a full-screen backdrop, so it is always modal and always traps.
  useFocusTrap(surfaceRef, {
    enabled: isOpen,
    returnFocus: true,
    escapeDeactivates: false,
  })

  // Handle Escape key (web only)
  useEffect(() => {
    if (!closeOnEscapeKey || !isOpen || Platform.OS !== 'web') {
      return
    }

    // One shared capture-phase listener and a stack of open layers, so the
    // key is seen even when focus is in a text field, and only the topmost
    // layer closes (Scaffald/SaaS#1581).
    return pushEscapeLayer(() => handleClose())
  }, [isOpen, closeOnEscapeKey, handleClose])

  // Handle popover layout
  const handlePopoverLayout = (event: LayoutChangeEvent) => {
    const { width: w, height: h } = event.nativeEvent.layout
    setPopoverSize({ width: w, height: h })
  }

  // Clone trigger with press handlers
  const triggerElement = isValidElement(children)
    ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ref: triggerRef,
        ...(trigger === 'press' && { onPress: handleToggle }),
        ...(trigger === 'longPress' && { onLongPress: handleToggle }),
      })
    : children

  const styles = getPopoverStyles(theme, maxWidth, width, triggerLayout?.width, variant, tokens)
  // The arrow is two triangles: the hairline, then the fill 1px inside it, so
  // the panel's edge runs unbroken round the point.
  const arrowStyle = showArrow
    ? nudgeArrow(getArrowStyleWithColor(placement, position, getSurfaceFill(theme, tokens)), placement, 1)
    : null
  const arrowEdgeStyle = showArrow
    ? nudgeArrow(getArrowStyleWithColor(placement, position, getSurfaceHairline(theme, tokens)), placement, 0)
    : null

  return (
    <>
      <View ref={triggerRef} collapsable={false}>
        {trigger === 'manual' ? children : triggerElement}
      </View>

      {isOpen && (
        <Modal
          ref={hostRef}
          visible={isOpen}
          transparent
          animationType="fade"
          onRequestClose={handleClose}
          testID={testID}
        >
          {/* Backdrop */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeOnBackdropPress ? handleClose : undefined}
            // For the pointer; Escape is the keyboard's way out.
            {...(Platform.OS === 'web' && { tabIndex: -1 as const })}
          />

          {/* Popover */}
          <View
            ref={surfaceRef}
            style={[
              styles.container,
              style,
              {
                top: position.top,
                left: position.left,
              },
              // Takes focus only when it has no control inside; not a control.
              Platform.OS === 'web' && ({ outlineStyle: 'none' } as unknown as ViewStyle),
            ]}
            onLayout={handlePopoverLayout}
            {...(Platform.OS === 'web' && {
              role: 'dialog',
              'aria-modal': 'true',
              tabIndex: -1,
            } as object)}
            {...dialogName.nameProps}
          >
            {/* Arrow */}
            {showArrow && arrowEdgeStyle && <View style={arrowEdgeStyle} />}
            {showArrow && arrowStyle && <View style={arrowStyle} />}

            {/* Content */}
            <PopoverContext.Provider value={popoverContext}>
              <View style={[styles.content, contentStyle]}>{content}</View>
            </PopoverContext.Provider>
          </View>
        </Modal>
      )}
    </>
  )
}

// ============================================================================
// PopoverHeader Component
// ============================================================================

export function PopoverHeader({
  title,
  showCloseButton = false,
  onClose,
  children,
  style,
  testID,
}: PopoverHeaderProps) {
  const { theme, tokens } = useThemeContext()
  const context = usePopoverContext()
  const styles = getPopoverHeaderStyles(theme, tokens)

  const handleClose = onClose || context?.onClose
  // The title names the dialog (Scaffald/SaaS#1579).
  const titleId = useDialogTitleId(context, !children && !!title)

  return (
    <View style={[styles.header, style]} testID={testID}>
      {children ? (
        children
      ) : (
        <View style={styles.headerContent}>
          {title && <H4 nativeID={titleId}>{title}</H4>}
          {showCloseButton && handleClose && (
            <Button
              variant="text"
              size="sm"
              onPress={handleClose}
              accessibilityLabel="Close popover"
            >
              Close
            </Button>
          )}
        </View>
      )}
    </View>
  )
}

// ============================================================================
// PopoverContent Component
// ============================================================================

export function PopoverContent({
  children,
  style,
  testID,
}: PopoverContentProps) {
  const styles = getPopoverContentStyles()

  return (
    <View style={[styles.content, style]} testID={testID}>
      {children}
    </View>
  )
}

// ============================================================================
// PopoverFooter Component
// ============================================================================

export function PopoverFooter({
  children,
  align = 'right',
  style,
  testID,
}: PopoverFooterProps) {
  const { theme, tokens } = useThemeContext()
  const styles = getPopoverFooterStyles(theme, align, tokens)

  return (
    <View style={[styles.footer, style]} testID={testID}>
      {children}
    </View>
  )
}

// Styles are now in Popover.styles.ts
