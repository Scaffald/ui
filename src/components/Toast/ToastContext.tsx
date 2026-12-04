/**
 * Toast context and provider
 * Provides toast management throughout the app
 */

import type React from 'react'
import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import type {
  ToastContextValue,
  ToastData,
  ToastProviderProps,
  ShowToastOptions,
} from './Toast.types'

// ============================================================================
// Context
// ============================================================================

const ToastContext = createContext<ToastContextValue | null>(null)

// ============================================================================
// Helper Functions
// ============================================================================

let toastIdCounter = 0

function generateToastId(): string {
  toastIdCounter += 1
  return `toast-${toastIdCounter}-${Date.now()}`
}

// ============================================================================
// ToastProvider Component
// ============================================================================

/** Titles that name the kind of message instead of what happened. */
const GENERIC_ERROR_TITLE = /^(error|failed|failure|oops|something went wrong)[.!]?$/i

/**
 * Fill in a toast's defaults (Scaffald/SaaS#1529).
 *
 * A failure is not a passing notice: an error toast stays until the user
 * dismisses it or takes its action, unless the caller sets a duration. A toast
 * that never times out can always be dismissed, whatever `dismissible` says,
 * so it cannot be stranded on screen.
 *
 * In development, an error toast with no title, or one titled "Error", warns:
 * the title is where the user learns what happened.
 */
export function resolveToast(
  options: ShowToastOptions,
  defaultDuration: number
): Omit<ToastData, 'id'> {
  const variant = options.variant ?? 'info'
  const duration = options.duration ?? (variant === 'error' ? 0 : defaultDuration)
  const dismissible = duration <= 0 ? true : (options.dismissible ?? true)

  if (
    variant === 'error' &&
    typeof __DEV__ !== 'undefined' &&
    __DEV__ &&
    (!options.title || GENERIC_ERROR_TITLE.test(options.title.trim()))
  ) {
    console.warn(
      '[Toast] An error toast needs a title that says what happened ' +
        `("Couldn't save the job"), not ${options.title ? `"${options.title}"` : 'none'}.`
    )
  }

  return { ...options, variant, duration, dismissible }
}

/**
 * ToastProvider - Provides toast context to children
 *
 * @example
 * <ToastProvider>
 *   <App />
 *   <ToastContainer />
 * </ToastProvider>
 */
export function ToastProvider({
  children,
  defaultDuration = 5000,
  maxToasts = 5,
}: ToastProviderProps): React.ReactElement {
  const [toasts, setToasts] = useState<ToastData[]>([])

  const show = useCallback(
    (options: ShowToastOptions): string => {
      const id = generateToastId()
      const toast: ToastData = { id, ...resolveToast(options, defaultDuration) }

      setToasts((prev) => {
        // Remove oldest toasts if we exceed maxToasts
        const newToasts = [...prev, toast]
        if (newToasts.length > maxToasts) {
          return newToasts.slice(-maxToasts)
        }
        return newToasts
      })

      return id
    },
    [defaultDuration, maxToasts]
  )

  const info = useCallback(
    (message: string, options?: Partial<Omit<ToastData, 'id' | 'message' | 'variant'>>): string => {
      return show({ message, variant: 'info', ...options })
    },
    [show]
  )

  const success = useCallback(
    (message: string, options?: Partial<Omit<ToastData, 'id' | 'message' | 'variant'>>): string => {
      return show({ message, variant: 'success', ...options })
    },
    [show]
  )

  const warning = useCallback(
    (message: string, options?: Partial<Omit<ToastData, 'id' | 'message' | 'variant'>>): string => {
      return show({ message, variant: 'warning', ...options })
    },
    [show]
  )

  const error = useCallback(
    (message: string, options?: Partial<Omit<ToastData, 'id' | 'message' | 'variant'>>): string => {
      return show({ message, variant: 'error', ...options })
    },
    [show]
  )

  const dismiss = useCallback((id: string): void => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const dismissAll = useCallback((): void => {
    setToasts([])
  }, [])

  const contextValue = useMemo<ToastContextValue>(
    () => ({
      show,
      info,
      success,
      warning,
      error,
      dismiss,
      dismissAll,
      toasts,
    }),
    [show, info, success, warning, error, dismiss, dismissAll, toasts]
  )

  return <ToastContext.Provider value={contextValue}>{children}</ToastContext.Provider>
}

// ============================================================================
// useToast Hook
// ============================================================================

/**
 * useToast - Hook to access toast context
 *
 * @example
 * function MyComponent() {
 *   const toast = useToast()
 *
 *   const handleSave = () => {
 *     toast.success('Changes saved successfully!')
 *   }
 *
 *   return <Button onPress={handleSave}>Save</Button>
 * }
 */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

// ============================================================================
// Export Context
// ============================================================================

export { ToastContext }
