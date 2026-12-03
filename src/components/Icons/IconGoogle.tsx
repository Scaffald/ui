/**
 * Google brand logo for social login buttons
 *
 * Monochrome by default (theme `text.primary`, so it reads in dark mode — it
 * used to default to 'black'). Pass `multicolor` for the four-colour "G"
 * Google's sign-in branding guidelines ask for on a neutral button.
 */

import { memo } from 'react'
import { Path, Svg } from 'react-native-svg'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'

export interface IconGoogleProps {
  size?: number
  /** @default theme `text.primary`. Ignored when `multicolor` is set. */
  color?: string
  /** Render the official four-colour mark. */
  multicolor?: boolean
}

// Google's brand colours. Literal by necessity: they are Google's, not ours.
const G_BLUE = '#4285F4'
const G_GREEN = '#34A853'
const G_YELLOW = '#FBBC05'
const G_RED = '#EA4335'

function GoogleLogo({ size = 16, color, multicolor = false }: IconGoogleProps) {
  const { theme } = useThemeContext()
  if (multicolor) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
        <Path
          fill={G_RED}
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <Path
          fill={G_BLUE}
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <Path
          fill={G_YELLOW}
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <Path
          fill={G_GREEN}
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </Svg>
    )
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path
        fill={color ?? colors.text[theme].primary}
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
      />
    </Svg>
  )
}

export const IconGoogle = memo(GoogleLogo)
