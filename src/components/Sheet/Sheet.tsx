/**
 * Sheet component
 * Bottom sheet/drawer for mobile-friendly overlays
 *
 * @example
 * ```tsx
 * import { Sheet, SheetHeader, SheetContent, SheetFooter } from '@scaffald/ui'
 *
 * <Sheet visible={isVisible} onClose={() => setIsVisible(false)} height="half">
 *   <SheetHeader title="Sheet Title" onClose={() => setIsVisible(false)} />
 *   <SheetContent>Content here</SheetContent>
 *   <SheetFooter>
 *     <Button onPress={handleAction}>Action</Button>
 *   </SheetFooter>
 * </Sheet>
 * ```
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react'
import {
  View,
  Modal as RNModal,
  Pressable,
  Platform,
  Animated,
  Easing,
  PanResponder,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  type View as RNView,
  type ViewStyle,
} from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import type { SheetProps, SheetHeaderProps, SheetContentProps, SheetFooterProps, SheetHeight } from './Sheet.types'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { useReducedMotion } from '../../animation/useReducedMotion'
import { duration } from '../../tokens/animations'
import { Text, H4 } from '../Typography'
import { Button } from '../Button'
import {
  getSheetStyles,
  getSheetHeaderStyles,
  getSheetContentStyles,
  getSheetFooterStyles,
} from './Sheet.styles'
import { overlayScrollKeyboardProps } from '../../accessibility/overlayScrollKeyboardProps'
import { hitTargetProps } from '../../accessibility/hitTarget'
import { useFocusTrap } from '../../accessibility/useFocusTrap'
import { pushEscapeLayer } from '../../accessibility/escapeLayers'
import { useDialogName, useDialogTitleId } from '../../accessibility/useDialogName'
import { getDialogSurfaceProps, getOverlayKeyboardProps } from '../../accessibility/dialogSurface'
import { useModalHostRef } from '../../accessibility/modalHost'

/** The nav-bar circle buttons are drawn at 30px and take a 44pt touch (#1540). */
const NAV_BUTTON_HIT_TARGET = hitTargetProps(30, 30)

/** Under reduced motion the sheet crossfades in place for this long instead of sliding. */
const REDUCED_MOTION_FADE = duration.faster

/** On web, native driver is not supported; use JS driver to avoid console warning. */
const USE_NATIVE_DRIVER = Platform.OS !== 'web'

// ============================================================================
// Safe area and footer bookkeeping
// ============================================================================

/**
 * The bottom safe-area inset (the home indicator on a notched phone), from the
 * same `react-native-safe-area-context` insets `ToastContainer` and `BottomBar`
 * read. Read from the context rather than `useSafeAreaInsets()` because that
 * hook throws without a `SafeAreaProvider`, and a Sheet has always rendered
 * without one: no provider means no inset, not a crash.
 */
function useBottomInset(): number {
  return useContext(SafeAreaInsetsContext)?.bottom ?? 0
}

/** The top safe-area inset (status bar, Dynamic Island); 0 without a provider. */
function useTopInset(): number {
  return useContext(SafeAreaInsetsContext)?.top ?? 0
}

interface SheetContextValue {
  /** True while a `SheetFooter` is mounted in this sheet. */
  hasFooter: boolean
  /** Called by `SheetFooter` on mount; returns its unregister. */
  registerFooter: () => () => void
  /** Called by `SheetContent` on mount; returns its unregister. */
  registerContent: () => () => void
  /** True when the sheet is as tall as its content (`height="auto"`). */
  autoHeight: boolean
  /** The id `SheetHeader` gives its title, so the dialog can be named by it. */
  titleId: string
  /** Called by `SheetHeader` while it renders a title; returns its unregister. */
  registerTitle: () => () => void
}

/**
 * The lowest part of a sheet clears the home indicator: the footer when there
 * is one, the content when there is not. Without this both would pad and a
 * sheet with a footer would carry the inset twice. A sheet given neither part
 * (bare children) pads its own container, so its last row is not under the bar.
 */
const SheetContext = createContext<SheetContextValue | null>(null)

// ============================================================================
// Height Calculation
// ============================================================================

function getSheetHeight(height: SheetHeight, maxHeight: number, windowHeight: number): number {
  const maxPixels = windowHeight * maxHeight

  if (typeof height === 'number') {
    return Math.min(height, maxPixels)
  }

  switch (height) {
    case 'auto':
      return maxPixels // Will be constrained by content
    case 'quarter':
      return Math.min(windowHeight * 0.25, maxPixels)
    case 'half':
      return Math.min(windowHeight * 0.5, maxPixels)
    case 'three-quarters':
      return Math.min(windowHeight * 0.75, maxPixels)
    case 'full':
      return maxPixels
    default:
      return Math.min(windowHeight * 0.5, maxPixels)
  }
}

