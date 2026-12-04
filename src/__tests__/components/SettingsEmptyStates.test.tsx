/**
 * Empty Settings patterns say so instead of rendering a blank area (#1555).
 */

import React from 'react'
import { Text } from 'react-native'
import { render } from '@testing-library/react-native'
import { describe, it, expect } from 'vitest'
import { SettingsIntegrationsGrid } from '../../components/SettingsIntegrationsGrid'
import { SettingsNotificationTable } from '../../components/SettingsNotificationTable'

describe('Settings empty states', () => {
  it('SettingsIntegrationsGrid shows the default empty state', () => {
    const { getByText } = render(<SettingsIntegrationsGrid integrations={[]} />)
    expect(getByText('No integrations yet')).toBeTruthy()
  })

  it('SettingsIntegrationsGrid takes a custom empty state', () => {
    const { getByText, queryByText } = render(
      <SettingsIntegrationsGrid integrations={[]} emptyState={<Text>Connect your HRIS</Text>} />
    )
    expect(getByText('Connect your HRIS')).toBeTruthy()
    expect(queryByText('No integrations yet')).toBeNull()
  })

  it('SettingsNotificationTable shows the default empty state', () => {
    const { getByText } = render(<SettingsNotificationTable preferences={[]} />)
    expect(getByText('No notification settings')).toBeTruthy()
  })
})
