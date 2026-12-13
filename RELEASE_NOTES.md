# ElloraUI 0.2.0 — Release Notes

**Status:** release candidate, prepared 2026-12-13. Not yet published.

## Highlights

ElloraUI 0.2.0 adds the **Cards** family: nine production surfaces for
dashboards, marketing pages, directories and commerce. The release also moves
component documentation into the catalogue shell and refreshes the site
chrome.

## `@elloraui/ui` 0.2.0

### Cards

| Component | What it is |
| --- | --- |
| `Card` | The foundation surface, with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` and `CardFooter`. |
| `TiltCard` | Pointer-reactive 3D tilt, spotlight and glare, with a spring-like reset. |
| `SpotlightCard` | Cursor-following radial spotlight with an illuminated border. |
| `ImageCard` | Framework-agnostic image frame with hover zoom and top/side layouts. |
| `FeatureCard` | Typography-led feature card with a visual, supporting content and action. |
| `GlassCard` | Translucent backdrop-blurred surface that stays readable in both themes. |
| `ProfileCard` | Avatar, name, role, status, social links and action. |
| `StatsCard` | Metric, trend and consumer-supplied sparkline. |
| `ProductCard` | Product image, name, price, category, badge and action. |

All nine are dependency-free except `StatsCard`, which uses `lucide-react` for
its trend icons. `TiltCard` and `SpotlightCard` write pointer movement directly
to DOM styles and do not import Motion or update React state per frame.

### Also changed

- `CardContent` is the new content slot. `CardBody` remains as a deprecated
  alias for existing installs.
- Card media frames share one helper, so Image Card and Product Card zoom and
  clip identically.
- Card docs moved under the `/components` catalogue shell with live previews,
  props, customisation and source access.

## `@elloraui/cli` 0.2.0

- Registry includes all nine card components and their local helpers.
- Stats Card installs `lucide-react` automatically when needed.
- Copy-and-own installs continue to write one self-contained source tree with
  a hash-tracked manifest.

## Website

- New homepage Cards showcase with live Spotlight, Stats, Profile, Tilt,
  Product and Glass cards.
- Hero background now uses the ElloraUI arch motif over a faint blueprint
  grid.
- Component detail pages render inside the catalogue shell at
  `/components/[slug]`; old docs URLs redirect permanently.
- The navbar no longer has a “Get started” button, the catalogue no longer
  shows the misplaced “Skip to components” control, and the global
  announcement is a narrow blue-to-indigo bar for this release.

## Upgrade notes

This is a minor release; existing component APIs remain compatible.

- If you import `CardBody`, it still works. Prefer `CardContent` in new code.
- If you link to `/docs/components/card` or any old component docs URL, the
  site redirects to the new catalogue page.
- If you installed Card from the old Layout category, re-run
  `pnpm dlx @elloraui/cli add card` to pick up the refreshed source.

## Known limitations

- Template and block source are previewed on the site but are not distributed
  as copyable source in this release.
- The npm packages are packed and tested locally; publishing requires the
  approval step described in `PUBLISHING.md`.
- The dedicated test suite covers the original ten core components, the card
  family rendering contract and the CLI. Pointer movement itself is verified
  manually in the browser; the automated tests cover markup, props and
  content composition.
