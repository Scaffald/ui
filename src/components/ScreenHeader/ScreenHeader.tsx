/**
 * ScreenHeader — the one header every screen uses.
 *
 * Kicker → title (+ optional collapse caret) → tip (+ optional pager), with
 * room for actions on the title row and a full-width slot beneath.
 *
 * The SCF prototype runs this same block on all 29 of its screens; its design
 * audit called the four-way drift between them an inconsistency worth fixing.
 * Our app had no title header at all — screens rendered `<H2>Applications</H2>`
 * ad hoc — so this is the missing piece rather than a reconciliation.
 *
 * Every part except `title` is optional. A screen that only needs a title
 * renders one and nothing else moves.
 *
 * @example
 * ```tsx
 * <ScreenHeader
 *   kicker="Employer view — applicant workflow"
 *   title="Applications"
 *   tip="Move candidates between stages with the arrows — the worker sees each move as honest progress, not silence."
 *   pager={{ index: 1, total: 5, onNext: nextTip }}
 *   actions={<Button>Post a job</Button>}
 * />
 * ```
 */

import { Pressable, StyleSheet, View } from 'react-native'
import { ArrowLeft, ArrowRight, ChevronUp } from 'lucide-react-native'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { colors } from '../../tokens/colors'
import { fontSize, fontWeight, lineHeight, maxFontSizeMultiplier } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'
import { radius } from '../../tokens/borders'
import { Text } from '../Typography/Text'
import { H2 } from '../Typography/Heading'
import { navA11yState, navFocusRing, navWebBase, useNavInteraction } from '../Tabs/navInteraction'
import type { ScreenHeaderProps } from './ScreenHeader.types'

