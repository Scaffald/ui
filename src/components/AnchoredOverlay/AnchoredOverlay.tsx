/**
 * AnchoredOverlay — a menu that hangs off an anchor (an input, a trigger) and
 * always draws above the page.
 *
 * Why it exists (Scaffald/SaaS#1330): an inline `position: absolute; top: 100%`
 * menu can't escape React Native Web's stacking contexts — every RNW view is
 * `position: relative; z-index: 0`, so a menu's z-index only competes inside its
 * immediate parent — and a `Card` ancestor's `overflow: hidden` clips it.
 *
 * - **Web:** the overlay is portalled to `document.body` and drawn
 *   `position: fixed` from the anchor's `getBoundingClientRect()`. It re-measures
 *   on scroll (capture phase, so inner ScrollViews count), on resize, and when
 *   the anchor or the overlay changes size. It flips above the anchor when there
 *   isn't room below and there is more room above, and clamps its `maxHeight` to
 *   the space available. It never takes focus: a mousedown inside it is
 *   prevented, so typing continues in the input and the input does not blur
 *   when a row is clicked. A pointerdown outside both the anchor and the overlay,
 *   or Escape, calls `onRequestClose`.
 * - **Native:** rendered inline, absolutely positioned against its parent. Put
 *   it inside the `position: relative` container that wraps the anchor. It
 *   measures the anchor in the window and runs the same placement as web, with
 *   the visible area ending at the top of the keyboard: a field near the
 *   bottom of a phone screen sits right on the keyboard's edge, and a menu
 *   hanging below it drew behind the keyboard where nothing could be picked
 *   (Scaffald/SaaS#1461). So it opens above (`bottom: '100%'`) when there is
 *   more room there, and clamps its `maxHeight` to the space it has. Stacking
 *   on native is otherwise out of scope; close on blur as before. The screen
 *   scroller around it must set `keyboardShouldPersistTaps="handled"`, or the
 *   first tap on a row only dismisses the keyboard.
 *
 * @example
 * ```tsx
 * const anchorRef = useRef<View>(null)
 * const nav = useListboxNavigation({ id: 'city-results', itemCount: results.length, open, ... })
 *
 * <View ref={anchorRef} style={{ position: 'relative' }}>
 *   <Input value={q} onChangeText={setQ} {...nav.inputProps} />
 *   <AnchoredOverlay anchorRef={anchorRef} open={open} onRequestClose={close} {...nav.listboxProps}>
 *     {results.map((r, i) => (
 *       <Pressable key={r.id} onPress={() => pick(r)} {...nav.getOptionProps(i)}>…</Pressable>
 *     ))}
 *   </AnchoredOverlay>
 * </View>
 * ```
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import {
  Dimensions,
  Keyboard,
  ScrollView,
  View,
  type KeyboardEvent as RNKeyboardEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { pushEscapeLayer } from '../../accessibility/escapeLayers'
import { Platform } from '../../platform/Platform'
import { useThemeContext } from '../../theme'
import { borderWidth } from '../../tokens/borders'
import { getMenuSurfaceStyle } from './menuSurface'
import {
  computeAnchoredPlacement,
  placementsEqual,
  type AnchoredPlacement,
  type PlacementSide,
} from './placement'

/** Above everything else on the page, as AddressAutocomplete's portal always was. */
export const ANCHORED_OVERLAY_Z_INDEX = 2147483647

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

function getCreatePortal(): typeof import('react-dom').createPortal | null {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return null
  try {
    // Lazy require so native bundles never pull in react-dom.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-dom').createPortal
  } catch {
    return null
  }
}

/** Something whose `.current` is the anchor: on web a View ref is its DOM node. */
type AnchorRef = RefObject<unknown>

function asElement(node: unknown): HTMLElement | null {
  if (!node || typeof (node as HTMLElement).getBoundingClientRect !== 'function') return null
  return node as HTMLElement
}

/** The keyboard's top edge in window coordinates, or null when it is down. */
function readKeyboardTop(): number | null {
  // Keyboard.isVisible / metrics exist from RN 0.71; guard for older hosts.
  const kb = Keyboard as unknown as {
    isVisible?: () => boolean
    metrics?: () => { screenY: number } | undefined
  }
  if (!kb.isVisible?.()) return null
  return kb.metrics?.()?.screenY ?? null
}

/**
 * Where the visible window ends on native: the keyboard's top edge while it is
 * up, else null. Only listens while `enabled`, so closed menus cost nothing.
 */
