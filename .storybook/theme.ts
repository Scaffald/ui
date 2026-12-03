/**
 * Storybook chrome themes, built from the kit's own tokens so the manager,
 * the docs pages and the canvas read as one product.
 *
 * Teal is the interactive accent (selection, focus, links); amber is never
 * used for chrome — it is reserved for priority/context (Scaffald/SaaS#983).
 * Grounds are the warm stone ramp the app uses, not Storybook's cool greys.
 *
 * Shared by manager.ts (sidebar/toolbar) and preview.tsx (docs pages).
 */
import { create } from 'storybook/internal/theming'
import { colors } from '../src/tokens/colors'

const BODY_FONT = "Roboto, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
const MONO_FONT = "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

/**
 * The brand lockup. Storybook renders `brandTitle` as HTML when there is no
 * `brandImage`, which lets the wordmark use the kit's display face instead of
 * a flattened image. The logo path is relative so the build works under any
 * base path (ui.scaffald.com/storybook/).
 */
function brandTitle(mode: 'light' | 'dark') {
  const ink = colors.text[mode].primary
  const muted = colors.text[mode].tertiary
  return `<span style="display:inline-flex;align-items:center;gap:10px;line-height:1">
  <img src="./scaffald-logo.svg" width="22" height="22" alt="" style="display:block" />
  <span style="font-family:'Scaffald Display','Scaffald Display Fallback',Georgia,serif;font-size:23px;font-weight:600;letter-spacing:-0.01em;color:${ink}">Scaffald</span>
  <span style="font-family:${BODY_FONT};font-size:10.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${muted};padding:3px 6px;border:1px solid ${colors.border[mode].default};border-radius:4px;margin-left:-2px">UI</span>
</span>`
}

function build(mode: 'light' | 'dark') {
  const text = colors.text[mode]
  const bg = colors.bg[mode]
  const border = colors.border[mode]
  // Teal at the step that clears contrast on this ground (text.emphasis is
  // primary[600] in light, primary[300] in dark).
  const accent = text.emphasis

  return create({
    base: mode,

    brandTitle: brandTitle(mode),
    // Relative: from ui.scaffald.com/storybook/ the logo goes back to the docs home.
    brandUrl: '../',
    brandTarget: '_self',

    colorPrimary: accent,
    // The selected sidebar row is filled with colorSecondary under white text,
    // so it is the brand teal (primary[500], 5.6:1 with white) in both modes —
    // the lighter dark-mode text teal would put white on a pale fill.
    colorSecondary: colors.primary[500],

    // Chrome
    appBg: bg.subtle,
    appContentBg: bg.default,
    appPreviewBg: bg.default,
    // Hairlines: dark's `border.default` is tuned for form fields (3.36:1) and
    // is too loud for chrome, so dark uses `subtle` for panel dividers.
    appBorderColor: mode === 'light' ? border.default : border.subtle,
    appBorderRadius: 7,

    // Type
    fontBase: BODY_FONT,
    fontCode: MONO_FONT,
    textColor: text.primary,
    textInverseColor: text.quaternary,
    textMutedColor: text.tertiary,

    // Toolbar
    barBg: bg.default,
    barTextColor: text.tertiary,
    barSelectedColor: accent,
    barHoverColor: accent,

    // Forms (controls panel)
    buttonBg: bg.subtle,
    buttonBorder: border.default,
    booleanBg: bg.muted,
    booleanSelectedBg: bg.default,
    inputBg: bg.default,
    inputBorder: border.default,
    inputTextColor: text.primary,
    inputBorderRadius: 7,
  })
}

export const scaffaldLight = build('light')
export const scaffaldDark = build('dark')

export const scaffaldThemes = { light: scaffaldLight, dark: scaffaldDark } as const
