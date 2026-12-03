/**
 * BottomBar.Search — renders a ToolbarSearchBar inside the pill.
 */

import type React from 'react'
import { View } from 'react-native'
import { ToolbarSearchBar } from '../../ToolbarSearchBar'
import type { BottomBarSearchProps } from '../BottomBar.types'
import { spacing } from '../../../tokens/spacing'

export function BottomBarSearch(props: BottomBarSearchProps): React.ReactElement {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingHorizontal: spacing[4], gap: spacing[4] }}>
      <ToolbarSearchBar {...props} />
    </View>
  )
}
