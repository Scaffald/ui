/**
 * TextArea component
 * Multiline text input for longer content
 */

import { forwardRef } from 'react'
import type { TextInput as TextInputType } from 'react-native'
import type { InputProps } from './Input.types'
import { Input } from './Input'
import { getFieldSizes } from './field'
import { useThemeTokens } from '../../theme'

export interface TextAreaProps extends Omit<InputProps, 'multiline'> {
  /** Number of visible rows */
  rows?: number
}

export const TextArea = forwardRef<TextInputType, TextAreaProps>(function TextArea(
  { rows = 4, ...props },
  ref
) {
  // The box opens at `rows` lines tall and grows from the top.
  const tokens = useThemeTokens()
  const lineHeight = getFieldSizes(tokens)[props.size ?? 'md'].text.lineHeight as number
  return (
    <Input
      ref={ref}
      multiline
      numberOfLines={rows}
      {...props}
      contentStyle={{ minHeight: rows * lineHeight, ...props.contentStyle }}
    />
  )
})
