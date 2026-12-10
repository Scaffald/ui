import { View, Text } from 'react-native'
import { ProgressBarBase } from '../ProgressBar'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import type { ChecklistProgressProps } from './Checklist.types'

export function ChecklistProgress({ completionPercentage }: ChecklistProgressProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight } = tokens
  return (
    <View style={{ gap: spacing[6] }}>
      <Text
        style={{
          ...tokens.font('body', fontWeight.medium),
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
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
