/**
 * escapeLayers
 *
 * One Escape closes one layer: the topmost one.
 *
 * Every overlay (Modal, Sheet, Popover) used to add its own bubble-phase
 * `keydown` listener to `document`. Two things were wrong with that
 * (Scaffald/SaaS#1581):
 *
 * - react-native-web's `TextInput` stops its keydown from propagating, so with
 *   focus in a text field the listener never ran and Escape did nothing. A
 *   keyboard user in a search popover had to Tab out of the field first.
 * - Listeners on one target cannot stop each other, so nothing but luck kept a
 *   single Escape from closing every open layer at once.
 *
 * Here there is a single capture-phase listener, which sees the key before the
 * text field can stop it, and a stack: only the layer opened last is told.
 * A layer that handles Escape itself (a Dropdown menu, an AnchoredOverlay)
 * pushes a layer with no handler, which keeps the ones beneath it shut out
 * while it is open.
 */

type EscapeHandler = (event: KeyboardEvent) => void

interface Layer {
  handler: EscapeHandler | null
}

const layers: Layer[] = []
let listening = false

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  // Escape during IME composition cancels the composition, not the dialog.
  if (event.isComposing || event.keyCode === 229) return
  const top = layers[layers.length - 1]
  top?.handler?.(event)
}

function sync() {
  if (typeof document === 'undefined') return
  if (layers.length > 0 && !listening) {
    document.addEventListener('keydown', onKeyDown, true)
    listening = true
  } else if (layers.length === 0 && listening) {
    document.removeEventListener('keydown', onKeyDown, true)
    listening = false
  }
}

/**
 * Add a layer on top of the stack. `handler` is called for Escape while this
 * layer is the topmost; pass `null` for a layer that handles Escape itself and
 * only needs the layers beneath it to stay out of it. Returns the function
 * that removes the layer.
 */
export function pushEscapeLayer(handler: EscapeHandler | null): () => void {
  const layer: Layer = { handler }
  layers.push(layer)
  sync()
  return () => {
    const index = layers.indexOf(layer)
    if (index >= 0) layers.splice(index, 1)
    sync()
  }
}
