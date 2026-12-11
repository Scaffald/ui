/**
 * Site navigation subpath export: what a site's header, menus and breadcrumb
 * are drawn with, without the other components.
 *
 * An app that splits its code by route draws its navigation in the bundle
 * every page loads, where the main entry would bring every component with it
 * (see `theme-only.ts`, which is for the providers).
 *
 * @example
 * import { Breadcrumb, NavItem } from '@scaffald/ui/navigation'
 */

export { Breadcrumb } from './components/Breadcrumb'
export type {
  BreadcrumbItemData,
  BreadcrumbProps,
} from './components/Breadcrumb'
export { NavItem } from './components/NavItem'
export type { NavItemProps } from './components/NavItem'
