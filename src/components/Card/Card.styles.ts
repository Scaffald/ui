/**
 * Card component styles
 * Style factory functions for card components
 */

import type { ImageStyle, ViewStyle } from "react-native";
import { spacing } from "../../tokens/spacing";
import { borderWidth } from "../../tokens/borders";
import { defaultTheme, type Theme } from "../../theme/createTheme";
import {
  getFocusRingStyle,
  getShadowStyle,
  getSurfaceDivider,
  getSurfaceFill,
  getSurfaceHairline,
  getSurfaceHoverFill,
  getSurfacePressedFill,
} from "./surface";
import type {
  CardElevation,
  CardPadding,
  CardRadius,
  CardVariant,
} from "./Card.types";
import type { ResolvedThemeMode } from "../../tokens/colors";
import type { GlassMaterial } from "../../tokens/glass";

// ============================================================================
// Types
// ============================================================================

export interface CardStyleConfig {
  container: ViewStyle;
  pressed?: ViewStyle;
  disabled?: ViewStyle;
}

export interface CardHeaderStyleConfig {
  header: ViewStyle;
  headerText: ViewStyle;
  subtitle: ViewStyle;
  headerAction: ViewStyle;
}

export interface CardContentStyleConfig {
  content: ViewStyle;
}

export interface CardFooterStyleConfig {
  footer: ViewStyle;
  footerInner: ViewStyle;
}

export interface CardMediaStyleConfig {
  media: ImageStyle;
}

// ============================================================================
// Constants
// ============================================================================

const PADDING_MAP: Record<CardPadding, number> = {
  none: 0,
  sm: spacing[8],
  md: spacing[12],
  lg: spacing[16],
  xl: spacing[24],
  '2xl': spacing[32],
};

// Card radius (Scaffald/SaaS#1006). The interface scale has three steps, 2 / 4 /
// 7, and a card uses the top two: `sm` is the 4px step for a dense card inside
// another surface, and every other name is the 7px card corner. `md` through
// `3xl` are kept for the callers that pass them and all resolve to 7; there is
// no rounder card, on purpose. The iOS sheet radii in `borders.ts` are not for
// cards.
const RADIUS_STEP: Record<CardRadius, "m" | "l"> = {
  sm: "m", // 4
  md: "l", // 7
  lg: "l", // 7
  xl: "l", // 7
  '2xl': "l", // 7
  '3xl': "l", // 7
};

/** The radius a card radius name resolves to. */
export function getCardRadius(radius: CardRadius, tokens: Theme = defaultTheme): number {
  return tokens.borderRadius[RADIUS_STEP[radius]];
}

// Elevation names onto the shadow scale. `soft` and `glass` are kept for their
// callers and land on the nearest step, so every elevated card shares one
// shadow language with the overlays (surface.ts).
const SHADOW_KEY: Record<CardElevation, "xs" | "s" | "m"> = {
  sm: "xs",
  md: "s",
  lg: "m",
  soft: "s",
  glass: "xs",
};

// ============================================================================
// Style Factory Functions
// ============================================================================

/** Interaction state for a pressable card. All optional. */
export interface CardInteractionState {
  hovered?: boolean;
  focusVisible?: boolean;
}

/**
 * Get card styles based on variant, padding, radius, elevation, and state.
 *
 * Every variant shares the surface language in `surface.ts`: the same fill,
 * the same hairline, the same radius. They differ only in how they separate
 * from the page:
 *
 * - `outlined` (default): the hairline alone.
 * - `elevated` / `surface`: a quieter hairline plus a shadow from `elevation`.
 * - `filled`: a tinted fill and no edge, for a group inside another surface.
 * - `glass`: the outlined card on a translucent fill, for content over imagery.
 */
