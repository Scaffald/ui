/**
 * TabContent component
 * Panel content shown when tab is active
 */

import { View, Text } from 'react-native'
import type { TabContentProps } from './Tabs.types'
import { useTabItemContext } from './TabItem'
import { useTabsContext } from './TabsContext'
import { getTabContentStyles } from './Tabs.styles'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'

export function TabContent({
  children,
  containerStyle,
  contentStyle,
}: TabContentProps) {
  const itemContext = useTabItemContext()
  const tabsContext = useTabsContext()
  const { theme, tokens } = useThemeContext()

  // Don't render if tab is not selected
  if (!itemContext.isSelected) {
    return null
  }

  const styles = getTabContentStyles(tabsContext.contentVariant, theme, tokens)

  return (
    <View
      role="tabpanel"
      {...itemContext.getPanelProps?.()}
      style={[
        styles.container,
        // Beside a vertical tab list the panel's first line sits level with
        // the first tab's label.
        tabsContext.orientation === 'vertical' &&
          tabsContext.contentVariant !== 'bordered' && { paddingTop: spacing[6] },
        containerStyle,
      ]}
    >
      {typeof children === 'string' ? (
        <Text style={[styles.content, contentStyle]}>
          {children}
        </Text>
      ) : (
        <View style={styles.customContent}>{children}</View>
      )}
    </View>
  )
}

