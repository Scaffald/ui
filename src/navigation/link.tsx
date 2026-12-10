/**
 * Links — a control that goes somewhere is a real link.
 *
 * A component that takes `href` (Button, TextLink, a Breadcrumb crumb) renders
 * as a link: on the web an `<a href>` a visitor can open in a new tab, copy,
 * or follow without JavaScript, and that a crawler can read; on a device it
 * opens the address.
 *
 * The kit does not know the app's router. An app that has one hands it over
 * once, and every kit link then navigates through it:
 *
 * ```tsx
 * import { Link } from 'expo-router'
 *
 * <LinkProvider
 *   component={({ href, children, ...rest }) => (
 *     <Link href={href} asChild {...rest}>{children}</Link>
 *   )}
 * >
 *   <App />
 * </LinkProvider>
 * ```
 *
 * The component receives the kit's own pressable as its one child and must
 * render it (cloning the href and press handler onto it, as `asChild` links
 * do), so the control keeps its look, its focus ring and its hit target.
 * With no provider a link is a plain one: the browser follows the anchor, and
 * a device opens the address with `Linking`.
 */

import {
  createContext,
  useCallback,
  useContext,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Linking, Platform, type GestureResponderEvent } from 'react-native'

export type LinkTarget = '_self' | '_blank'

export interface LinkComponentProps {
  href: string
  target?: LinkTarget
  rel?: string
  /** The kit's pressable. Render it; do not wrap it in another control. */
  children: ReactElement
}

export type LinkComponent = ComponentType<LinkComponentProps>

const LinkContext = createContext<LinkComponent | null>(null)

export interface LinkProviderProps {
  /** The app's router link, adapted to take the kit's pressable as its child. */
  component: LinkComponent
  children: ReactNode
}

export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>
}

/** What a component that can be a link accepts. */
export interface LinkProps {
  /** Where this goes. With it the control is a link, not a button. */
  href?: string
  /** `_blank` opens a new tab on the web. */
  target?: LinkTarget
  /** Defaults to `noopener noreferrer` for `_blank`. */
  rel?: string
}

export interface UseLinkOptions extends LinkProps {
  /** A disabled control is not a link: it has nowhere to go. */
  disabled?: boolean
  onPress?: ((event: GestureResponderEvent) => void) | (() => void) | null
}

export interface UseLinkResult {
  /** Whether the control should present as a link. */
  isLink: boolean
  /** Spread onto the pressable, after its own props. Empty when not a link. */
  linkProps: Record<string, unknown>
  /** Wrap the finished pressable; returns it unchanged when not a link. */
  wrap: (pressable: ReactElement) => ReactElement
}

const NOT_A_LINK: UseLinkResult = { isLink: false, linkProps: {}, wrap: (pressable) => pressable }

export function useLink({ href, target, rel, disabled, onPress }: UseLinkOptions): UseLinkResult {
  const Component = useContext(LinkContext)
  const resolvedRel = rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)

  const openOnDevice = useCallback(
    (event: GestureResponderEvent) => {
      ;(onPress as ((event: GestureResponderEvent) => void) | undefined)?.(event)
      if (href && !event?.defaultPrevented) Linking.openURL(href).catch(() => {})
    },
    [href, onPress]
  )

  if (!href || disabled) return NOT_A_LINK

  if (Component) {
    return {
      isLink: true,
      linkProps: { accessibilityRole: 'link', role: 'link' },
      wrap: (pressable) => (
        <Component href={href} target={target} rel={resolvedRel}>
          {pressable}
        </Component>
      ),
    }
  }

  if (Platform.OS === 'web') {
    // react-native-web renders a view with `href` as an anchor.
    const hrefAttrs = target || resolvedRel ? { target, rel: resolvedRel } : undefined
    return {
      isLink: true,
      linkProps: { accessibilityRole: 'link', role: 'link', href, hrefAttrs },
      wrap: (pressable) => pressable,
    }
  }

  return {
    isLink: true,
    linkProps: { accessibilityRole: 'link', role: 'link', onPress: openOnDevice },
    wrap: (pressable) => pressable,
  }
}
