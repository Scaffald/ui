/**
 * One dialog per overlay on the web (Scaffald/SaaS#1623).
 *
 * react-native-web's `Modal` puts `role="dialog"` and `aria-modal` on its own
 * full-screen wrapper (`ModalContent`), and it sets them *after* spreading the
 * caller's props, so they cannot be overridden. Every kit overlay renders its
 * own named surface inside that wrapper, which left two nested dialogs: an
 * unnamed outer one and the named inner one.
 *
 * The wrapper is the wrong element to keep:
 *
 * - it only takes the role once the Modal's enter animation has *ended*
 *   (`ModalAnimation` calls `onShow` from `animationend`), which is after focus
 *   has moved inside, and never under a test DOM that fires no animation
 *   events;
 * - it is the whole viewport, scrim included, not the surface.
 *
 * So the kit's own surface stays the dialog (named, present from the first
 * frame) and the wrapper is made a plain container: this ref strips the two
 * attributes and keeps them stripped when react-native-web writes them again.
 *
 * Native is untouched: there the Modal is a separate window, not an element.
 *
 * ```tsx
 * const hostRef = useModalHostRef()
 * <Modal ref={hostRef} visible transparent>
 *   <View {...getDialogSurfaceProps()} aria-labelledby={titleId}>…</View>
 * </Modal>
 * ```
 */

import { useCallback, useEffect, useRef } from 'react'
import { Platform, type Modal } from 'react-native'

interface HostElement {
  getAttribute(name: string): string | null
  hasAttribute(name: string): boolean
  removeAttribute(name: string): void
}

function isElement(node: unknown): node is HostElement {
  return (
    !!node &&
    typeof (node as HostElement).getAttribute === 'function' &&
    typeof (node as HostElement).removeAttribute === 'function'
  )
}

/** Remove the wrapper's dialog semantics. Exported for the test. */
export function stripModalHostRole(node: unknown): void {
  if (!isElement(node)) return
  if (node.getAttribute('role') === 'dialog') node.removeAttribute('role')
  if (node.hasAttribute('aria-modal')) node.removeAttribute('aria-modal')
}

/**
 * A ref for a react-native `Modal` whose child is the real dialog surface: a
 * view with `getDialogSurfaceProps()` and a name.
 *
 * Not for a Modal with no dialog of its own inside (`DropdownMenu`, `Tooltip`):
 * there the wrapper's `aria-modal` is what keeps a screen reader's cursor
 * inside the layer, and stripping it would let it wander behind the menu.
 */
export function useModalHostRef(): React.RefCallback<Modal> {
  const disconnect = useRef<(() => void) | null>(null)

  useEffect(
    () => () => {
      disconnect.current?.()
      disconnect.current = null
    },
    []
  )

  return useCallback((node: unknown) => {
    disconnect.current?.()
    disconnect.current = null
    if (Platform.OS !== 'web' || !isElement(node)) return
    stripModalHostRole(node)
    if (typeof MutationObserver === 'undefined') return
    // react-native-web sets the role when the Modal becomes the active one,
    // which is later than mount.
    const observer = new MutationObserver(() => stripModalHostRole(node))
    observer.observe(node as unknown as Node, {
      attributes: true,
      attributeFilter: ['role', 'aria-modal'],
    })
    disconnect.current = () => observer.disconnect()
  }, [])
}
