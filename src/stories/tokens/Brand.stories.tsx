/**
 * Brand — the kit in another product's colours and typefaces.
 *
 * `createTheme` takes a brand's colour ramps and font families and returns the
 * kit's tokens with them swapped in; `ThemeProvider brand` hands them to every
 * component below it that reads its tokens from the theme. Button is the first
 * to do so, so it is the one shown here. Toggle Theme in the toolbar: the
 * brand's ramp inverts for dark the same way the kit's own does.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { createTheme, ThemeProvider, useThemeContext } from '../../theme'
import { useTheme } from '../../theme/useTheme'
import { spacing } from '../../tokens/spacing'

/** A made-up brand: a green accent and a system serif, to make the swap obvious. */
const exampleBrand = createTheme({
  name: 'example',
  colors: {
    primary: {
      50: '#eaf6ef',
      100: '#cbe8d6',
      200: '#a3d6b6',
      300: '#74c092',
      400: '#45a66f',
      500: '#23874f',
      600: '#196c3e',
      700: '#125430',
      800: '#0c3c22',
      900: '#072616',
    },
  },
  fonts: { body: 'Georgia', heading: 'Georgia' },
})

function Specimen({ label }: { label: string }) {
  const { colors, typography } = useTheme()
  return (
    <View style={{ gap: spacing[12], padding: spacing[16] }}>
      <Text style={[typography.captionMedium, { color: colors.text.tertiary }]}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
        <Button variant="filled">Filled</Button>
        <Button variant="outline" color="primary">
          Outline
        </Button>
        <Button variant="subtle" color="primary">
          Subtle
        </Button>
        <Button variant="ghost" color="primary">
          Ghost
        </Button>
        <Button variant="filled" disabled>
          Disabled
        </Button>
      </View>
      <Text style={[typography.small, { color: colors.text.emphasis }]}>
        Emphasis text follows the accent: {colors.text.emphasis}
      </Text>
    </View>
  )
}

function BrandComparison() {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: spacing[16] }}>
      <Specimen label="The kit's own look (no brand)" />
      {/* A nested provider: it inherits nothing but the mode it is given. */}
      <ThemeProvider theme={theme} onThemeChange={() => {}} brand={exampleBrand}>
        <Specimen label="createTheme({ colors: { primary }, fonts: { body, heading } })" />
      </ThemeProvider>
    </View>
  )
}

const meta: Meta = {
  title: 'Tokens/Brand',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A brand supplies colour ramps and font families through `createTheme`; `ThemeProvider brand` applies them. Semantic tokens follow the ramps, so focus rings, emphasis text and filled controls change together.',
      },
    },
  },
}

export default meta

export const Comparison: StoryObj = {
  render: () => <BrandComparison />,
}
