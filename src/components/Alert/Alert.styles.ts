/**
 * Alert styles — iOS 26 glassmorphic modal design
 *
 * Glass card with backdrop blur, pill-shaped buttons, and optional text fields.
 * Matches Apple iOS/iPadOS 26 alert specifications from Figma.
 */

import { StyleSheet, Platform } from 'react-native'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { getScrimColor, getSurfaceHairline } from '../Card/surface'
import type { ResolvedThemeMode } from '../../tokens/colors'

export function getAlertStyles(
  theme: ResolvedThemeMode,
  controlScale = 1,
  tokens: Theme = defaultTheme
) {
  const { colors, borderRadius, shadows } = tokens
  const isLight = theme === 'light'

  return StyleSheet.create({
    // ── Modal overlay ──────────────────────────────────────────────
    overlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      // The one scrim every dialog, sheet and alert shares.
      backgroundColor: getScrimColor(theme, tokens),
    },

    // ── Glass card container ───────────────────────────────────────
    container: {
      width: 270,
      borderRadius: borderRadius.sheet,
      // Translucent where the blur can read through it (web), near-opaque
      // where it cannot.
      backgroundColor: Platform.OS === 'web' ? colors.bg[theme].glassRegular : colors.bg[theme].glassThick,
      borderWidth: theme === 'dark' ? 1 : 0,
      borderColor: getSurfaceHairline(theme, tokens),
      padding: 14,
      gap: 10,
      ...shadows.iosSheet,
      ...(Platform.OS === 'web'
        ? {
            backdropFilter: 'blur(50px)',
            WebkitBackdropFilter: 'blur(50px)',
          }
        : {}),
    },

    // ── Title / Description area ───────────────────────────────────
    textArea: {
      paddingTop: 8,
      paddingBottom: 24,
      paddingHorizontal: 8,
      alignItems: 'center',
    },
    title: {
      fontSize: 17,
      fontWeight: '600',
      lineHeight: 22,
      letterSpacing: -0.43,
      textAlign: 'center',
      color: colors.labels[theme].primary,
    },
    description: {
      fontSize: 17,
      fontWeight: '400',
      lineHeight: 22,
      letterSpacing: -0.43,
      textAlign: 'center',
      marginTop: 4,
      color: colors.labels[theme].primary,
    },

    // ── Text fields ────────────────────────────────────────────────
    textFieldsContainer: {
      borderRadius: borderRadius.alertField,
      backgroundColor: colors.fills[theme].secondary,
      overflow: 'hidden',
    },
    textFieldInput: {
      // Grows with the control scale; the text stops at the control ceiling.
      height: Math.round(52 * controlScale),
      paddingHorizontal: 16,
      fontSize: 17,
      fontWeight: '500',
      color: colors.labels[theme].primary,
    },
    textFieldSeparator: {
      height: 1,
      backgroundColor: colors.separators[theme].vibrant,
    },

    // ── Stacked button layout ──────────────────────────────────────
    buttonsStacked: {
      gap: 10,
    },

    // ── Side-by-side button layout ─────────────────────────────────
    buttonsSideBySide: {
      flexDirection: 'row',
      gap: 16,
    },
    buttonSideBySideItem: {
      flex: 1,
    },

    // ── Button base ────────────────────────────────────────────────
    buttonBase: {
      // minHeight, not height: the label scales and may wrap (#1580).
      minHeight: 48,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: borderRadius.pill,
      justifyContent: 'center',
      alignItems: 'center',
    },
    buttonPressed: {
      opacity: 0.7,
    },

    // ── Primary button (the interactive teal, #983) ────────────────
    buttonPrimary: {
      backgroundColor: isLight ? colors.primary[500] : colors.primary[400],
    },
    buttonPrimaryText: {
      fontSize: 17,
      fontWeight: '600',
      lineHeight: 22,
      letterSpacing: -0.43,
      textAlign: 'center',
      color: colors.white,
    },

    // ── Destructive button (red text on secondary fill) ────────────
    buttonDestructive: {
      backgroundColor: colors.fills[theme].secondary,
    },
    buttonDestructiveText: {
      fontSize: 17,
      fontWeight: '600',
      lineHeight: 22,
      letterSpacing: -0.43,
      textAlign: 'center',
      color: colors.fg[theme].error,
    },

    // ── Secondary button (primary text on secondary fill) ──────────
    buttonSecondary: {
      backgroundColor: colors.fills[theme].secondary,
    },
    buttonSecondaryText: {
      fontSize: 17,
      fontWeight: '600',
      lineHeight: 22,
      letterSpacing: -0.43,
      textAlign: 'center',
      color: colors.labels[theme].primary,
    },
  })
}
