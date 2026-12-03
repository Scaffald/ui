import { View, Text, Pressable } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontFamily, fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import {
  focusRing,
  interactiveWebBase,
  ruleColor,
  rowSurface,
  useDataInteraction,
} from '../List/dataInteraction'
import type { ChecklistItemProps } from './Checklist.types'

/**
 * One task: a ruled row on the ground, not a bordered pill. It read every
 * colour from the light palette (a white card with near-black text on the dark
 * ground); it reads the theme now. A done task keeps its words in the quieter
 * ink beside a moss check; an open one is a hollow ring.
 */
export function ChecklistItem({ item, onPress }: ChecklistItemProps) {
  const { theme } = useThemeContext()
  const { isHovered, isFocusVisible, interactiveProps } = useDataInteraction(!onPress)
  const done = Boolean(item.complete)

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      {...interactiveProps}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${done ? ', done' : ', to do'}`}
      accessibilityState={{ checked: done, disabled: !onPress }}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: spacing[12],
          paddingVertical: spacing[12],
          paddingHorizontal: spacing[4],
          borderBottomWidth: 1,
          borderBottomColor: ruleColor(theme),
          backgroundColor: rowSurface(theme, { hovered: isHovered, pressed: pressed && !!onPress }),
        },
        onPress ? interactiveWebBase() : null,
        isFocusVisible && focusRing(theme, { inset: true }),
      ]}
    >
      <View
        aria-hidden
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          marginTop: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: done ? colors.fg[theme].success : 'transparent',
          borderWidth: done ? 0 : 1.5,
          borderColor: theme === 'dark' ? colors.border.dark.default : colors.border.light.emphasis,
        }}
      >
        {done ? <Check size={12} strokeWidth={3} color={colors.bg[theme].default} /> : null}
      </View>
      <View style={{ flex: 1, gap: spacing[2] }}>
        <Text
          style={{
            fontFamily: fontFamily.body,
            fontSize: fontSize.md,
            lineHeight: lineHeight.md,
            fontWeight: fontWeight.medium,
            color: done ? colors.text[theme].tertiary : colors.text[theme].primary,
          }}
        >
          {item.title}
        </Text>
        {item.description ? (
          <Text
            style={{
              fontFamily: fontFamily.body,
              fontSize: fontSize.sm,
              lineHeight: lineHeight.sm,
              color: colors.text[theme].tertiary,
            }}
          >
            {item.description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  )
}
