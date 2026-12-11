/**
 * react-native-safe-area-context for tests: the context, the hook and the
 * provider, with no native module behind them. Insets are zero unless a test
 * provides its own through SafeAreaInsetsContext.
 */
import { createContext, type ReactNode, useContext } from 'react'
import { View, type ViewProps } from 'react-native'

export interface EdgeInsets {
  top: number
  right: number
  bottom: number
  left: number
}

const NO_INSETS: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 }

export const SafeAreaInsetsContext = createContext<EdgeInsets | null>(null)

export function useSafeAreaInsets(): EdgeInsets {
  return useContext(SafeAreaInsetsContext) ?? NO_INSETS
}

export function SafeAreaProvider({
  children,
  initialMetrics,
}: {
  children?: ReactNode
  initialMetrics?: { insets: EdgeInsets } | null
}) {
  return (
    <SafeAreaInsetsContext.Provider value={initialMetrics?.insets ?? NO_INSETS}>
      {children}
    </SafeAreaInsetsContext.Provider>
  )
}

export function SafeAreaView(props: ViewProps) {
  return <View {...props} />
}
