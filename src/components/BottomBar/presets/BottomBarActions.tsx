/**
 * BottomBar.Actions — renders a row of ToolbarButtons inside the pill.
 */

import type React from 'react'
import { View } from 'react-native'
import { ToolbarButton } from '../../ToolbarButton'
import type { BottomBarActionsProps } from '../BottomBar.types'
import { spacing } from '../../../tokens/spacing'

export function BottomBarActions({ buttons }: BottomBarActionsProps): React.ReactElement {
  return (
    // Shared evenly across the strip, like a tab bar (see BottomToolbar).
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: spacing[4],
      }}
    >
      {buttons.map((btn) => (
        <ToolbarButton
          key={btn.key}
          icon={btn.icon}
          label={btn.label}
          variant={btn.variant}
          onPress={btn.onPress}
          disabled={btn.disabled}
          tintColor={btn.tintColor}
          accessibilityLabel={btn.accessibilityLabel}
        />
      ))}
    </View>
  )
}
