import { View, Text } from 'react-native'
import { ProgressBarBase } from '../ProgressBar'
import { spacing } from '../../tokens/spacing'
import { colors } from '../../tokens/colors'
import { fontFamily, fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import type { ChecklistProgressProps } from './Checklist.types'

export function ChecklistProgress({ completionPercentage }: ChecklistProgressProps) {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: spacing[6] }}>
      <Text
        style={{
          fontFamily: fontFamily.body,
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          fontWeight: fontWeight.medium,
          color: colors.text[theme].secondary,
          fontVariant: ['lining-nums', 'tabular-nums'],
        }}
      >
        {Math.round(completionPercentage)}% complete
      </Text>
      <ProgressBarBase value={completionPercentage} color="success" />
    </View>
  )
}
