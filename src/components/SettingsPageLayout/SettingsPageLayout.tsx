/**
 * SettingsPageLayout component
 * Main settings page layout with tabs navigation
 *
 * @example
 * ```tsx
 * import { SettingsPageLayout } from '@scaffald/ui'
 *
 * <SettingsPageLayout
 *   tabs={[
 *     { id: 'basic', label: 'Basic Info' },
 *     { id: 'appearance', label: 'Appearance' },
 *   ]}
 *   activeTabId={activeTab}
 *   onTabChange={setActiveTab}
 * >
 *   <SettingsContent />
 * </SettingsPageLayout>
 * ```
 */

import { View, Text, ScrollView, Pressable } from 'react-native'
import type { SettingsPageLayoutProps, SettingsTab } from './SettingsPageLayout.types'
import { useThemeContext } from '../../theme'
import { spaceKeyProps } from '../../accessibility/spaceKey'
import { useResponsive } from '../../hooks/useResponsive'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import {
  navA11yState,
  navFocusRing,
  navWebBase,
  useNavInteraction,
} from '../Tabs/navInteraction'

interface SettingsTabItemProps {
  tab: SettingsTab
  isActive: boolean
  onPress: () => void
}

/**
 * One settings tab. Drawn exactly like a `Tabs` underline tab at size lg:
 * medium label (no weight change, so selecting does not reflow the strip),
 * secondary → primary on hover, a 2px primary-text indicator laid over the
 * strip's hairline when selected.
 */
function SettingsTabItem({ tab, isActive, onPress }: SettingsTabItemProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, typography, fontSize, lineHeight, radius } = tokens
  const disabled = tab.disabled ?? false
  const { isHovered, isFocusVisible, interactiveProps } = useNavInteraction(disabled)
  const color = disabled
    ? colors.text[theme].disabled
    : isActive || isHovered
      ? colors.text[theme].primary
      : colors.text[theme].secondary
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      {...spaceKeyProps(onPress, disabled)}
      accessibilityRole="tab"
      role="tab"
      {...navA11yState({ selected: isActive, disabled })}
      {...interactiveProps}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing[8],
          minHeight: 44,
          paddingHorizontal: spacing[12],
          borderBottomWidth: 2,
          borderBottomColor: isActive
            ? colors.text[theme].primary
            : isHovered
              ? colors.border[theme].default
              : 'transparent',
          borderTopLeftRadius: radius.xs,
          borderTopRightRadius: radius.xs,
          backgroundColor: isHovered && !isActive ? colors.bg[theme].subtle : 'transparent',
          opacity: pressed && !isActive ? 0.72 : 1,
        },
        navWebBase(disabled),
        navFocusRing(theme, isFocusVisible, { inset: true }, tokens),
      ]}
    >
      {tab.icon && <tab.icon size={16} strokeWidth={2} color={color} />}
      <Text
        numberOfLines={1}
        style={{
          fontFamily: typography.bodyMedium.fontFamily,
          fontSize: fontSize.md,
          fontWeight: fontWeight.medium,
          lineHeight: lineHeight.sm,
          color,
        }}
      >
        {tab.label}
      </Text>
    </Pressable>
  )
}

export function SettingsPageLayout({
  tabs,
  activeTabId,
  onTabChange,
  children,
  style,
  contentStyle,
}: SettingsPageLayoutProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const { isMobile } = useResponsive()
  const ground = colors.bg[theme].default
  const borderColor = colors.border[theme].default

  return (
    <View style={[{ flex: 1 }, style]}>
      {/* Tabs Navigation */}
      <View
        style={{
          backgroundColor: ground,
          borderBottomWidth: 1,
          borderBottomColor: borderColor,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          // A pixel over the strip's hairline, so the selected tab's 2px
          // indicator covers the line instead of sitting above it. The
          // scroller clips, so the tab cannot reach the line with a margin
          // of its own (Scaffald/SaaS#1497).
          style={{ marginBottom: -1 }}
          contentContainerStyle={{ paddingHorizontal: spacing[12] }}
        >
          <View
            accessibilityRole="tablist"
            role="tablist"
            style={{ flexDirection: 'row', gap: spacing[4] }}
          >
            {tabs.map((tab) => (
              <SettingsTabItem
                key={tab.id}
                tab={tab}
                isActive={tab.id === activeTabId}
                onPress={() => !tab.disabled && onTabChange?.(tab.id)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Content Area */}
      <ScrollView
        style={[
          {
            flex: 1,
            backgroundColor: ground,
          },
          contentStyle,
        ]}
        contentContainerStyle={{
          // 16 on a phone: 24 a side left 342px of a 390 screen for settings
          // rows that carry a label, a description and a control.
          padding: isMobile ? spacing[16] : spacing[24],
        }}
      >
        {children}
      </ScrollView>
    </View>
  )
}
