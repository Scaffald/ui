/**
 * Maps — the adapter-neutral pieces: container, pin, tooltip, fallback.
 * (The live map is supplied by the app's adapter; these are its chrome.)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MapContainer, MapFallback, MapPin, MapTooltip } from '../../../components/Maps'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { StorySection, StoryStack } from '../Layout/storyKit'

const meta: Meta<typeof MapContainer> = {
  title: 'Components/Maps',
  component: MapContainer,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof MapContainer>

/** A flat stand-in for map tiles so the chrome can be judged against them. */
function FakeTiles({ children }: { children?: React.ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <MapContainer
      minHeight={320}
      style={{
        backgroundColor: colors.bg[theme].muted,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: colors.border[theme].default,
      }}
    >
      {children}
    </MapContainer>
  )
}

export const PinsAndTooltip: Story = {
  render: () => (
    <View style={{ maxWidth: 720 }}>
      <FakeTiles>
        <View style={{ position: 'absolute', left: 120, top: 80 }}>
          <MapPin id="a" title="Harbor Point Tower" onPress={() => {}} />
        </View>
        <View style={{ position: 'absolute', left: 260, top: 150 }}>
          <MapPin id="b" title="Riverside Clinic" selected onPress={() => {}} />
        </View>
        <View style={{ position: 'absolute', left: 420, top: 110 }}>
          <MapPin id="c" title="Depot" color={colors.warning[500]} />
        </View>
        <MapTooltip
          visible
          position={{ x: 300, y: 160 }}
          data={{
            title: 'Riverside Clinic',
            location: 'Portland, OR',
            score: 92,
            experienceYears: 8,
            hourlyRate: 48,
          }}
        />
      </FakeTiles>
    </View>
  ),
}

export const Fallback: Story = {
  render: () => (
    <StoryStack gap={24}>
      <StorySection title="MapFallback" description="Shown where no map adapter is available.">
        <View style={{ height: 240, maxWidth: 520 }}>
          <MapFallback message="Maps are not available on this device." pinsCount={12} />
        </View>
      </StorySection>
    </StoryStack>
  ),
}