function useNativeKeyboardTop(enabled: boolean): number | null {
  const [top, setTop] = useState<number | null>(null)
  useEffect(() => {
    if (!enabled) return
    setTop(readKeyboardTop())
    const onFrame = (event: RNKeyboardEvent) => {
      const screenY = event.endCoordinates?.screenY
      const windowHeight = Dimensions.get('window').height
      setTop(typeof screenY === 'number' && screenY < windowHeight ? screenY : null)
    }
    const onHide = () => setTop(null)
    const subs = [
      Keyboard.addListener(Platform.isIOS ? 'keyboardWillChangeFrame' : 'keyboardDidShow', onFrame),
      Keyboard.addListener(Platform.isIOS ? 'keyboardWillHide' : 'keyboardDidHide', onHide),
    ]
    return () => {
      for (const sub of subs) sub.remove()
    }
  }, [enabled])
  return top
}

type MeasurableView = {
  measureInWindow?: (cb: (x: number, y: number, width: number, height: number) => void) => void
}

const AnchoredOverlayBoundaryContext = createContext<AnchorRef | null>(null)

/**
 * Native: the view that bounds what is visible to an overlay inside it,
 * usually the screen's ScrollView. An overlay clips to its scroller, so
 * measured against the whole window, a menu flipped above its field could
 * open under the app's header and hide its first rows (#1461). Inside a
 * boundary it measures the space between the boundary's top and the keyboard.
 * Web ignores it: the portal escapes every scroller.
 *
 * Nested boundaries keep the outermost: a screen scroller wrapped in another
 * (ScreenScroll around DashboardLayout) is sized to its content, and the outer
 * one is what the screen actually shows.
 */
export function AnchoredOverlayBoundary({
  boundaryRef,
  children,
}: {
  boundaryRef: AnchorRef
  children?: ReactNode
}) {
  const outer = useContext(AnchoredOverlayBoundaryContext)
  return (
    <AnchoredOverlayBoundaryContext.Provider value={outer ?? boundaryRef}>
      {children}
    </AnchoredOverlayBoundaryContext.Provider>
  )
}

function measureInWindow(
  ref: AnchorRef | null
): Promise<{ x: number; y: number; width: number; height: number } | null> {
  const view = ref?.current as MeasurableView | null | undefined
  if (!view?.measureInWindow) return Promise.resolve(null)
  return new Promise((resolve) => {
    view.measureInWindow?.((x, y, width, height) => resolve({ x, y, width, height }))
  })
}

export interface AnchoredOverlayRenderInfo {
  /** The overlay's current max height (clamped to the space available on web). */
  maxHeight: number
  side: PlacementSide
}

export interface AnchoredOverlayProps {
  /** Ref to the anchor — usually a View wrapping the input or trigger. */
  anchorRef: AnchorRef
  open: boolean
  /** Called on a pointerdown outside the anchor and the overlay, and on Escape (web). */
  onRequestClose?: () => void
  children?: ReactNode | ((info: AnchoredOverlayRenderInfo) => ReactNode)
  /** The tallest the overlay may be. Default 300. */
  maxHeight?: number
  /** Gap between the anchor and the overlay. Default 4. */
  offset?: number
  /** Space kept clear at the viewport edge (web). Default 8. */
  viewportMargin?: number
  /** Wrap children in a ScrollView capped at the overlay's height. Default true. */
  scrollable?: boolean
  /** Draw the shared menu surface (background, border, shadow). Default true. */
  surface?: boolean
  /** Prevent mousedown inside the overlay from moving focus out of the input (web). Default true. */
  preventFocusSteal?: boolean
  /** Extra style for the overlay container. Position and size are owned by the overlay. */
  style?: StyleProp<ViewStyle>
  /** DOM id — point the input's `aria-controls` at it. */
  id?: string
  /** Usually `"listbox"`. */
  role?: 'listbox' | 'menu' | 'dialog' | 'list'
  'aria-label'?: string
  testID?: string
  zIndex?: number
}

