---
sidebar_position: 1
---

# Installation

Learn how to install and configure Scaffald UI in your Expo or React Native project.

## Prerequisites

- Node.js >= 20.0
- React >= 19.0.0
- React Native >= 0.83.0 (for native apps)
- Expo SDK >= 55.0 (for Expo apps)

## Package Installation

Install Scaffald UI and its peer dependencies:

```bash
# Using npm
npm install @scaffald/ui react react-native

# Using pnpm (recommended)
pnpm add @scaffald/ui react react-native

# Using yarn
yarn add @scaffald/ui react react-native
```

## Expo Setup

If you're using Expo, you'll also need these additional dependencies:

```bash
npx expo install react-native-gesture-handler react-native-safe-area-context react-native-svg
```

Animations are built on React Native's bundled `Animated` API — no extra
Reanimated install or babel plugin is required.

## Web Setup (React Native Web)

For web applications, install `react-native-web`:

```bash
npm install react-native-web
```

### Webpack/Vite Configuration

If using a custom bundler, alias `react-native` to `react-native-web`:

**Webpack:**
```js
module.exports = {
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
    },
  },
};
```

**Vite:**
```js
export default {
  resolve: {
    alias: {
      'react-native': 'react-native-web',
    },
  },
};
```

## Fonts

The kit is set in **Roboto** for everything you read, and on the web its headings use a display serif under the family name `Scaffald Display` (the app ships Cormorant Garamond under that name). If a face is missing the kit falls back to the system sans and Georgia, so loading them is optional but recommended.

```tsx
import { useFonts, Roboto_400Regular, Roboto_500Medium, Roboto_700Bold } from '@expo-google-fonts/roboto';

export default function App() {
  const [fontsLoaded] = useFonts({ Roboto_400Regular, Roboto_500Medium, Roboto_700Bold });
  if (!fontsLoaded) return null;
  return <YourApp />;
}
```

On the web, declare the display face once in your global CSS:

```css
@font-face {
  font-family: 'Scaffald Display';
  src: url('/fonts/CormorantGaramond-Variable.woff2') format('woff2');
  font-weight: 300 700;
  font-display: swap;
}
```

## TypeScript Configuration

Scaffald UI is written in TypeScript and includes type definitions. Ensure your `tsconfig.json` includes:

```json
{
  "compilerOptions": {
    "jsx": "react-native",
    "module": "esnext",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

## Verify Installation

Create a test component to verify everything works:

```tsx
import { Button, Stack, Text } from '@scaffald/ui';

export default function TestScreen() {
  return (
    <Stack gap={16} padding={16}>
      <Text variant="h1">Hello Scaffald UI!</Text>
      <Button variant="filled" color="primary" onPress={() => alert('Works!')}>
        Click Me
      </Button>
    </Stack>
  );
}
```

If you see the styled button and text, you're all set!

## Next Steps

- [Quick Start Tutorial](./quick-start) - Build your first UI
- [Theming Guide](./theming) - Customize colors and tokens
- [Components Overview](../components/overview) - Explore all components
