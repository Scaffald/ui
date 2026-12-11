/**
 * Dropdown component
 * Fully-featured dropdown component mapped from Figma Forsured Design System
 *
 * @example
 * ```tsx
 * import { Dropdown, DropdownSection, DropdownItem } from '@scaffald/ui'
 *
 * <Dropdown trigger="Select" position="bottom-right">
 *   <DropdownSection heading="Section 1">
 *     <DropdownItem>Option 1</DropdownItem>
 *     <DropdownItem>Option 2</DropdownItem>
 *   </DropdownSection>
 *   <DropdownSection heading="Section 2" divider>
 *     <DropdownItem>Option 3</DropdownItem>
 *   </DropdownSection>
 * </Dropdown>
 * ```
 */

import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import type { DropdownProps } from './Dropdown.types'
import { getDropdownStyles } from './Dropdown.styles'
import { DropdownMenu } from './DropdownMenu'
import { useDropdown } from './useDropdown'
import { useThemeContext } from '../../theme'
import {
  getFieldSizes,
  getFieldBoxStyle,
  getFieldPalette,
  getFieldTextStyle,
  withAlpha,
} from '../Input/field'

/**
 * Chevron caret. Turns half a turn when the menu is open; the motion is a
 * 150ms ease on web and instant on native.
 */
function CaretIcon({ isOpen, color, size = 16 }: { isOpen: boolean; color: string; size?: number }) {
  return (
    <View
      style={[
        { width: size, height: size, alignItems: 'center', justifyContent: 'center' },
        { transform: [{ rotate: isOpen ? '180deg' : '0deg' }] },
        Platform.OS === 'web' && ({ transition: 'transform 150ms ease-out' } as unknown as ViewStyle),
      ]}
    >
      <ChevronDown size={size} color={color} strokeWidth={2} />
    </View>
  )
}

export function Dropdown({
  trigger,
  position = 'bottom-right',
  open,
  onOpenChange,
  disabled = false,
  children,
  triggerStyle,
  triggerTextStyle,
  caretColor,
  menuStyle,
  variant = 'solid',
  size = 'md',
  error = false,
  placeholder = false,
  accessibilityLabel,
  testID,
  menuRole = 'menu',
}: DropdownProps) {
  const { theme, tokens } = useThemeContext()
  const dropdown = useDropdown({
    open,
    onOpenChange,
    disabled,
  })

  const styles = getDropdownStyles(theme, tokens)
  const isField = variant === 'field'
  const palette = getFieldPalette(theme, tokens)
  const isText = typeof trigger === 'string' || typeof trigger === 'number' || trigger == null

  const triggerProps = dropdown.getTriggerProps()

  return (
    <View style={[dropdownContainerStyle, isField && { width: '100%' }]}>
      {/* Trigger */}
      <Pressable
        {...triggerProps}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        aria-haspopup={menuRole}
        aria-expanded={dropdown.isOpen}
        aria-invalid={isField && error ? true : undefined}
        style={(state) => {
          const { pressed, hovered, focused } = state as {
            pressed: boolean
            hovered?: boolean
            focused?: boolean
          }
          if (isField) {
            return [
              getFieldBoxStyle(theme, size, {
                hovered: hovered || pressed,
                focused: focused || dropdown.isOpen,
                error,
                disabled,
              }, {}, tokens),
              { justifyContent: 'space-between', width: '100%' },
              Platform.OS === 'web' && ({ outlineStyle: 'none', cursor: disabled ? 'not-allowed' : 'pointer' } as unknown as ViewStyle),
              triggerStyle,
            ]
          }
          return [
            styles.trigger,
            hovered && !disabled && { opacity: 0.88 },
            pressed && !disabled && { opacity: 0.76 },
            disabled && { opacity: 0.45 },
            Platform.OS === 'web' &&
              ({
                outlineStyle: 'none',
                cursor: disabled ? 'not-allowed' : 'pointer',
                boxShadow: focused && !disabled ? `0 0 0 2px ${palette.background}, 0 0 0 4px ${withAlpha(palette.borderFocus, 0.7)}` : 'none',
              } as unknown as ViewStyle),
            triggerStyle,
          ]
        }}
      >
        {isText ? (
          <Text
            style={[
              isField
                ? [
                    getFieldTextStyle(theme, size, { disabled, placeholder }, tokens),
                    { flexShrink: 1, textAlign: 'left' as const },
                  ]
                : styles.triggerText,
              triggerTextStyle,
            ]}
            numberOfLines={1}
          >
            {trigger ?? 'Select'}
          </Text>
        ) : (
          trigger
        )}
        <CaretIcon
          isOpen={dropdown.isOpen}
          size={isField ? getFieldSizes(tokens)[size].iconSize : 16}
          color={
            caretColor ??
            (isField ? (disabled ? palette.iconDisabled : palette.icon) : styles.caretColor)
          }
        />
      </Pressable>

      {/* Dropdown Menu */}
      {dropdown.isOpen && (
        <DropdownMenu
          position={position}
          style={menuStyle}
          matchTriggerWidth={isField}
          role={menuRole}
          {...dropdown.getMenuProps()}
        >
          {children}
        </DropdownMenu>
      )}
    </View>
  )
}

const dropdownContainerStyle = {
  position: 'relative' as const,
}
