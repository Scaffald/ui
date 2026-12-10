---
sidebar_position: 3
---

# Theming

Learn how to customize Scaffald UI to match your brand and design system.

## Theme Provider

Wrap your app with the `ThemeProvider` to enable theming. You can use it in **uncontrolled** mode (provider owns state and persistence) or **controlled** mode (your app owns state and passes `theme` + `onThemeChange`).

### Uncontrolled (default)

```tsx
import { ThemeProvider } from '@scaffald/ui';

export default function App() {
  return (
    <ThemeProvider initialTheme="system">
      {/* Your app content */}
    </ThemeProvider>
  );
}
```

- `initialTheme` can be `'light' | 'dark' | 'system'`. Default is `'system'`.
- Theme is persisted (localStorage on web, AsyncStorage on native) under the key `beyond-ui-theme`.
- System appearance changes are respected when preference is `'system'`.

### Controlled mode (single source of truth)

When your app already has its own theme context, pass the current resolved theme and a change handler so the UI package follows your app's theme:

```tsx
import { ThemeProvider } from '@scaffald/ui';

function AppWithOwnTheme() {
  const { theme, setTheme } = useMyAppTheme();
  const resolved = theme === 'earth' ? 'light' : theme;

  return (
    <ThemeProvider
      theme={resolved}
      onThemeChange={(pref) => setTheme(pref === 'system' ? getSystemTheme() : pref)}
    >
      {/* Your app content */}
    </ThemeProvider>
  );
}
```

- Use **one theme source per app**. Either the app drives theme (controlled) or `ThemeProvider` drives it (uncontrolled).
- **forsured-web:** App `ThemeProvider` is the source; `BeyondUIProvider` uses controlled `ThemeProvider` (earth maps to light for UI).
- **scaffald app:** `UniversalThemeProvider` (scf-core) is the source; a bridge uses `useThemeSetting()` and renders `ThemeProvider` with `theme` and `onThemeChange`.

## A brand: your colours and typefaces

`ThemeProvider` switches light and dark. To put the kit in another brand's colours and fonts, build a theme with `createTheme` and pass it as `brand`:

```tsx
import { createTheme, ThemeProvider } from '@scaffald/ui';

const brand = createTheme({
  colors: {
    // A ramp, 50 to 900. Any steps you leave out keep the kit's value.
    primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' },
  },
  fonts: {
    // One registered face per weight, the way expo-font loads them…
    body: { 400: 'Inter_400Regular', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' },
    // …or a family that carries its own weights.
    heading: 'Fraunces',
  },
});

export default function App() {
  return <ThemeProvider brand={brand}>{/* … */}</ThemeProvider>;
}
```

Create the theme once, outside render.

- **Ramps reach the semantic tokens.** `text.emphasis`, `fg.active`, `border.focus`, the focus ring and the filled-button ground are each a step of a ramp. In a theme they are the same step of your ramp, in light and in dark. Tokens that are not on a ramp (white, the glass materials) do not change.
- **To set one token outright, name it:** `createTheme({ colors: { bg: { light: { subtle: '#f6f4ef' } } } })`. That wins over the ramp.
- **Fonts.** A string is a family with its own weights: the kit keeps asking for `fontWeight`. A map is one face per weight: the kit picks the nearest face and sets `fontWeight: '400'`, so a bold face is not emboldened again. Roles are `heading`, `body`, `serif` and `mono`. The kit does not load fonts; register them as you already do.
- **Sizes.** `fontScale` sets the seven steps the kit's type is set on (`step1` 11 to `display` 42), and `radii` the three corner steps (`sm` 2, `md` 4, `lg` 7). Every named size is one of those steps, so it follows: `createTheme({ fontScale: { step3: 16 }, radii: { md: 6 } })` makes body text 16 and every control corner 6. A text style keeps its leading: its line height changes in proportion. To set one style outright, name it under `typography`; that is applied last.
- **A nested provider inherits the brand** unless it is given its own.
- `createTheme()` with nothing to change returns `defaultTheme`, the kit's own tokens.

Inside a component, `useTheme()` returns the brand's tokens for the current mode, plus `font(role, weight)` for text set by hand. Style builders that pick the mode themselves use `useThemeTokens()`.

### Inside a page you already have

By default the provider wraps its children in a `flex: 1` view painted with the theme's ground, and on web sets the page's background and `color-scheme`. That suits an app the kit owns. For a site adopting the kit a section at a time, or a widget on someone else's page, pass `embedded`: the provider then supplies the theme and nothing else. It adds no element and leaves the page's background and scheme alone.

```tsx
<ThemeProvider embedded brand={brand} theme="light" onThemeChange={() => {}}>
  <App />
</ThemeProvider>
```

For a server-rendered or statically exported page, control the mode as above (`theme` with `onThemeChange`). An uncontrolled provider starts from the device's colour scheme and a saved preference, which the server cannot know, so its first client render can differ from the HTML.

### Which components follow a brand

A component follows the brand once it reads its tokens from the theme instead of importing them. Button does. The rest are being moved one family at a time; `src/theme/staticTokenImports.json` lists the files still to do, and a test keeps that list from growing.

## In an app that splits its code by route

Mount the providers from `@scaffald/ui/theme`, not from the main entry:

```tsx
import { ThemeProvider, LinkProvider, createTheme } from '@scaffald/ui/theme'
```

