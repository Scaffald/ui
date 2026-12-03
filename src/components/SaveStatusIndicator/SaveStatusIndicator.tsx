/**
 * SaveStatusIndicator – real-time save state with optional timestamp
 * Use for auto-save sections (e.g. forms, editors).
 */

import { useEffect, useState } from 'react'
import { Row } from '../Layout'
import { Stack } from '../Layout'
import { Spinner } from '../Spinner'
import { Caption, Text } from '../Typography'
import { CheckIcon, CancelIcon } from '../Icon'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { formatRelativeTime } from './formatRelativeTime'
import type { SaveStatusIndicatorProps } from './SaveStatusIndicator.types'

export function SaveStatusIndicator({
  status,
  lastSavedAt,
  error,
  autoHideDuration = 3000,
}: SaveStatusIndicatorProps) {
  const { theme } = useThemeContext()
  const [showSavedState, setShowSavedState] = useState(false)
  const [relativeTime, setRelativeTime] = useState('')

  useEffect(() => {
    if (!lastSavedAt) {
      setRelativeTime('')
      return
    }
    const updateTime = () => setRelativeTime(formatRelativeTime(lastSavedAt))
    updateTime()
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [lastSavedAt])

  useEffect(() => {
    if (status === 'saved') {
      setShowSavedState(true)
      const timer = setTimeout(() => setShowSavedState(false), autoHideDuration)
      return () => clearTimeout(timer)
    }
    setShowSavedState(false)
  }, [status, autoHideDuration])

  if (status === 'idle' && !lastSavedAt) return null

  return (
    // Announced politely: a save status is information, not an interruption.
    <Stack gap={spacing[2]} align="flex-end" accessibilityLiveRegion="polite" aria-live="polite">
      {status === 'saving' && (
        <Row gap={spacing[6]} align="center">
          <Spinner size="xs" color="gray" accessibilityLabel="Saving" />
          <Caption color="tertiary">Saving...</Caption>
        </Row>
      )}

      {status === 'saved' && showSavedState && (
        <Row gap={spacing[6]} align="center">
          <CheckIcon size={14} color={colors.fg[theme].success} />
          <Text size="sm" weight="medium" color="success">
            Saved
          </Text>
        </Row>
      )}

      {status === 'error' && (
        <Row gap={spacing[6]} align="center">
          <CancelIcon size={14} color={colors.fg[theme].error} />
          <Caption color="error">{error || 'Failed to save'}</Caption>
        </Row>
      )}

      {lastSavedAt && relativeTime && (
        <Caption color="tertiary">Last saved: {relativeTime}</Caption>
      )}
    </Stack>
  )
}