// ============================================================================
// Sheet Component
// ============================================================================

export function Sheet({
  visible: controlledVisible,
  defaultVisible = false,
  onClose,
  closeOnBackdropPress = true,
  closeOnEscapeKey = true,
  enableDragToDismiss = true,
  height = 'half',
  maxHeight = 0.9,
  animation = 'slide',
  animationDuration = 300,
  showHandle = true,
  avoidKeyboard = true,
  style,
  children,
  accessibilityLabel,
  testID,
}: SheetProps) {
  const { theme, tokens } = useThemeContext()
  // The live window, from the shared store: a module-level
  // `Dimensions.get('window')` is read once at import and keeps the old height
  // after a resize or a rotation (Scaffald/SaaS#1549).
  const { height: windowHeight } = useResponsive()
  const prefersReducedMotion = useReducedMotion()

  // Controlled/uncontrolled visibility state
  const [internalVisible, setInternalVisible] = useState(defaultVisible)
  const isControlled = controlledVisible !== undefined
  const isVisible = isControlled ? controlledVisible : internalVisible

  // Animation values
  const translateY = useRef(new Animated.Value(windowHeight)).current
  const backdropOpacity = useRef(new Animated.Value(0)).current

  // Calculate sheet height
  const sheetHeight = getSheetHeight(height, maxHeight, windowHeight)

  // Which part of the sheet clears the home indicator (see SheetContext).
  const [footerCount, setFooterCount] = useState(0)
  const registerFooter = useCallback(() => {
    setFooterCount((count) => count + 1)
    return () => setFooterCount((count) => count - 1)
  }, [])
  const [contentCount, setContentCount] = useState(0)
  const registerContent = useCallback(() => {
    setContentCount((count) => count + 1)
    return () => setContentCount((count) => count - 1)
  }, [])
  const dialogName = useDialogName('Sheet', accessibilityLabel, isVisible)
  const { titleId, registerTitle } = dialogName
  const sheetContext = useMemo<SheetContextValue>(
    () => ({
      hasFooter: footerCount > 0,
      registerFooter,
      registerContent,
      autoHeight: height === 'auto',
      titleId,
      registerTitle,
    }),
    [footerCount, registerFooter, registerContent, height, titleId, registerTitle]
  )
  // Bare children, no SheetContent or SheetFooter: the container clears the bar.
  const bottomInset = useBottomInset()
  // Only matters once the keyboard has squeezed the sheet: it stops below the
  // status bar instead of running under it.
  const topInset = useTopInset()
  const containerInset = footerCount === 0 && contentCount === 0 ? bottomInset : 0

  // Handle close
  const handleClose = useCallback(() => {
    // Reduced motion: the sheet fades out where it stands, no slide.
    const closeAnimation = prefersReducedMotion
      ? Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: Math.min(animationDuration, REDUCED_MOTION_FADE),
          useNativeDriver: USE_NATIVE_DRIVER,
        })
      : Animated.parallel([
          Animated.timing(translateY, {
            toValue: windowHeight,
            duration: animationDuration,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(backdropOpacity, {
            toValue: 0,
            duration: animationDuration,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])

    closeAnimation.start(() => {
      if (!isControlled) {
        setInternalVisible(false)
      }
      onClose?.()
    })
  }, [
    isControlled,
    onClose,
    translateY,
    backdropOpacity,
    animationDuration,
    windowHeight,
    prefersReducedMotion,
  ])

  // What the open animation and the pan handler read at the moment they run.
  // Both are set up once (the open effect per open, the responder per mount),
  // so closing over these values would freeze them at their first render: the
  // responder kept the mount-time `enableDragToDismiss`, `sheetHeight` and
  // `handleClose` (Scaffald/SaaS#1549).
  const latest = useRef({
    enableDragToDismiss,
    sheetHeight,
    handleClose,
    windowHeight,
    prefersReducedMotion,
    isVisible,
  })
  latest.current = {
    enableDragToDismiss,
    sheetHeight,
    handleClose,
    windowHeight,
    prefersReducedMotion,
    isVisible,
  }

  // Open animation
  useEffect(() => {
    if (!isVisible) return

    backdropOpacity.setValue(0)

    if (latest.current.prefersReducedMotion) {
      // No slide: the sheet is already in place and fades in with the scrim,
      // so the change of state is still seen.
      translateY.setValue(0)
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: Math.min(animationDuration, REDUCED_MOTION_FADE),
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start()
      return
    }

    translateY.setValue(latest.current.windowHeight)
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: animationDuration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: animationDuration,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start()
  }, [isVisible, translateY, backdropOpacity, animationDuration])

  // `useReducedMotion()` answers after the first effect pass, so a sheet that
  // mounts open has already started its slide by the time the preference is
  // known. Cut the slide short and finish as a fade (stopping the slide stops
  // the fade it ran in parallel with, so the fade is started again).
  useEffect(() => {
    if (!prefersReducedMotion) return
    translateY.stopAnimation()
    translateY.setValue(0)
    if (latest.current.isVisible) {
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: REDUCED_MOTION_FADE,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start()
    }
  }, [prefersReducedMotion, translateY, backdropOpacity])

  // Focus (web, Scaffald/SaaS#1546): the same trap Modal uses. Opening moves
  // focus onto the sheet, Tab and Shift+Tab stay inside it, and closing puts
  // focus back where it was. Focus lands on the sheet itself rather than its
  // first control: a sheet is the phone presentation, and focusing a text
  // field on open would raise the on-screen keyboard over it. Escape stays
  // with the handler below, which runs the close animation.
  const surfaceRef = useRef<RNView>(null)
  useFocusTrap(surfaceRef, {
    enabled: isVisible,
    initialFocus: surfaceRef as React.RefObject<{ focus: () => void }>,
    returnFocus: true,
    escapeDeactivates: false,
  })

  // Handle Escape key press (web only)
  useEffect(() => {
    if (!closeOnEscapeKey || !isVisible || Platform.OS !== 'web') {
      return
    }

    // One shared capture-phase listener and a stack of open layers, so the
    // key is seen even when focus is in a text field, and only the topmost
    // layer closes (Scaffald/SaaS#1581).
    return pushEscapeLayer(() => handleClose())
  }, [isVisible, closeOnEscapeKey, handleClose])

  // Pan responder for drag-to-dismiss. Created once so its handlers stay
  // stable on the view; every value it needs is read from `latest` when the
  // gesture happens.
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.enableDragToDismiss,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to downward swipes
        return latest.current.enableDragToDismiss && gestureState.dy > 10
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy)
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // If dragged more than 25% of sheet height, close it
        if (gestureState.dy > latest.current.sheetHeight * 0.25) {
          latest.current.handleClose()
        } else if (latest.current.prefersReducedMotion) {
          // Back to the open position without the spring.
          translateY.setValue(0)
        } else {
          // Snap back to open position
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: USE_NATIVE_DRIVER,
            tension: 100,
            friction: 10,
          }).start()
        }
      },
    })
  ).current

  // Handle backdrop press
  const handleBackdropPress = () => {
    if (closeOnBackdropPress) {
      handleClose()
    }
  }

  // The sheet container is the dialog; react-native-web's wrapper must not be
  // a second, unnamed one (Scaffald/SaaS#1623).
  const hostRef = useModalHostRef()

  if (!isVisible) {
    return null
  }

  const styles = getSheetStyles(theme, sheetHeight, height === 'auto', tokens)

  return (
    <RNModal
      ref={hostRef}
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
      testID={testID}
    >
      {/* The overlay pads itself clear of the keyboard on iOS, so the sheet
          rides up on it (Scaffald/SaaS#1543). */}
      <KeyboardAvoidingView
        {...getOverlayKeyboardProps(avoidKeyboard)}
        style={[styles.overlay, topInset > 0 && { paddingTop: topInset }]}
      >
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleBackdropPress}
            accessibilityRole="button"
            accessibilityLabel="Close sheet"
            // For the pointer and the screen reader; Escape is the keyboard's
            // way out, so the scrim is not a Tab stop.
            {...(Platform.OS === 'web' && { tabIndex: -1 as const })}
          />
        </Animated.View>

        {/* Sheet container */}
        <Animated.View
          ref={surfaceRef}
          style={[
            styles.container,
            containerInset > 0 && { paddingBottom: containerInset },
            style,
            { transform: [{ translateY }] },
            // Reduced motion: the sheet fades with the scrim instead of sliding.
            prefersReducedMotion && { opacity: backdropOpacity },
            // The sheet takes focus on open; it is a region, not a control.
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as unknown as ViewStyle),
          ]}
          {...panResponder.panHandlers}
          {...(Platform.OS === 'web' && ({ tabIndex: -1 } as object))}
          {...dialogName.nameProps}
          // Not `accessible`: that would make the sheet one element and hide
          // its children from VoiceOver and TalkBack (Scaffald/SaaS#1492).
          {...getDialogSurfaceProps()}
        >
          {/* Drag handle */}
          {showHandle && (
            <View style={styles.handleContainer}>
              <View style={styles.handle} />
            </View>
          )}

          <SheetContext.Provider value={sheetContext}>{children}</SheetContext.Provider>
        </Animated.View>
      </KeyboardAvoidingView>
    </RNModal>
  )
}