export function AnchoredOverlay({
  anchorRef,
  open,
  onRequestClose,
  children,
  maxHeight = 300,
  offset = 4,
  viewportMargin = 8,
  scrollable = true,
  surface = true,
  preventFocusSteal = true,
  style,
  id,
  role,
  'aria-label': ariaLabel,
  testID,
  zIndex = ANCHORED_OVERLAY_Z_INDEX,
}: AnchoredOverlayProps) {
  const { theme, tokens } = useThemeContext()
  const overlayRef = useRef<View>(null)
  const [placement, setPlacement] = useState<AnchoredPlacement | null>(null)
  const [offscreen, setOffscreen] = useState(false)
  const placementRef = useRef<AnchoredPlacement | null>(null)
  const onRequestCloseRef = useRef(onRequestClose)
  onRequestCloseRef.current = onRequestClose

  const createPortal = getCreatePortal()
  const isPortal = open && !!createPortal && typeof document !== 'undefined' && !!document.body
  const isNative = !Platform.isWeb
  const nativeOpen = open && isNative
  const keyboardTop = useNativeKeyboardTop(nativeOpen)
  const nativeHeightRef = useRef(0)
  const boundaryRef = useContext(AnchoredOverlayBoundaryContext)
  const openRef = useRef(open)
  openRef.current = open

  const measure = useCallback(() => {
    const anchorEl = asElement(anchorRef.current)
    if (!anchorEl || typeof window === 'undefined') return
    const rect = anchorEl.getBoundingClientRect()
    const viewportHeight = window.innerHeight

    // The overlay's rendered height is its natural height unless the current
    // maxHeight is clipping it; then assume it wants the full maxHeight.
    const overlayEl = asElement(overlayRef.current)
    const rendered = overlayEl?.offsetHeight ?? 0
    const prev = placementRef.current
    let contentHeight: number | undefined
    if (rendered > 0) {
      contentHeight = prev && rendered >= prev.maxHeight - 1 ? maxHeight : rendered
    }

    const next = computeAnchoredPlacement({
      anchor: { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width },
      viewportHeight,
      contentHeight,
      maxHeight,
      offset,
      viewportMargin,
    })
    if (!placementsEqual(prev, next)) {
      placementRef.current = next
      setPlacement(next)
    }
    setOffscreen(rect.bottom < 0 || rect.top > viewportHeight)
  }, [anchorRef, maxHeight, offset, viewportMargin])

  // Native: the same placement, from the anchor's window rect, with the
  // visible area ending at the keyboard.
  const measureNative = useCallback(async () => {
    const [rect, boundary] = await Promise.all([
      measureInWindow(anchorRef),
      measureInWindow(boundaryRef),
    ])
    // Measuring is async on native; the menu may have closed meanwhile.
    if (!rect || !openRef.current) return
    {
      const { x, y, width, height } = rect
      const windowHeight = Dimensions.get('window').height
      // The visible band: the boundary (the screen's scroller) if there is
      // one, cut off at the window and at the keyboard.
      const visibleTop = boundary ? Math.max(0, boundary.y) : 0
      let visibleBottom = boundary
        ? Math.min(windowHeight, boundary.y + boundary.height)
        : windowHeight
      if (keyboardTop != null) visibleBottom = Math.min(visibleBottom, keyboardTop)
      const prev = placementRef.current
      const rendered = nativeHeightRef.current
      let contentHeight: number | undefined
      if (rendered > 0) {
        contentHeight = prev && rendered >= prev.maxHeight - 1 ? maxHeight : rendered
      }
      const next = computeAnchoredPlacement({
        anchor: { top: y - visibleTop, bottom: y + height - visibleTop, left: x, width },
        viewportHeight: Math.max(0, visibleBottom - visibleTop),
        contentHeight,
        maxHeight,
        offset,
        viewportMargin,
      })
      if (!placementsEqual(prev, next)) {
        placementRef.current = next
        setPlacement(next)
      }
    }
  }, [anchorRef, boundaryRef, keyboardTop, maxHeight, offset, viewportMargin])

  useEffect(() => {
    if (!isNative) return
    if (!open) {
      placementRef.current = null
      nativeHeightRef.current = 0
      setPlacement(null)
      return
    }
    void measureNative()
  }, [isNative, open, measureNative])

  const handleNativeLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const height = event.nativeEvent.layout.height
      if (Math.abs(height - nativeHeightRef.current) < 1) return
      nativeHeightRef.current = height
      void measureNative()
    },
    [measureNative]
  )

  // Measure before paint, so the overlay never shows in the wrong place.
  useIsoLayoutEffect(() => {
    if (isNative) return
    if (!isPortal) {
      placementRef.current = null
      setPlacement(null)
      return
    }
    measure()
  }, [isNative, isPortal, measure])

  // Follow the anchor: scroll anywhere (capture), resize, and size changes.
  useEffect(() => {
    if (!isPortal) return
    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(schedule)
      const anchorEl = asElement(anchorRef.current)
      const overlayEl = asElement(overlayRef.current)
      if (anchorEl) observer.observe(anchorEl)
      if (overlayEl) observer.observe(overlayEl)
    }
    // Content changes too. A "Searching…" row and a full result list can both
    // fill the clamped maxHeight, so the box never changes size and the
    // ResizeObserver never fires. Re-measuring on mutation is what lets a menu
    // near the bottom flip above once its results arrive.
    let mutations: MutationObserver | null = null
    const overlayNode = asElement(overlayRef.current)
    if (overlayNode && typeof MutationObserver !== 'undefined') {
      mutations = new MutationObserver(schedule)
      mutations.observe(overlayNode, { childList: true, subtree: true, characterData: true })
    }
    return () => {
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
      observer?.disconnect()
      mutations?.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [isPortal, measure, anchorRef])

  // Outside pointerdown and Escape close it (web, portalled or not).
  useEffect(() => {
    if (!open || !Platform.isWeb || typeof document === 'undefined') return
    const handlePointerDown = (event: Event) => {
      const target = event.target as Node | null
      if (!target) return
      const anchorEl = asElement(anchorRef.current)
      const overlayEl = asElement(overlayRef.current)
      if (anchorEl?.contains(target) || overlayEl?.contains(target)) return
      onRequestCloseRef.current?.()
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    // Through the shared layer stack, so Escape closes this menu and not the
    // dialog it sits in, and is seen with focus in the search field (#1581).
    const popEscapeLayer = pushEscapeLayer(() => onRequestCloseRef.current?.())
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      popEscapeLayer()
    }
  }, [open, anchorRef])

  // Never take focus: a mousedown inside the overlay would blur the input.
  useEffect(() => {
    if (!open || !preventFocusSteal || !Platform.isWeb) return
    const overlayEl = asElement(overlayRef.current)
    if (!overlayEl) return
    const prevent = (event: Event) => event.preventDefault()
    overlayEl.addEventListener('mousedown', prevent)
    return () => overlayEl.removeEventListener('mousedown', prevent)
  }, [open, preventFocusSteal])

  if (!open) return null

  const effectiveMaxHeight = (isPortal || isNative) && placement ? placement.maxHeight : maxHeight
  const side: PlacementSide = placement?.side ?? 'below'
  const surfaceStyle = surface ? getMenuSurfaceStyle(theme, tokens) : null
  const innerMaxHeight = Math.max(0, effectiveMaxHeight - (surface ? borderWidth.thin * 2 : 0))

  let positionStyle: ViewStyle
  if (isPortal) {
    positionStyle = placement
      ? ({
          position: 'fixed',
          left: placement.left,
          width: placement.width,
          ...(placement.side === 'above'
            ? { bottom: placement.bottom }
            : { top: placement.top }),
          maxHeight: placement.maxHeight,
          zIndex,
          ...(offscreen ? { opacity: 0, pointerEvents: 'none' } : null),
        } as unknown as ViewStyle)
      : // First pass: rendered invisibly so its natural height can be measured.
        ({
          position: 'fixed',
          top: 0,
          left: 0,
          maxHeight,
          zIndex,
          opacity: 0,
          pointerEvents: 'none',
        } as unknown as ViewStyle)
  } else {
    // Until the anchor is measured (one frame on native), hide it rather
    // than flash it below the field and then jump above. A host that can't
    // measure (tests, web without a portal) shows it below as before.
    const anchorMeasurable =
      isNative && typeof (anchorRef.current as MeasurableView | null)?.measureInWindow === 'function'
    positionStyle = {
      position: 'absolute',
      left: 0,
      right: 0,
      ...(side === 'above'
        ? { bottom: '100%', marginBottom: offset }
        : { top: '100%', marginTop: offset }),
      maxHeight: effectiveMaxHeight,
      zIndex,
      ...(anchorMeasurable && !placement ? { opacity: 0 } : null),
    }
  }

  const body =
    typeof children === 'function'
      ? children({ maxHeight: innerMaxHeight, side })
      : children

  const content = (
    <View
      ref={overlayRef}
      id={id}
      // RN's Role union has no 'listbox'; React Native Web passes it through to the DOM.
      role={role as ViewProps['role']}
      aria-label={ariaLabel}
      testID={testID}
      collapsable={false}
      onLayout={isNative ? handleNativeLayout : undefined}
      style={[surfaceStyle, style, positionStyle]}
    >
      {scrollable ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          style={{ flexGrow: 0, maxHeight: innerMaxHeight }}
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </View>
  )

  return isPortal && createPortal ? createPortal(content, document.body) : content
}
