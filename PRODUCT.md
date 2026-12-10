# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

`@scaffald/ui` exists to build Scaffald, a hiring platform for the construction trades. It is Scaffald's own system; outside adopters of the npm package are incidental.

Two primary audiences, weighted equally:

- **Workers and job seekers.** Tradespeople looking for work, mostly on a phone, often on or near a job site: outdoors, in bright light, between tasks, sometimes with gloves or dirty hands. Their job is to find a role, apply, and know where each application stands.
- **Employers and recruiters.** Office staff running hiring from a desk on desktop web: posting jobs, working an applicant pipeline, ordering background checks, managing a team and an organisation.

Secondary audiences that share the same app: screening partners (background-check providers) and Scaffald admins.

## Product Purpose

Scaffald connects construction employers with tradespeople and carries the hire through: job posting and browsing, applications and pipeline stages, screening, messaging, and organisation management. The component library succeeds when a screen built from it is scannable at a glance in both situations above, behaves the same in light and dark, and feels at home on web, iOS and Android without per-screen rework.

## Positioning

Not confirmed in the init interview. Candidates visible in the repository, to be confirmed before any Persuade-mode work relies on them:

- Statistics shown to workers carry their basis ("Median of 31 applications") and are suppressed under 25 applications rather than rounded.
- Talent search keeps candidates anonymous until a contact request is accepted.

## Operating Context

- One Expo codebase ships web, iOS and Android. Web is server-rendered; a drawer becomes persistent at 800px and desktop starts at 1280px.
- Sections of the app are reached from a drawer; a section's sub-pages are a folder-tab strip in the shell.
- Signed-in work is task-first (Operate): lists, tables, kanban lanes, forms, settings. Role switching lives on the account row.
- Light and dark themes both ship. Dark is gated by `EXPO_PUBLIC_DARK_MODE` in the app.
- The published design-system brief lives in the SaaS repo at `docs/design-system/` and is generated from this package's tokens.

## Capabilities and Constraints

- Styling is inline styles resolved from tokens: `colors.<role>[theme].<variant>`; the theme is always passed. No CSS-in-JS runtime, no Tailwind.
- Viewport widths are read through `useResponsive()`, never `useWindowDimensions`.
- The spacing scale has fixed indices only (0, 2, 4, 6, 8, 10, 12, 16, 20, 24, …); there is no `spacing[3]`.
- Native Roboto has no 600 weight; semibold renders as Medium on native, so 500 versus 600 cannot be the only distinction between two things.
- The display serif sets headings on web only; native headings stay on Roboto until the serif is proven legible on a phone outdoors.
- `packages/scf-core/features` in the consuming app still carries a large number of literal styling values; a ratchet holds the count from rising.
- Terminology: worker, employer, recruiter, screening partner, admin; application, stage, pipeline; Office (the employer workspace); organisation.

## Brand Commitments

- Name: Scaffald. The mark and wordmark are the brand's own files; the wordmark's teal and cyan-to-teal gradient are not interface tokens.
- Voice: plain, specific, unhurried. Sentence case everywhere; the only uppercase is the small kicker above a title or metric. Verb-first buttons. No exclamation marks, no sales voice, no emoji in product copy.
- Two accents, each with a job (decided on Scaffald/SaaS#983): teal is the interactive accent (links, selected and active states, focus, the brand); amber is priority and context (caution, act-on-this, the kicker). No third accent.
- Attention is not error: overdue or stale is amber; broken is the error ramp.
- Icons are Lucide stroke icons through the `Icon` wrapper. No filled glyphs, no emoji.

## Evidence on Hand

- Tokens: `src/tokens/` (colours, typography, spacing, borders, shadows, breakpoints, animations, glass).
- 106 component folders under `src/components/`, with stories under `src/stories/` and a built Storybook.
- The design-system brief and measured contrast notes: `docs/design-system/project/README.md` and `tokens.json` in the SaaS repo.
- Constraint doc for agents: `.radium/scaffald-ui.md` in the SaaS repo.
- No testimonials, customer logos, benchmarks or pricing claims are recorded here; do not fabricate them.

## Product Principles

1. **Both sides, one system.** A component must work for a tradesperson on a phone in daylight and for a recruiter at a desk; neither is the fallback.
2. **Figures are figures.** When a number is the point of a screen it is set as data, with its basis stated, never buried in a sentence.
3. **Colour has a job.** Teal means interactive, amber means act on this, the error ramp means it failed. A status that must be told apart carries a word or icon as well as a colour.
4. **Say what happened and what to do.** Copy states the fact and the next step, without selling.
5. **One codebase, native manners.** The same component respects each platform's conventions rather than forcing web patterns onto a phone.

## Accessibility & Inclusion

- WCAG 2.1 AA is the stated target for the library.
- Touch targets are 44px.
- Reduced motion is honoured.
- Known gap: the library's own focus ring is `primary-500` (5.55:1 on white), but the consuming app's `global.css` still forces a `primary-300` outline, which is 2.4:1 on white and below the 3:1 floor for a focus mark.
- Outdoor, bright-light phone use is a real condition for half the audience; low-contrast text and colour-only status are product risks, not polish.