The providers sit at the root of an app, in the bundle every page loads. Imported from `@scaffald/ui` they bring the package's main entry into that bundle, and a bundler that splits by route then puts every component any page uses beside it. The theme entry brings only the tokens. It hands out the same context the components read, so pages go on importing components from `@scaffald/ui`.

## Using the Theme

Access the current theme in any component:

```tsx
import { useThemeContext } from '@scaffald/ui';

function MyComponent() {
  const { theme, setTheme } = useThemeContext();

  return (
    <View>
      <Text>Current theme: {theme}</Text>
      <Button onPress={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </Button>
    </View>
  );
}
```

## Color Tokens

Scaffald UI uses semantic color tokens that automatically adapt to light/dark themes:

```tsx
import { colors, useThemeContext } from '@scaffald/ui';

function ThemedComponent() {
  const { theme } = useThemeContext();

  return (
    <View style={{
      backgroundColor: colors.bg[theme].default,
      borderColor: colors.border[theme].default,
    }}>
      <Text style={{ color: colors.text[theme].primary }}>
        Themed Content
      </Text>
    </View>
  );
}
```

### Color Token Structure

```typescript
colors.{semantic}.{theme}.{variant}
```

**Semantic Categories:**
- `bg` - Backgrounds
- `text` - Text colors
- `border` - Borders
- `fg` - Foregrounds
- `icon` - Icons

**Themes:**
- `light`
- `dark`

**Variants:**
- `default`
- `subtle`
- `muted`
- `primary`
- `secondary`
- `success`
- `warning`
- `error`
- `info`

### Examples

```tsx
// Background colors
colors.bg[theme].default      // Main background
colors.bg[theme].subtle       // Subtle background
colors.bg[theme].primary      // Primary brand background

// Text colors
colors.text[theme].primary    // Primary text
colors.text[theme].secondary  // Secondary text
colors.text[theme].muted      // Muted text

// Border colors
colors.border[theme].default  // Default borders
colors.border[theme].primary  // Primary borders
```

## Custom Themes

See [A brand: your colours and typefaces](#a-brand-your-colours-and-typefaces) above: `createTheme` builds the theme and `ThemeProvider brand` applies it.

## Typography Tokens

Use typography tokens for consistent text styling:

```tsx
import { typography } from '@scaffald/ui';

<Text style={typography.h1}>Heading 1</Text>
<Text style={typography.body}>Body text</Text>
<Text style={typography.caption}>Caption text</Text>
```

Available typography variants:
- `h1`, `h2`, `h3`, `h4`, `h5`, `h6` - Headings
- `body`, `bodyLarge`, `bodySmall` - Body text
- `caption` - Small text
- `label` - Form labels

## Spacing Tokens

Use spacing tokens for consistent layouts:

```tsx
import { spacing } from '@scaffald/ui';

<Stack gap={spacing[4]} padding={spacing[6]}>
  {/* Content */}
</Stack>
```

Spacing scale (in pixels):
- `spacing[0]` = 0
- `spacing[1]` = 4
- `spacing[2]` = 8
- `spacing[3]` = 12
- `spacing[4]` = 16
- `spacing[5]` = 20
- `spacing[6]` = 24
- `spacing[8]` = 32
- `spacing[10]` = 40
- `spacing[12]` = 48
- `spacing[16]` = 64

## Shadow Tokens

Apply consistent shadows:

```tsx
import { shadows } from '@scaffald/ui';

<Card style={shadows.md}>
  {/* Content */}
</Card>
```

Shadow levels:
- `shadows.sm` - Small shadow
- `shadows.md` - Medium shadow
- `shadows.lg` - Large shadow
- `shadows.xl` - Extra large shadow

## Responsive Design

Use breakpoints for responsive layouts:

```tsx
import { breakpoints } from '@scaffald/ui';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: breakpoints.lg, // 1024px
  },
});
```

Breakpoints:
- `breakpoints.sm` = 640px
- `breakpoints.md` = 768px
- `breakpoints.lg` = 1024px
- `breakpoints.xl` = 1280px
- `breakpoints.2xl` = 1536px

## Dark Mode

Scaffald UI components automatically adapt to dark mode when you change the theme:

```tsx
import { useThemeContext, Button } from '@scaffald/ui';

function ThemeToggle() {
  const { theme, setTheme } = useThemeContext();

  return (
    <Button
      onPress={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      iconStart={theme === 'light' ? <MoonIcon /> : <SunIcon />}
    >
      {theme === 'light' ? 'Dark' : 'Light'} Mode
    </Button>
  );
}
```

## System Theme Detection

Respect user's system preferences:

```tsx
import { useColorScheme } from 'react-native';
import { ThemeProvider } from '@scaffald/ui';

export default function App() {
  const systemTheme = useColorScheme();

  return (
    <ThemeProvider initialTheme={systemTheme || 'light'}>
      {/* Your app */}
    </ThemeProvider>
  );
}
```

## Best Practices

1. **Always use theme tokens** - Don't hardcode colors
2. **Test both themes** - Ensure your UI works in light and dark modes
3. **Respect system preferences** - Allow users to choose their preferred theme
4. **Use semantic tokens** - Use `colors.text[theme].primary` instead of `#000000`
5. **Consistent spacing** - Use spacing tokens for all margins and padding

## Next Steps

- [Design Tokens Overview](../tokens/overview)
- [Color Tokens](../tokens/colors)
- [Typography Tokens](../tokens/typography)
- [Component Examples](../examples/forms)
