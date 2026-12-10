/**
 * SegmentedControl styles — the SCF prototype's `.seg`.
 *
 * A bordered box with a hairline between options. The selected option is an
 * inset accent ring and accent text; nothing slides and nothing fills. The
 * iOS thumb this replaces (a white pill gliding over a grey track) was the
 * one control in the account menu that did not look like the rest of it.
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { MIN_HIT_TARGET } from '../../accessibility/hitTarget'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { fontWeight } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'
import { webStyle } from '../../utils/webStyles'
import { neutralStates } from '../Button/interaction'

export interface SegmentedControlStyleConfig {
  container: ViewStyle
  segment: ViewStyle
  /** Added to every segment after the first. */
  segmentDivider: ViewStyle
  segmentHovered: ViewStyle
  /** Pressed ground. */
  segmentPressed: ViewStyle
  /** Keyboard focus: an inset ring, since the box clips anything outside it. */
  segmentFocused: ViewStyle
  /** The inset ring drawn inside the selected segment. */
  ring: ViewStyle
  label: TextStyle
  selectedLabel: TextStyle
}

/** A segment's height on a desktop browser. */
export const SEGMENT_HEIGHT = 32

/**
 * `touch`: draw the segments at the 44px touch target (native, and the web
 * below 800px). The box clips its segments (`overflow: 'hidden'` rounds the
 * corners), so slop on a segment cannot reach outside it and the 32px box was
 * the whole target; here the box itself has to be tall enough
 * (Scaffald/SaaS#1540).
 */
export function getSegmentedControlStyles(
  theme: ResolvedThemeMode,
  touch = false,
  /** From `useThemeTokens()`: the brand's colours, typeface and corners. */
  tokens: Theme = defaultTheme
): SegmentedControlStyleConfig {
  const { colors, borderRadius, fontSize, lineHeight } = tokens
  const accent = colors.text[theme].emphasis
  const hairline = colors.border[theme].default

  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'stretch',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: hairline,
    borderRadius: borderRadius.xs,
    overflow: 'hidden',
  }

  // Grow from the label's own width, not from zero. With `flex: 1` (basis 0)
  // inside the content-sized container every segment got an equal share of
  // the total, so the longest label ellipsized ("Create a…", #1361). With a
  // content basis the control fits its labels, and still fills any extra
  // width a caller gives it (alignSelf: 'stretch', an explicit width).
  const segment: ViewStyle = {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touch ? MIN_HIT_TARGET : SEGMENT_HEIGHT,
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[12],
    position: 'relative',
  }

  const segmentDivider: ViewStyle = {
    borderLeftWidth: 1,
    borderLeftColor: hairline,
  }

  const segmentHovered: ViewStyle = {
    backgroundColor: neutralStates(theme, tokens).hover,
  }

  const segmentPressed: ViewStyle = {
    backgroundColor: neutralStates(theme, tokens).pressed,
  }

  const segmentFocused: ViewStyle = webStyle({
    boxShadow: `inset 0 0 0 2px ${colors.border[theme].focus}`,
  })

  const ring: ViewStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderColor: accent,
  }

  const label: TextStyle = {
    ...tokens.font('body', fontWeight.medium),
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    textAlign: 'center',
    color: colors.text[theme].primary,
  }

  const selectedLabel: TextStyle = {
    ...label,
    ...tokens.font('body', fontWeight.semibold),
    color: accent,
  }

  return {
    container,
    segment,
    segmentDivider,
    segmentHovered,
    segmentPressed,
    segmentFocused,
    ring,
    label,
    selectedLabel,
  }
}
