# Carbon foundation

The KmerHosting public website treats the canonical `carbon-design-system/carbon` repository and current Carbon Design System documentation as the source of truth for component structure and foundations.

## Scope

The goal is not to make custom controls look like Carbon. Use Carbon components and Carbon foundations directly, then add only the layout CSS required for KmerHosting content.

In this repository the components are SolidJS ports of `@carbon/react` (`web/src/carbon/`): they render the same markup and classes as Carbon React, and `@carbon/styles` supplies the CSS. The names below are the Carbon React component names; the Solid components keep them.

## Color and themes

- Use Carbon semantic tokens instead of raw color values.
- Do not redefine `--cds-*` tokens in application Sass.
- The customer-selectable website modes are White and Gray 100.
- Gray 10 and Gray 90 are also emitted so local Carbon theme boundaries and future experiences can use all four official themes.
- Match the operating-system preference when the visitor has not saved a website preference.
- Use `Layer` when Carbon components sit on a contextual surface so fields, tiles and lists receive the correct layer token level.
- High-contrast moments such as the UI Shell, footer and final calls to action use the official Gray 100 theme rather than a custom dark palette.

## UI Shell

- `HeaderContainer` owns responsive SideNav state.
- `HeaderMenuButton` exposes the responsive navigation control.
- Desktop navigation uses Carbon `HeaderNavigation`, `HeaderMenu` and `HeaderMenuItem`.
- Mobile navigation uses Carbon `SideNav`, `SideNavItems`, `SideNavMenu` and `SideNavLink`.
- Account navigation uses Carbon `OverflowMenu`, not a hand-built popover.
- Global header actions use Carbon icons and Carbon action buttons.
- `SkipToContent` must target `#main-content`.

## Typography

- The KmerHosting typefaces are Google Sans Flex for UI text and Roboto Mono for code and monospace content. IBM Plex is not a KmerHosting typeface.
- Carbon supplies layout, components, tokens and type styles (sizes, weights, line heights); the font family is set by KmerHosting, not taken from Carbon's default IBM Plex.
- Public marketing pages can use Carbon expressive fluid display and heading styles.
- Productive type styles remain appropriate for labels, navigation, lists, pricing details and utility content.
- Do not reproduce the Carbon type scale with arbitrary font sizes.

## Grid and spacing

- Use Carbon `Grid` and `Column` for primary page architecture.
- Use Carbon breakpoint mixins for responsive layout changes.
- Use Carbon spacing tokens for margins, padding and gaps.
- Avoid handwritten viewport media queries in application Sass.

## Components

Prefer the Carbon component that already models the interaction:

- `ClickableTile` for linked service surfaces.
- `StructuredList` for product and benefit lists.
- `ContentSwitcher` and `Switch` for pricing views.
- `Accordion` for FAQ and grouped feature disclosure.
- `Breadcrumb` and `Tag` for catalog detail context.
- `Button` and `Link` for actions and navigation.
- Skeleton components for route loading states, with `Layer` only where a nested surface needs a distinct Carbon layer.

Native buttons, inputs, selects, textareas, tables and dialogs are blocked by the source audit in application UI.

## Motion

- Carbon component microinteractions remain Carbon-owned.
- Route entry is an expressive marketing moment and uses Carbon expressive entrance motion.
- Surface state changes use productive Carbon motion.
- Do not introduce custom cubic-bezier curves.
- Respect `prefers-reduced-motion` globally.

## Loading

- Pages are prerendered, so there is no route loading state; islands that wait on data (invoice verification, live prices) show one meaningful Carbon skeleton or loading tile.
- The skeleton visuals are hidden from assistive technology while a visible status message announces that the page is loading.
- Do not add a second spinner or loading overlay to the same route boundary.

## Releases

Release Please runs only after CI succeeds on `main`. It maintains a release PR containing the next version (`version.txt`, `web/package.json`, `server/Cargo.toml`) and `CHANGELOG.md`; merging that PR publishes the matching `v<version>` GitHub release.

Pull request titles must follow Conventional Commits. Use `fix:` for a patch, `feat:` for a minor release, and `feat!:` or another type with `!` for a breaking major release.

There is intentionally no update button in the website. Deployment, rollback and release publication are infrastructure responsibilities rather than visitor-facing application actions.

## Guardrail

Run:

```bash
bun run check
```

Run it in `web/`. This executes the Carbon conformance audit, the catalog, translation, live catalog and islands checks, the TypeScript check and the production build. The audit is a source-level guardrail and complements visual, accessibility and browser testing; it does not replace them.