export function ScreenHeader({
  back,
  leading,
  kicker,
  title,
  tip,
  collapsed = false,
  onToggleCollapsed,
  pager,
  actions,
  children,
  style,
  testID,
}: ScreenHeaderProps) {
  const { theme } = useThemeContext()
  const { width } = useResponsive()
  const showTip = tip != null && !collapsed
  // On a phone the title row wraps, and actions that wrap land between the
  // title and its tip — "Good afternoon, Zach." / two buttons / "Finish your
  // profile…" (#1161). Below the phone breakpoint they follow the tip
  // instead, which is where the prototype's phone layout puts its controls.
  const actionsBelow = width > 0 && width < 640
  // The same breakpoint steps the tip down from 17 to body size: at 17px a
  // two-sentence tip ran five lines on a 390 screen and pushed the page's
  // content below the fold.
  const phone = actionsBelow
  const caret = useNavInteraction()
  const pagerState = useNavInteraction()
  const backState = useNavInteraction()

  // Kicker → title → tip: the part a `leading` element sits beside.
  const text = (
    <>
      {kicker ? (
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
          style={{
            fontSize: fontSize.h6,
            lineHeight: lineHeight.h6,
            fontWeight: fontWeight.medium,
            // ~0.13em at 11px. The letterSpacing tokens top out at 0.4 for
            // body-scale tracking; an uppercase kicker needs several times that.
            letterSpacing: 1.4,
            textTransform: 'uppercase',
            color: colors.text[theme].attention,
          }}
        >
          {kicker}
        </Text>
      ) : null}

      <View style={styles.titleRow}>
        <View style={styles.titleGroup}>
          <H2 style={{ color: colors.text[theme].primary }}>{title}</H2>
          {onToggleCollapsed && tip != null ? (
            <Pressable
              onPress={onToggleCollapsed}
              {...caret.interactiveProps}
              accessibilityRole="button"
              accessibilityLabel={collapsed ? 'Show description' : 'Hide description'}
              {...navA11yState({ expanded: !collapsed })}
              hitSlop={8}
              style={({ pressed }) => [
                styles.caret,
                navWebBase(),
                (caret.isHovered || pressed) && { backgroundColor: colors.bg[theme].muted },
                navFocusRing(theme, caret.isFocusVisible),
              ]}
            >
              <ChevronUp
                size={18}
                strokeWidth={2}
                color={caret.isHovered ? colors.icon[theme].default : colors.icon[theme].muted}
                style={{ transform: [{ rotate: collapsed ? '180deg' : '0deg' }] }}
              />
            </Pressable>
          ) : null}
        </View>
        {actions && !actionsBelow ? <View style={styles.actions}>{actions}</View> : null}
      </View>

      {showTip ? (
        <View style={[styles.tipRow, phone && styles.tipRowStacked]}>
          <View style={styles.tipText}>
            {typeof tip === 'string' ? (
              <Text
                style={{
                  fontSize: phone ? fontSize.md : fontSize.lg,
                  lineHeight: phone ? lineHeight.md : lineHeight.lg,
                  color: colors.text[theme].secondary,
                }}
              >
                {tip}
              </Text>
            ) : (
              tip
            )}
          </View>

          {pager && pager.total > 1 ? (
            <Pressable
              onPress={pager.onNext}
              {...pagerState.interactiveProps}
              accessibilityRole="button"
              accessibilityLabel={pager.accessibilityLabel ?? 'Next tip'}
              hitSlop={8}
              style={({ pressed }) => [
                styles.pager,
                navWebBase(),
                (pagerState.isHovered || pressed) && { backgroundColor: colors.bg[theme].muted },
                navFocusRing(theme, pagerState.isFocusVisible),
              ]}
            >
              <Text
                maxFontSizeMultiplier={maxFontSizeMultiplier.control}
                style={{
                  fontSize: fontSize.sm,
                  lineHeight: lineHeight.sm,
                  color: pagerState.isHovered
                    ? colors.text[theme].secondary
                    : colors.text[theme].tertiary,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {pager.index} / {pager.total}
              </Text>
              {/* The arrow is reserved for navigation controls like this one.
                  The prototype's audit found it doing double duty as decoration
                  on link labels, which made it impossible to tell which arrows
                  were live — so it never appears in a label here. */}
              <ArrowRight size={16} strokeWidth={2} color={colors.text[theme].attention} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </>
  )

  return (
    <View style={[styles.root, style]} testID={testID}>
      {back ? (
        <Pressable
          onPress={back.onPress}
          {...backState.interactiveProps}
          accessibilityRole="link"
          role="link"
          accessibilityLabel={`Back to ${back.label}`}
          hitSlop={8}
          style={({ pressed }) => [
            styles.back,
            navWebBase(),
            pressed && { opacity: 0.72 },
            navFocusRing(theme, backState.isFocusVisible),
          ]}
        >
          <ArrowLeft
            size={14}
            strokeWidth={2}
            color={backState.isHovered ? colors.icon[theme].default : colors.icon[theme].muted}
          />
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier.control}
            style={{
              fontSize: fontSize.sm,
              lineHeight: lineHeight.sm,
              fontWeight: fontWeight.medium,
              color: backState.isHovered ? colors.text[theme].primary : colors.text[theme].secondary,
            }}
          >
            {back.label}
          </Text>
        </Pressable>
      ) : null}

      {leading ? (
        // The leading slot (an avatar) sits beside kicker, title and tip as a
        // block, the way the prototype's candidate header draws its 48px
        // avatar beside the name and the line under it (Scaffald/SaaS#1288).
        <View style={styles.leadingRow}>
          <View style={styles.leading}>{leading}</View>
          <View style={styles.leadingText}>{text}</View>
        </View>
      ) : (
        text
      )}

      {actions && actionsBelow ? (
        <View style={[styles.actions, styles.actionsBelow]}>{actions}</View>
      ) : null}

      {children ? <View style={styles.slot}>{children}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: spacing[8],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[16],
    flexWrap: 'wrap',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    flexShrink: 1,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing[4],
    marginBottom: spacing[4],
    borderRadius: radius.xs,
  },
  caret: {
    padding: spacing[4],
    borderRadius: radius.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    // The title wraps and truncates; controls do not. Without this a
    // segmented control gets squeezed until its last segment reads "Metr…".
    flexShrink: 0,
  },
  // Below the tip on a phone: the controls may wrap onto a second line here,
  // under each other, without splitting the header's text.
  actionsBelow: {
    flexWrap: 'wrap',
    flexShrink: 1,
    marginTop: spacing[4],
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[16],
  },
  // Phone: the pager follows the tip instead of squeezing it into a column.
  tipRowStacked: {
    flexDirection: 'column',
    gap: spacing[8],
  },
  tipText: {
    flexShrink: 1,
    maxWidth: 620,
  },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing[8],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[6],
    borderRadius: radius.xs,
  },
  leadingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[16],
  },
  leading: {
    flexShrink: 0,
  },
  leadingText: {
    flex: 1,
    minWidth: 0,
    gap: spacing[8],
  },
  slot: {
    width: '100%',
    marginTop: spacing[8],
  },
})
