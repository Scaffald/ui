/**
 * AddressForm – address input with autocomplete and optional manual fields.
 * Provider-agnostic: pass a GeocodingProvider to AddressAutocomplete.
 */

import { useCallback, useEffect, useState } from 'react'
import { Platform, Pressable, Text, View, type TextStyle, type ViewStyle } from 'react-native'
import { Stack } from '../Layout'
import { Input } from '../Input'
import { InputLabel } from '../Input/InputLabel'
import { fieldStackGap } from '../Input/field'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { ResponsiveSelect } from '../ResponsiveSelect'
import { AddressAutocomplete } from './AddressAutocomplete'
import type { AddressFormProps, AddressResult } from './Address.types'

export function AddressForm({
  value,
  onAddressSelect,
  onAddressChange,
  onChange,
  addressValue,
  mode = 'autocomplete-only',
  placeholder = 'Search addresses...',
  provider,
  manualFieldsVariant = 'always',
  expandLabel = 'Edit address manually',
  collapseLabel = 'Hide',
  lockedCountry,
  stateOptions,
  fieldErrors,
  ...autocompleteProps
}: AddressFormProps) {
  const [manualExpanded, setManualExpanded] = useState(false)
  const { theme, tokens } = useThemeContext()
  const { colors, typography } = tokens
  const linkText: TextStyle = {
    fontFamily: typography.smallMedium.fontFamily,
    fontSize: typography.smallMedium.fontSize,
    fontWeight: typography.smallMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.smallMedium.lineHeight,
  }
  const linkWeb = (focused?: boolean, hovered?: boolean) =>
    Platform.OS === 'web'
      ? ({
          outlineStyle: 'none',
          cursor: 'pointer',
          borderRadius: 4,
          textDecorationLine: hovered ? 'underline' : 'none',
          boxShadow: focused ? `0 0 0 2px ${colors.border[theme].focus}` : 'none',
        } as unknown as ViewStyle)
      : null

  const handleSelect = useCallback(
    (address: AddressResult) => {
      onAddressSelect?.(address)
      onAddressChange?.({
        formattedAddress: address.formattedAddress,
        streetAddress: address.streetAddress,
        locality: address.locality,
        administrativeAreaLevel1: address.administrativeAreaLevel1,
        stateAbbreviation: address.stateAbbreviation,
        postalCode: address.postalCode,
        country: lockedCountry ?? address.country,
        countryCode: address.countryCode,
        coordinates: address.coordinates,
      })
    },
    [onAddressSelect, onAddressChange, lockedCountry]
  )

  const hasManualFields = mode === 'full' || mode === 'hybrid'
  const useExpandVariant = hasManualFields && manualFieldsVariant === 'expand'
  const showManualFields =
    hasManualFields && (!useExpandVariant || manualExpanded)
  const addr = addressValue ?? {}

  // When the country is locked but the form was initialised with a different
  // (or empty) value, sync it once so downstream forms see the locked value.
  useEffect(() => {
    if (lockedCountry && addr.country !== lockedCountry) {
      onAddressChange?.({ ...addr, country: lockedCountry })
    }
    // Only react to lockedCountry changing — onAddressChange is intentionally
    // omitted to avoid loops when the parent re-creates the callback.
    // biome-ignore lint/correctness/useExhaustiveDependencies: see comment
  }, [lockedCountry])

  return (
    <Stack gap={spacing[16]}>
      <AddressAutocomplete
        value={value}
        onAddressSelect={handleSelect}
        onChange={onChange}
        placeholder={placeholder}
        provider={provider}
        {...autocompleteProps}
      />
      {useExpandVariant && !manualExpanded && (
        <Pressable
          onPress={() => setManualExpanded(true)}
          accessibilityRole="button"
          accessibilityLabel={expandLabel}
          style={(state) => {
            const { pressed, focused, hovered } = state as {
              pressed: boolean
              focused?: boolean
              hovered?: boolean
            }
            return [
              {
                alignSelf: 'flex-start',
                paddingVertical: spacing[2],
                opacity: pressed ? 0.7 : 1,
              },
              linkWeb(focused, hovered),
            ]
          }}
        >
          <Text style={[linkText, { color: colors.text[theme].emphasis }]}>{expandLabel}</Text>
        </Pressable>
      )}
      {showManualFields && (
        <Stack gap={spacing[16]}>
          {useExpandVariant && (
            <Pressable
              onPress={() => setManualExpanded(false)}
              accessibilityRole="button"
              accessibilityLabel={collapseLabel}
              style={(state) => {
                const { pressed, focused, hovered } = state as {
                  pressed: boolean
                  focused?: boolean
                  hovered?: boolean
                }
                return [
                  {
                    alignSelf: 'flex-start',
                    paddingVertical: spacing[2],
                    opacity: pressed ? 0.7 : 1,
                  },
                  linkWeb(focused, hovered),
                ]
              }}
            >
              <Text style={[linkText, { color: colors.text[theme].tertiary }]}>{collapseLabel}</Text>
            </Pressable>
          )}
          <Input
            label="Street"
            value={addr.streetAddress ?? ''}
            onChangeText={(t) => onAddressChange?.({ ...addr, streetAddress: t })}
            placeholder="Street address"
            error={!!fieldErrors?.street}
            errorMessage={fieldErrors?.street}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[12] }}>
            <Input
              label="City"
              value={addr.locality ?? ''}
              onChangeText={(t) => onAddressChange?.({ ...addr, locality: t })}
              placeholder="City"
              fullWidth={false}
              style={{ flexGrow: 1, flexBasis: 160, width: 'auto', minWidth: 140 }}
              error={!!fieldErrors?.city}
              errorMessage={fieldErrors?.city}
            />
            {stateOptions ? (
              <View style={{ width: 120, gap: fieldStackGap }}>
                <InputLabel>State</InputLabel>
                <ResponsiveSelect
                  value={addr.stateAbbreviation ?? addr.administrativeAreaLevel1 ?? ''}
                  onValueChange={(v) =>
                    onAddressChange?.({
                      ...addr,
                      stateAbbreviation: v,
                      administrativeAreaLevel1: v,
                    })
                  }
                  options={stateOptions}
                  placeholder="State"
                  sheetTitle="Select state"
                  error={fieldErrors?.state}
                />
              </View>
            ) : (
              <Input
                label="State"
                value={addr.stateAbbreviation ?? addr.administrativeAreaLevel1 ?? ''}
                onChangeText={(t) =>
                  onAddressChange?.({ ...addr, stateAbbreviation: t, administrativeAreaLevel1: t })
                }
                placeholder="State"
                fullWidth={false}
                style={{ width: 96 }}
                error={!!fieldErrors?.state}
                errorMessage={fieldErrors?.state}
              />
            )}
            <Input
              label="ZIP"
              value={addr.postalCode ?? ''}
              onChangeText={(t) => onAddressChange?.({ ...addr, postalCode: t })}
              placeholder="ZIP"
              fullWidth={false}
              style={{ width: 136 }}
              keyboardType="number-pad"
              maxLength={5}
              error={!!fieldErrors?.zip}
              errorMessage={fieldErrors?.zip}
            />
          </View>
          <Input
            label="Country"
            value={lockedCountry ?? addr.country ?? ''}
            onChangeText={
              lockedCountry
                ? undefined
                : (t) => onAddressChange?.({ ...addr, country: t })
            }
            placeholder="Country"
            disabled={!!lockedCountry}
          />
        </Stack>
      )}
    </Stack>
  )
}