export function getCardStyles(
  variant: CardVariant,
  padding: CardPadding,
  radius: CardRadius,
  elevation: CardElevation,
  isPressed: boolean,
  disabled: boolean,
  theme: ResolvedThemeMode = 'light',
  glassMaterial?: GlassMaterial,
  interaction: CardInteractionState = {},
  /** From `useThemeTokens()`: the brand's colours, corners and shadows. */
  tokens: Theme = defaultTheme,
): CardStyleConfig {
  void glassMaterial;
  const { colors, boxShadows } = tokens;
  const baseStyle: ViewStyle = {
    backgroundColor: getSurfaceFill(theme, tokens),
    borderRadius: getCardRadius(radius, tokens),
    padding: PADDING_MAP[padding],
    overflow: "hidden",
  };

  let container: ViewStyle;
  let baseShadow = "none";
  switch (variant) {
    case "surface":
    case "elevated": {
      const key = SHADOW_KEY[elevation];
      baseShadow = boxShadows[key];
      container = {
        ...baseStyle,
        borderWidth: borderWidth.thin,
        borderColor: colors.border[theme].subtle,
        ...getShadowStyle(key, tokens),
      };
      break;
    }
    case "outlined":
      container = {
        ...baseStyle,
        borderWidth: borderWidth.thin,
        borderColor: getSurfaceHairline(theme, tokens),
      };
      break;
    case "filled":
      container = {
        ...baseStyle,
        backgroundColor: colors.bg[theme].subtle,
      };
      break;
    case "glass": {
      // Quiet by design. `glass` used to be a blurred, shadowed Liquid Glass
      // panel; the redesign keeps the name (110 callers) but renders it as the
      // outlined card on a translucent fill, so it still reads over a map or a
      // photograph. Callers that need the blurred material use GlassSurface.
      container = {
        ...baseStyle,
        backgroundColor: theme === "dark" ? colors.bg.dark.glassFallback : colors.bg.light.glassThick,
        borderWidth: borderWidth.thin,
        borderColor: getSurfaceHairline(theme, tokens),
      };
      break;
    }
    default:
      container = baseStyle;
  }

  // Interaction: a hovered card darkens its fill a step and firms its edge; a
  // pressed one goes a step further. No scale, no bounce: the colour carries it.
  const interactive = !disabled;
  if (interactive && interaction.hovered && !isPressed) {
    container.backgroundColor =
      variant === "filled" ? colors.bg[theme].muted : getSurfaceHoverFill(theme, tokens);
    if (container.borderWidth) container.borderColor = colors.border[theme].emphasis;
  }

  const pressed: ViewStyle | undefined = isPressed && interactive
    ? {
      backgroundColor: getSurfacePressedFill(theme, tokens),
      ...(container.borderWidth ? { borderColor: colors.border[theme].emphasis } : null),
    }
    : undefined;

  const focus = getFocusRingStyle(theme, !!interaction.focusVisible && interactive, baseShadow, tokens);
  if (interaction.focusVisible && interactive) Object.assign(container, focus);

  const disabledStyle: ViewStyle | undefined = disabled
    ? {
      opacity: 0.5,
    }
    : undefined;

  return {
    container,
    pressed,
    disabled: disabledStyle,
  };
}

/**
 * Get card header styles
 */
export function getCardHeaderStyles(): CardHeaderStyleConfig {
  return {
    // Header, content and footer share a 16px inset so their left edges line
    // up; the header gives up most of its bottom inset to the content below.
    header: {
      paddingHorizontal: spacing[16],
      paddingTop: spacing[16],
      paddingBottom: spacing[4],
    },
    headerText: {
      flex: 1,
    },
    subtitle: {
      marginTop: spacing[4],
    },
    headerAction: {
      marginLeft: spacing[12],
    },
  };
}

/**
 * Get card content styles based on padding
 */
export function getCardContentStyles(
  padding: CardPadding,
): CardContentStyleConfig {
  return {
    content: {
      padding: PADDING_MAP[padding],
    },
  };
}

/**
 * Get card footer styles based on alignment
 */
export function getCardFooterStyles(
  align: "left" | "center" | "right" | "space-between",
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme,
): CardFooterStyleConfig {
  const alignMap: Record<string, ViewStyle["justifyContent"]> = {
    left: "flex-start",
    center: "center",
    right: "flex-end",
    "space-between": "space-between",
  };

  return {
    footer: {
      paddingHorizontal: spacing[16],
      paddingVertical: spacing[12],
      borderTopWidth: borderWidth.thin,
      borderTopColor: getSurfaceDivider(theme, tokens),
    },
    footerInner: {
      flexDirection: "row",
      justifyContent: alignMap[align],
      alignItems: "center",
      gap: spacing[8],
    },
  };
}

/**
 * Get card media styles based on height
 */
export function getCardMediaStyles(height: number): CardMediaStyleConfig {
  return {
    media: {
      width: "100%" as unknown as number, // 100% works on web, cast for RN types
      height,
    },
  };
}
