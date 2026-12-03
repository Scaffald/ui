/**
 * LocationListInput – multiple location inputs with add/remove.
 * Uses AddressAutocomplete when provider is supplied; otherwise plain text inputs.
 */

import { useCallback, useEffect, useState } from 'react'
import { View } from 'react-native'
import { Plus, X } from 'lucide-react-native'
import { Button } from '../Button'
import { Input } from '../Input'
import { HelperText } from '../HelperText'
import { spacing } from '../../tokens/spacing'
import { AddressAutocomplete } from './AddressAutocomplete'
import type { AddressResult } from './Address.types'
import type { LocationListInputProps } from './Address.types'

export function LocationListInput({
  value = [],
  onChange,
  maxLocations = 5,
  helpText,
  placeholder = 'Search for a location...',
  provider,
  disabled = false,
}: LocationListInputProps) {
  const [fieldCount, setFieldCount] = useState(value.length || 1)

  useEffect(() => {
    if (value.length > 0) setFieldCount((prev) => Math.max(value.length, prev))
    else setFieldCount(1)
  }, [value.length])

  const handleChange = useCallback(
    (index: number, location: string) => {
      const next = [...value]
      while (next.length <= index) next.push('')
      next[index] = location
      onChange(next.filter(Boolean))
    },
    [value, onChange]
  )

  const handleAddressSelect = useCallback(
    (index: number, address: AddressResult) => {
      handleChange(index, address.formattedAddress)
    },
    [handleChange]
  )

  const handleAdd = useCallback(() => {
    if (fieldCount >= maxLocations) return
    setFieldCount((c) => c + 1)
  }, [fieldCount, maxLocations])

  const handleRemove = useCallback(
    (index: number) => {
      const next = value.filter((_, i) => i !== index)
      onChange(next)
      setFieldCount((c) => Math.max(1, c - 1))
    },
    [value, onChange]
  )

  const slots = Array.from({ length: fieldCount }, (_, i) => i)

  return (
    <View style={{ gap: spacing[8] }}>
      {slots.map((index) => (
        <View key={index} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[8] }}>
          <View style={{ flex: 1 }}>
            {provider ? (
              <AddressAutocomplete
                value={value[index] ?? ''}
                onAddressSelect={(addr) => handleAddressSelect(index, addr)}
                onChange={(text) => handleChange(index, text)}
                placeholder={placeholder}
                provider={provider}
                disabled={disabled}
              />
            ) : (
              <Input
                value={value[index] ?? ''}
                onChangeText={(text) => handleChange(index, text)}
                placeholder={placeholder}
                disabled={disabled}
              />
            )}
          </View>
          <Button
            variant="outline"
            color="gray"
            size="sm"
            iconOnly
            iconStart={X}
            onPress={() => handleRemove(index)}
            disabled={disabled || value.length === 0}
            accessibilityLabel={`Remove location ${index + 1}`}
          >
            Remove
          </Button>
        </View>
      ))}
      {fieldCount < maxLocations && (
        <View style={{ alignItems: 'flex-start' }}>
          <Button
            variant="outline"
            color="gray"
            size="sm"
            iconStart={Plus}
            onPress={handleAdd}
            disabled={disabled}
          >
            Add location
          </Button>
        </View>
      )}
      {helpText && <HelperText type={disabled ? 'disabled' : 'default'}>{helpText}</HelperText>}
    </View>
  )
}
