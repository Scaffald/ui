/**
 * Sidebar taxonomy for the Storybook (Scaffald/SaaS#1483, lane "preview").
 *
 * Story files carry their own `title` — most still say `Components/<Name>` —
 * and the component lanes own those files. Rather than rewrite every title,
 * `main.ts` wraps the CSF indexer so `Components/<Name>` is filed under the
 * category below at index time. A story that already declares a category
 * (`Actions/Button`) is left alone, and a component missing from this map
 * stays under `Components/` so nothing ever disappears from the sidebar.
 *
 * Story ids follow the indexed title (`actions-button--primary`), so the leaf
 * name — the last title segment — is the stable thing to match on.
 *
 * Sort order of the sidebar's top level. Anything not listed sorts after.
 */
export const CATEGORY_ORDER = [
  'Introduction',
  'Foundations',
  'Actions',
  'Forms',
  'Surfaces',
  'Data display',
  'Navigation',
  'Patterns',
  'Components',
  'Examples',
  'Playground',
] as const

export type Category = (typeof CATEGORY_ORDER)[number]

/** Component leaf name -> category. */
export const COMPONENT_CATEGORY: Record<string, Category> = {
  // Foundations: the primitives every screen is built from
  Typography: 'Foundations',
  Icon: 'Foundations',
  Icons: 'Foundations',
  IconCircle: 'Foundations',
  Layout: 'Foundations',
  'Screen primitives': 'Foundations',
  'Liquid Glass': 'Foundations',

  // Actions: things you press
  Button: 'Actions',
  TextLink: 'Actions',
  ToolbarButton: 'Actions',
  SocialButton: 'Actions',
  SocialLoginGroup: 'Actions',
  AppStoreButton: 'Actions',
  TradeControls: 'Actions',
  EditMenu: 'Actions',
  ActionSheet: 'Actions',

  // Forms: things you type into, pick or toggle
  Input: 'Forms',
  'Field Anatomy': 'Forms',
  FieldError: 'Forms',
  HelperText: 'Forms',
  Form: 'Forms',
  Address: 'Forms',
  PhoneNumberInput: 'Forms',
  PasswordStrength: 'Forms',
  Dropdown: 'Forms',
  ResponsiveSelect: 'Forms',
  SearchSelect: 'Forms',
  Checkbox: 'Forms',
  CheckboxTree: 'Forms',
  Radio: 'Forms',
  Toggle: 'Forms',
  Slider: 'Forms',
  GlassSlider: 'Forms',
  NumericStepper: 'Forms',
  SegmentedControl: 'Forms',
  SelectionCard: 'Forms',
  DatePicker: 'Forms',
  DatePickerBase: 'Forms',
  DatePickerDay: 'Forms',
  DatePickerHeader: 'Forms',
  FileUpload: 'Forms',
  UploadSurface: 'Forms',
  ImagePicker: 'Forms',
  RichTextEditor: 'Forms',
  'iOS 26 Controls': 'Forms',

  // Surfaces: containers, overlays and feedback that sits on top
  Card: 'Surfaces',
  DiscoverCard: 'Surfaces',
  GlassPanel: 'Surfaces',
  GlassWidget: 'Surfaces',
  Accordion: 'Surfaces',
  Alert: 'Surfaces',
  Toast: 'Surfaces',
  Modal: 'Surfaces',
  Sheet: 'Surfaces',
  Popover: 'Surfaces',
  Tooltip: 'Surfaces',
  AnchoredOverlay: 'Surfaces',
  LoadingOverlay: 'Surfaces',
  CookieConsent: 'Surfaces',

  // Data display
  Avatar: 'Data display',
  Chip: 'Data display',
  Chart: 'Data display',
  Metric: 'Data display',
  List: 'Data display',
  ListItem: 'Data display',
  NotificationListItem: 'Data display',
  Table: 'Data display',
  ProgressBar: 'Data display',
  Spinner: 'Data display',
  Skeleton: 'Data display',
  StatusIndicator: 'Data display',

  // Navigation
  Breadcrumb: 'Navigation',
  Pagination: 'Navigation',
  Sidebar: 'Navigation',
  Tabs: 'Navigation',
  Stepper: 'Navigation',
  ListToolbar: 'Navigation',
  'iOS 26 Toolbar': 'Navigation',
  ToolbarSearchBar: 'Navigation',
  SearchAccessory: 'Navigation',

  // Patterns: composed, opinionated blocks
  Lane: 'Patterns',
  ScreenHeader: 'Patterns',
  SaaSSectionHeader: 'Patterns',
  AppearanceThemeCard: 'Patterns',
  SettingsFormField: 'Patterns',
  SettingsIntegrationsGrid: 'Patterns',
  SettingsNotificationTable: 'Patterns',
  SettingsPageLayout: 'Patterns',
  SettingsSectionHeader: 'Patterns',
  SettingsTeamTable: 'Patterns',
  SettingsToggleCard: 'Patterns',
}

/** Top-level groups that are renamed wholesale (prefix -> new prefix). */
const PREFIX_REMAP: Array<[string, string]> = [
  ['Tokens/', 'Foundations/Tokens/'],
  ['Widgets/', 'Patterns/Widgets/'],
]

/**
 * Map a story title onto the category taxonomy. Pure and idempotent: a title
 * that is already categorised comes back unchanged.
 */
export function categorizeTitle(title: string): string {
  if (title.startsWith('Components/')) {
    const rest = title.slice('Components/'.length)
    const leaf = rest.split('/')[0]
    const category = COMPONENT_CATEGORY[leaf]
    return category ? `${category}/${rest}` : title
  }
  for (const [from, to] of PREFIX_REMAP) {
    if (title.startsWith(from)) return to + title.slice(from.length)
  }
  return title
}
