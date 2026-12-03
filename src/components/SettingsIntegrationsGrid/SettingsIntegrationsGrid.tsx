/**
 * SettingsIntegrationsGrid component
 * Grid layout for integration cards
 *
 * @example
 * ```tsx
 * import { SettingsIntegrationsGrid } from '@scaffald/ui'
 *
 * <SettingsIntegrationsGrid
 *   integrations={integrations}
 *   onIntegrationChange={(id, enabled) => {
 *     // Update integration
 *   }}
 * />
 * ```
 */

import { View } from 'react-native'
import type { SettingsIntegrationsGridProps } from './SettingsIntegrationsGrid.types'
import { SettingsToggleCard } from '../SettingsToggleCard'
import { Row } from '../Layout'
import { spacing } from '../../tokens/spacing'

export function SettingsIntegrationsGrid({
  integrations,
  onIntegrationChange,
  style,
}: SettingsIntegrationsGridProps) {
  const handleToggleChange = (id: string, enabled: boolean) => {
    onIntegrationChange?.(id, enabled)
  }

  return (
    <View style={style}>
      <Row
        style={{
          flexWrap: 'wrap',
          gap: spacing[16],
        }}
      >
        {integrations.map((integration) => (
          <View
            key={integration.id}
            style={{
              // Two or three to a row on a wide screen, one on a phone: a
              // 280 floor overflowed the 358px content of a 390 screen once
              // the page padding was taken off.
              flexGrow: 1,
              flexShrink: 1,
              flexBasis: 260,
              minWidth: 0,
              maxWidth: 420,
            }}
          >
            <SettingsToggleCard
              icon={integration.icon}
              title={integration.title}
              description={integration.description}
              enabled={integration.enabled}
              onToggleChange={(enabled) => handleToggleChange(integration.id, enabled)}
            />
          </View>
        ))}
      </Row>
    </View>
  )
}
