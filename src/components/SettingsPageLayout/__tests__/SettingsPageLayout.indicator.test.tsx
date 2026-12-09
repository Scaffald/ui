/**
 * The selected settings tab's 2px indicator covers the strip's hairline
 * instead of sitting above it (Scaffald/SaaS#1497).
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Text } from 'react-native'
import { SettingsPageLayout } from '../SettingsPageLayout'

describe('SettingsPageLayout tab strip', () => {
  it('lays the tab row a pixel over the hairline it stands on', () => {
    render(
      <SettingsPageLayout
        tabs={[
          { id: 'profile', label: 'Profile' },
          { id: 'team', label: 'Team' },
        ]}
        activeTabId="profile"
      >
        <Text>Body</Text>
      </SettingsPageLayout>
    )
    const selected = screen.getByRole('tab', { name: 'Profile' })
    expect(selected.getAttribute('aria-selected')).toBe('true')
    expect(selected.style.borderBottomWidth).toBe('2px')

    // tablist → scroll content → scroller → the frame that draws the hairline.
    const scroller = screen.getByRole('tablist').parentElement?.parentElement as HTMLElement
    const frame = scroller.parentElement as HTMLElement
    expect(frame.style.borderBottomWidth).toBe('1px')
    expect(scroller.style.marginBottom).toBe('-1px')
  })
})
