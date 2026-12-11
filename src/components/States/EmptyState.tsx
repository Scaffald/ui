/**
 * EmptyState – centered empty state with optional icon and actions
 * Use when lists, search results, or data views have no content.
 *
 * Three sizes on one rhythm (see `stateAnatomy`): `sm` inside a table or a
 * card, `md` for a panel, `lg` for an empty page. The glyph sits in a small
 * square tile on the theme's subtle ground — it used to be a 64px disc with a
 * fixed light grey in both themes (Scaffald/SaaS#1024).
 */

import { View } from 'react-native'
import { Button } from '../Button'
import { spacing } from '../../tokens/spacing'
import { useThemeContext } from '../../theme'
import type { EmptyStateProps } from './States.types'
import {
  getStateMetrics,
  StateDescription,
  StateTile,
  StateTitle,
  stateContainer,
} from './stateAnatomy'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  children,
  size = 'md',
  headingLevel,
  style,
  testID,
}: EmptyStateProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const m = getStateMetrics(tokens)[size]
  const buttonSize = size === 'sm' ? 'sm' : 'md'

  return (
    <View style={stateContainer(size, style)} testID={testID}>
      {Icon && (
        <StateTile
          size={size}
          bg={colors.bg[theme].subtle}
          border={theme === 'dark' ? colors.border.dark.subtle : colors.border.light.default}
        >
          <Icon size={m.glyph} color={colors.icon[theme].muted} />
        </StateTile>
      )}
      <StateTitle size={size} theme={theme} headingLevel={headingLevel}>
        {title}
      </StateTitle>
      {description ? (
        <StateDescription size={size} theme={theme}>
          {description}
        </StateDescription>
      ) : null}
      {children ? <View style={{ marginTop: m.gapActions, alignItems: 'center' }}>{children}</View> : null}
      {(action || secondaryAction) && (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing[8],
            marginTop: m.gapActions,
          }}
        >
          {action && (
            <Button
              onPress={action.onPress}
              variant={action.variant ?? 'filled'}
              size={action.size ?? buttonSize}
              color={action.color ?? 'primary'}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              onPress={secondaryAction.onPress}
              variant={secondaryAction.variant ?? 'outline'}
              size={secondaryAction.size ?? buttonSize}
              color={secondaryAction.color ?? 'gray'}
            >
              {secondaryAction.label}
            </Button>
          )}
        </View>
      )}
    </View>
  )
}