// ============================================================================
// SheetHeader Component
// ============================================================================

export function SheetHeader({
  title,
  subtitle,
  showCloseButton = true,
  onClose,
  closeButton,
  actionButton,
  children,
  style,
  testID,
}: SheetHeaderProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const styles = getSheetHeaderStyles(theme, tokens)

  // iOS 26 nav bar pattern: when closeButton or actionButton is provided
  const useNavBarLayout = closeButton || actionButton

  // The title names the dialog (Scaffald/SaaS#1579).
  const titleId = useDialogTitleId(useContext(SheetContext), !children && !!title)

  return (
    <View style={[styles.header, style]} testID={testID}>
      {children ? (
        children
      ) : useNavBarLayout ? (
        <View style={styles.navBar}>
          {/* Leading: close button */}
          <View style={styles.navBarLeading}>
            {closeButton && (
              <Pressable
                onPress={closeButton.onPress}
                style={[styles.navBarCircleButton, { backgroundColor: colors.fills[theme].secondary }]}
                {...NAV_BUTTON_HIT_TARGET}
                accessibilityRole="button"
                accessibilityLabel="Close sheet"
              >
                {closeButton.icon ?? (
                  <Text style={styles.navBarCloseIcon}>{'\u2715'}</Text>
                )}
              </Pressable>
            )}
          </View>

          {/* Center: title */}
          <View style={styles.navBarCenter}>
            {title && (
              <Text style={styles.navBarTitle} nativeID={titleId}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text size="sm" color="secondary">
                {subtitle}
              </Text>
            )}
          </View>

          {/* Trailing: action button */}
          <View style={styles.navBarTrailing}>
            {actionButton && (
              <Pressable
                onPress={actionButton.onPress}
                style={[styles.navBarCircleButton, { backgroundColor: colors.accents[theme].blue }]}
                {...NAV_BUTTON_HIT_TARGET}
                accessibilityRole="button"
                accessibilityLabel="Action"
              >
                {actionButton.icon ?? (
                  <Text style={styles.navBarActionIcon}>{'\u2191'}</Text>
                )}
              </Pressable>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.headerContent}>
          <View style={styles.titleContainer}>
            {title && <H4 nativeID={titleId}>{title}</H4>}
            {subtitle && (
              <Text size="sm" color="secondary">
                {subtitle}
              </Text>
            )}
          </View>
          {showCloseButton && onClose && (
            <Button
              variant="text"
              size="sm"
              onPress={onClose}
              accessibilityLabel="Close sheet"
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
// SheetContent Component
// ============================================================================

export function SheetContent({
  children,
  scrollable = true,
  style,
  testID,
}: SheetContentProps) {
  const { theme } = useThemeContext()
  const bottomInset = useBottomInset()
  // The footer clears the home indicator when there is one; otherwise the
  // content is the lowest thing in the sheet and has to.
  const sheet = useContext(SheetContext)
  const hasFooter = sheet?.hasFooter ?? false
  const styles = getSheetContentStyles(theme, hasFooter ? 0 : bottomInset, sheet?.autoHeight ?? false)

  const registerContent = sheet?.registerContent
  useEffect(() => registerContent?.(), [registerContent])

  if (scrollable) {
    return (
      <ScrollView
        style={[styles.contentScroll, style]}
        contentContainerStyle={styles.contentContainer}
        testID={testID}
        showsVerticalScrollIndicator={false}
        {...overlayScrollKeyboardProps}
      >
        {children}
      </ScrollView>
    )
  }

  return (
    <View style={[styles.content, style]} testID={testID}>
      {children}
    </View>
  )
}

// ============================================================================
// SheetFooter Component
// ============================================================================

export function SheetFooter({
  children,
  align = 'right',
  style,
  testID,
}: SheetFooterProps) {
  const { theme, tokens } = useThemeContext()
  const bottomInset = useBottomInset()
  const styles = getSheetFooterStyles(theme, align, bottomInset, tokens)

  const registerFooter = useContext(SheetContext)?.registerFooter
  useEffect(() => registerFooter?.(), [registerFooter])

  return (
    <View style={[styles.footer, style]} testID={testID}>
      {children}
    </View>
  )
}

// ============================================================================
// Styles
// ============================================================================

// Styles are now in Sheet.styles.ts
