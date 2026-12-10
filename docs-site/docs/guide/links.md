---
sidebar_position: 4
---

# Links

A control that goes somewhere should be a real link. On the web that means an `<a href>`: a visitor can open it in a new tab, copy its address, or follow it before JavaScript has loaded, and a crawler can read it. A button with an `onPress` that calls a router is none of those.

## `href`

`Button`, `TextLink` and the crumbs of a `Breadcrumb` take `href`. With it the control is a link that keeps its look:

```tsx
<Button href="/events" variant="filled">See events</Button>
<TextLink href="/news">All news</TextLink>
<Button href="https://example.org" target="_blank">Example</Button>
```

- On the web it renders as an anchor with the role `link`. `target="_blank"` gets `rel="noopener noreferrer"` unless you pass `rel`.
- On a device it opens the address with `Linking`.
- `onPress` still runs.
- A disabled or loading control is not a link: it renders no `href`.

## Your router

The kit does not know your router. Hand it over once and every kit link navigates through it:

```tsx
import { Link } from 'expo-router'
import { LinkProvider } from '@scaffald/ui'

<LinkProvider
  component={({ href, children, ...rest }) => (
    <Link href={href} asChild {...rest}>
      {children}
    </Link>
  )}
>
  <App />
</LinkProvider>
```

The component receives one child and must render it, putting the address and its press handler onto it, as `asChild` links do. That child hands them to the kit's own pressable, so the control keeps its look, its focus ring, its hit target and its own `onPress` (which runs first). A `style` the router adds is not applied. Without a provider, a link is a plain one: the browser follows the anchor.

## In your own components

`useLink` is what the kit's components use:

```tsx
const link = useLink({ href, target, disabled, onPress })

return link.wrap(
  <Pressable accessibilityRole="button" onPress={onPress} {...link.linkProps}>
    …
  </Pressable>
)
```

Spread `linkProps` after the pressable's own props (it sets the role), and return what `wrap` gives back.
