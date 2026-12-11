/**
 * Modal component type definitions
 */

import type { ViewStyle } from 'react-native'
import type React from 'react'

/**
 * Modal props
 */
export interface ModalProps {
  /**
   * Whether the modal is visible (controlled)
   */
  visible?: boolean

  /**
   * Default visibility for uncontrolled mode
   * @default false
   */
  defaultVisible?: boolean

  /**
   * Callback when modal should be closed
   */
  onClose?: () => void

  /**
   * Whether to close modal when backdrop is pressed
   * @default true
   */
  closeOnBackdropPress?: boolean

  /**
   * Whether to close modal when Escape key is pressed (web only)
   * @default true
   */
  closeOnEscapeKey?: boolean

  /**
   * Keep the dialog clear of the on-screen keyboard. On iOS the overlay pads
   * itself by the keyboard's height, so the dialog re-centres in the space
   * above it and is never taller than that space. Android resizes the modal
   * window itself; the web scrolls the focused field into view.
   * @default true
   */
  avoidKeyboard?: boolean

  /**
   * Custom width for the modal
   * @default 520
   */
  width?: number | string

  /**
   * Custom style for the modal container
   */
  style?: ViewStyle

  /**
   * Content to render inside the modal
   */
  children?: React.ReactNode

  /**
   * Name of the dialog, for one with no `ModalHeader`
   */
  accessibilityLabel?: string

  /**
   * Test ID for testing purposes
   */
  testID?: string
}
