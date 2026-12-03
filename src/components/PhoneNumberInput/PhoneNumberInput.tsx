/**
 * Phone number input with country selector.
 * No phone validation library; for validation/formatting use a peer (e.g. libphonenumber-js).
 */

import { useState, useEffect, useCallback } from 'react'
import { View } from 'react-native'
import {
  getDefaultCountries,
  findCountryByCode,
  getDefaultCountry,
  findCountryByValue,
  getNationalNumber,
} from '../../config/countries'
import type { Country } from '../../config/countries'
import { ResponsiveSelect } from '../ResponsiveSelect'
import { Input } from '../Input'
import { InputLabel } from '../Input/InputLabel'
import { HelperText } from '../HelperText'
import { FieldError } from '../FieldError'
import { spacing } from '../../tokens/spacing'
import { fieldStackGap } from '../Input/field'
import type { PhoneNumberInputProps } from './PhoneNumberInput.types'

export function PhoneNumberInput({
  value = '',
  onChange,
  placeholder = 'Phone number',
  error,
  disabled = false,
  defaultCountry = 'US',
  countries: countriesProp,
  label,
  testID,
  size = 'md',
  required = false,
  helperText,
}: PhoneNumberInputProps) {
  const countries = countriesProp ?? getDefaultCountries()
  const [selectedCountry, setSelectedCountry] = useState<Country>(() => {
    const fromValue = value ? findCountryByValue(value, countries) : undefined
    return fromValue ?? findCountryByCode(defaultCountry, countries) ?? getDefaultCountry(countries)
  })
  const [nationalNumber, setNationalNumber] = useState(() =>
    value ? getNationalNumber(value, selectedCountry.dialCode) : ''
  )

  const countryOptions = countries.map((c) => ({
    value: c.code,
    label: `${c.flag} ${c.dialCode} ${c.name}`,
    triggerLabel: `${c.flag} ${c.dialCode}`,
  }))

  const syncFromValue = useCallback(() => {
    if (value === undefined || value === '') {
      setNationalNumber('')
      return
    }
    const country = findCountryByValue(value, countries)
    if (country) {
      setSelectedCountry(country)
      setNationalNumber(getNationalNumber(value, country.dialCode))
    } else {
      setNationalNumber(getNationalNumber(value, selectedCountry.dialCode))
    }
  }, [value, countries, selectedCountry.dialCode])

  useEffect(() => {
    syncFromValue()
  }, [syncFromValue])

  const handleCountryChange = useCallback(
    (code: string) => {
      const country = findCountryByCode(code, countries)
      if (country) {
        setSelectedCountry(country)
        const full = nationalNumber.trim()
          ? `${country.dialCode} ${nationalNumber.trim()}`
          : ''
        onChange?.(full)
      }
    },
    [countries, nationalNumber, onChange]
  )

  const handleNumberChange = useCallback(
    (text: string) => {
      setNationalNumber(text)
      const full = text.trim() ? `${selectedCountry.dialCode} ${text.trim()}` : ''
      onChange?.(full)
    },
    [selectedCountry.dialCode, onChange]
  )

  // Label, then the country select and the number as one row of two fields
  // with the standard gap, then one helper or error line for the pair.
  return (
    <View style={{ gap: fieldStackGap }} testID={testID}>
      {label ? (
        <InputLabel type={disabled ? 'disabled' : 'default'} required={required}>
          {label}
        </InputLabel>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing[8] }}>
        <View style={{ flexShrink: 0, minWidth: 104 }}>
          <ResponsiveSelect
            value={selectedCountry.code}
            onValueChange={handleCountryChange}
            options={countryOptions}
            disabled={disabled}
            size={size}
            placeholder={`${selectedCountry.flag} ${selectedCountry.dialCode}`}
            sheetTitle="Select country"
            showIndicator
          />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Input
            placeholder={placeholder}
            value={nationalNumber}
            onChangeText={handleNumberChange}
            error={!!error}
            disabled={disabled}
            size={size}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            accessibilityLabel={label ?? 'Phone number'}
          />
        </View>
      </View>
      {error ? (
        <FieldError message={error} />
      ) : helperText ? (
        <HelperText type={disabled ? 'disabled' : 'default'}>{helperText}</HelperText>
      ) : null}
    </View>
  )
}
