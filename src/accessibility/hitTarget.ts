import { Platform, type Insets, type PlatformOSType } from 'react-native'

/**
 * The smallest touch target the system allows: 44pt, the iOS guideline and the
 * product's own commitment (PRODUCT.md, "Touch targets are 44px").
 */
export const MIN_HIT_TARGET = 44

/**
 * The `hitSlop` that brings a control up to the minimum touch target without
 * changing how it is drawn (Scaffald/SaaS#1540).
 *
 * A 36px button stays 36px tall on screen and takes touches 4px above and
 * below it. Pass the drawn height, and the drawn width when the control can be
 * narrower than the target (an icon button, a close cross). A width left out
 * is treated as wide enough.
 *
 * Returns `undefined` when the control already meets the target, so it can be
 * spread or passed straight to `hitSlop`.
 *
 * `hitSlop` only reaches native: react-native-web ignores it. Use
 * `hitTargetProps` (below) for a control that must also take a 44px touch
 * under a phone browser.
 */
export function hitSlopFor(height: number | undefined, width?: number): Insets | undefined {
  const vertical = slopFor(height)
  const horizontal = slopFor(width)
  if (vertical === 0 && horizontal === 0) return undefined
  return { top: vertical, bottom: vertical, left: horizontal, right: horizontal }
}

function slopFor(size: number | undefined): number {
  if (typeof size !== 'number' || !Number.isFinite(size) || size >= MIN_HIT_TARGET) return 0
  return Math.ceil((MIN_HIT_TARGET - size) / 2)
}

// ---------------------------------------------------------------------------
// Web: the same slop, for touch screens only
// ---------------------------------------------------------------------------

/** The largest slop the stylesheet carries a rule for: a 0px control. */
const MAX_WEB_SLOP = MIN_HIT_TARGET / 2

const STYLE_ID = 'scaffald-hit-target'

/**
 * The stylesheet behind `hitTargetProps` on the web.
 *
 * A control marked `data-hit-y="4"` grows an invisible `::after` 4px past its
 * top and bottom edges. The pseudo-element belongs to the control, so a touch
 * on it is a touch on the control: the same effect as native `hitSlop`. It
 * sits behind the control's children (`z-index: -1` inside the stacking
 * context every react-native-web View makes), so a button nested in the
 * control, a chip's remove cross for one, is still the target of its own
 * touches.
 *
 * Only under `(pointer: coarse)`: a mouse keeps the drawn size as its target,
 * so dense desktop rows do not grow overlapping click areas.
 */
export function getHitTargetCss(): string {
  const rules: string[] = [
    '[data-hit-y]::after,[data-hit-x]::after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;z-index:-1}',
  ]
  for (let n = 1; n <= MAX_WEB_SLOP; n++) {
    rules.push(`[data-hit-y="${n}"]::after{top:-${n}px;bottom:-${n}px}`)
    rules.push(`[data-hit-x="${n}"]::after{left:-${n}px;right:-${n}px}`)
  }
  return `@media (pointer: coarse){${rules.join('')}}`
}

let injected = false

function ensureHitTargetStyles(): void {
  if (injected || typeof document === 'undefined') return
  injected = true
  if (document.getElementById(STYLE_ID)) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.textContent = getHitTargetCss()
  document.head.appendChild(el)
}

/** Props that give a pressable its touch slop on every platform. */
export interface HitTargetProps {
  hitSlop?: Insets
  /** react-native-web turns this into `data-hit-y` / `data-hit-x`. */
  dataSet?: { hitY?: number; hitX?: number }
}

function webSlopProps(vertical: number, horizontal: number): HitTargetProps {
  const y = Math.min(Math.max(Math.ceil(vertical), 0), MAX_WEB_SLOP)
  const x = Math.min(Math.max(Math.ceil(horizontal), 0), MAX_WEB_SLOP)
  if (y === 0 && x === 0) return {}
  ensureHitTargetStyles()
  return { dataSet: { ...(y > 0 && { hitY: y }), ...(x > 0 && { hitX: x }) } }
}

/**
 * Spread on a `Pressable` drawn smaller than 44px (Scaffald/SaaS#1540):
 *
 * ```tsx
 * <Pressable {...hitTargetProps(36)} />          // a 36px-tall button
 * <Pressable {...hitTargetProps(20, 20)} />      // a 20px close cross
 * ```
 *
 * Native gets `hitSlop`. The web gets a data attribute that a touch-only
 * stylesheet turns into the same invisible margin; a mouse is unaffected.
 * Either way the control is drawn exactly as before.
 *
 * The slop cannot reach outside a parent that clips (`overflow: 'hidden'`, a
 * ScrollView) and Android never delivers a touch outside the parent's bounds.
 * A control in such a parent needs its drawn size raised instead: see
 * `useTouchSizing`.
 */
export function hitTargetProps(
  height: number | undefined,
  width?: number,
  os: PlatformOSType = Platform.OS
): HitTargetProps {
  if (os === 'web') return webSlopProps(slopFor(height), slopFor(width))
  const hitSlop = hitSlopFor(height, width)
  return hitSlop ? { hitSlop } : {}
}

/**
 * The same, for a control whose slop is a fixed margin on every side rather
 * than worked out from its size: `{...hitSlopProps(8)}` where the code used to
 * say `hitSlop={8}`, which never reached the web.
 */
export function hitSlopProps(slop: number, os: PlatformOSType = Platform.OS): HitTargetProps {
  if (!(slop > 0)) return {}
  if (os === 'web') return webSlopProps(slop, slop)
  return { hitSlop: { top: slop, bottom: slop, left: slop, right: slop } }
}
