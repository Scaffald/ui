import { Stack } from '../Layout'
import { Paragraph } from '../Typography'
import { spacing } from '../../tokens/spacing'
import { colors } from '../../tokens/colors'
import { fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import type { ChecklistHeaderProps } from './Checklist.types'

export function ChecklistHeader({ title, subtitle }: ChecklistHeaderProps) {
  const { theme } = useThemeContext()
  if (!title && !subtitle) return null

  return (
    <Stack gap={spacing[2]}>
      {title ? (
        <Paragraph
          style={{
            fontSize: fontSize.lg,
            lineHeight: lineHeight.lg,
            fontWeight: fontWeight.semibold,
            color: colors.text[theme].primary,
          }}
        >
          {title}
        </Paragraph>
      ) : null}
      {subtitle ? (
        <Paragraph
          style={{
            fontSize: fontSize.md,
            color: colors.text[theme].tertiary,
            lineHeight: lineHeight.md,
          }}
        >
          {subtitle}
        </Paragraph>
      ) : null}
    </Stack>
  )
}
