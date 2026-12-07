# Streetraceing site: maintenance guide

This is a Next.js App Router personal site styled with HeroUI React v3, Tailwind v4, Drizzle ORM, and PostgreSQL.

## Before changing UI

- Use the current official HeroUI React component documentation: <https://heroui.com/en/docs/react/components>.
- Do not generate or use local HeroUI documentation indexes for project changes.
- HeroUI is the primary UI system. Prefer its composed components (`Card`, `Button`, `TextField`, `Modal`, etc.) over custom substitutes.
- Follow the documented HeroUI compound structure and accessibility behavior instead of relying on remembered v2 APIs.
- Keep every page and interaction mobile-friendly and keyboard-accessible.

## Verification policy

Assistant handoffs use static review only and must not install dependencies, start the app, run migrations, lint, tests, or builds locally. The repository CI performs executable verification on pull requests and pushes to `main`.

Human maintainers can use these commands in their own prepared environment:

```powershell
npm run dev
npm run lint:check
npm test
npm run build
npm run db:generate -- descriptive_migration_name
npm run db:migrate
npm run db:studio
```

`compose.yaml` starts the local PostgreSQL database. Production and CI migrations use the checked-in Drizzle migrations through `npm run db:migrate`.

## Structure

- `app/` — routes and API endpoints.
- `components/home/` — client-side biography, statistics, and project sections for the home page.
- `components/layout/` — header, footer, page shell, container.
- `components/projects/` — project cards, modal details, and project-page client content.
- `components/tools/` — the `/tools` directory, browser-only utilities, and individual tool page wrappers. `ToolPageFrame` uses the default HeroUI Card presentation for generic tools and Tiny URL; `ToolOutput` owns copy actions and format-aware result highlighting.
- `components/tiny-url/` — Tiny URL form and shared-data views.
- `components/stats/` — skills chart, cached public GitHub commit history, Dev Notes feed, deterministic Markdown renderer, and author controls.
- `components/ui/Button.tsx` — the shared HeroUI Button wrapper and composed ripple layer. Import buttons from here instead of importing `Button` directly from HeroUI.
- `utils/config.ts` — projects, tools, links, and their localized content. Generic tool routes are derived from each tool's `component` field.
- `utils/i18n.ts` — locales, translation dictionary, locale helpers, and API request language detection.
- `utils/stats.ts` — development directions and Dev Notes topics.
- `utils/rate-limit.ts` — shared PostgreSQL-backed abuse protection for public endpoints with a process-local fallback during database outages. Vercel uses its protected forwarded-IP header; self-hosted proxies must configure `TRUSTED_PROXY_IP_HEADER`. Keep database-level quotas as the durable content backstop.
- `tests/` — fast unit tests for shared validation and security helpers.

## i18n: RU and EN

### How the active language is chosen

1. The `streetraceing_locale` cookie wins when the visitor selected a language manually.
2. On a first visit without that cookie, `app/layout.tsx` resolves the browser's `Accept-Language` header (`ru*` → Russian, `en*` → English, Russian fallback).
3. `Providers` exposes `useLocale()` to client components. `setLocale()` updates the cookie and `<html lang>`.

The cookie makes pages dynamic on purpose: the first HTML and metadata are served in the right language without a language flash.

### Adding or changing interface text

- Add matching `ru` and `en` values to `translations` in `utils/i18n.ts`.
- In a client component, use:

```tsx
const { copy, locale } = useLocale();
```

Use `copy` for UI labels. Use `locale` with `getLocaleTag(locale)` for dates and numbers.

### Localizing content in the config

Use `text(ru, en)` from `utils/i18n.ts` for configurable copy:

```tsx
description: text('Текст по-русски', 'English text'),
```

Render it with `getText(value, locale)`. Project and tool descriptions, tags, highlights, action labels, screenshots, and Dev Log entries follow this pattern.

### API errors

API endpoints use `getRequestLocale(request)`. Any new user-facing API error must come from `translations[locale].api` rather than being hard-coded in one language.

### Content that is not auto-translated

Dev Notes are authored Markdown. Keep the original author text; do not machine-translate it in the UI.

## UI copy and visual review

- Use sentence case for headings and controls, including English. Keep established names, acronyms, identifiers, and technical notation intact.
- Prefer short, specific labels and error messages. Use a normal hyphen when punctuation is needed; avoid en and em dashes in authored interface copy.
- Remove redundant eyebrow labels, marketing filler, repeated calls to action, decorative chips, oversized headings, and unnecessary gradients or glows. Keep the existing personal voice and meaningful visual identity.
- Prefer a single clear navigation path, consistent surfaces, readable text, visible focus, and layouts that wrap on small screens. Preserve user-facing functionality and RU/EN parity.
- Apply these rules to authored interface copy, not user messages, code, Markdown documents, output values, or other stored content. Never rewrite those automatically.

## Adding content

- Register new project slugs or generic tools in `mainPageConfig` in `utils/config.ts` and provide both locales for every `LocalizedText` field. Existing projects can be edited in author mode at `/project/[slug]/edit`. The author-only project card menu opens on right-click, Shift+F10, or the inline ellipsis; the card itself remains a normal link. Keep editor sections on the page background with primary HeroUI fields and simple dividers, not nested cards.
- For a generic tool, set its `component` identifier and register the implementation once in `components/tools/ToolPageContent.tsx`; the searchable `/tools` directory is generated from the same config.
- Tiny URL remains a dedicated route because it has server-backed behavior, but its page must use the same default HeroUI `ToolPageFrame`, form components, alerts, cards, and result presentation as the browser-only tools. Do not add a separate custom surface system for individual tool pages.
- Tool results should go through `ToolOutput` with the closest format variant (`json`, `typescript`, `diff`, `key-value`, `jwt`, `regex`, `hash`, and so on) instead of adding one-off `<pre>` blocks. Keep highlighting React-rendered; do not inject highlighted HTML.
- Keep the `/tools` search and filters on the standard primary HeroUI `SearchField` and `Select` appearance. Tool-card icons and category heading/filter icons use the shared palette and icon map in `components/tools/tool-category-style.ts`; keep card surfaces neutral, place tags in the footer, and do not duplicate category badges in each card. The default directory groups tools by category, while text search and alphabetical sorting use a flat result list to preserve ranking. Do not add availability chips or translucent border/ring overrides.
- If a project/tool page needs a client i18n context and uses icons from the config, use a client page-content wrapper and pass only a primitive slug from the server route. React components in config objects cannot cross a Server Component → Client Component boundary as props.
- New database schema changes need a descriptive Drizzle migration name and a checked-in migration file.

## SEO and metadata

- `utils/seo.ts` is the single source for canonical URLs, localized page metadata, Open Graph/Twitter cards, and JSON-LD builders. Set `SITE_URL` to the production origin; Vercel URL variables are only fallbacks.
- Keep route-specific `generateMetadata` exports in Server Component page files. Dynamic project and tool routes must provide localized titles, descriptions, canonical paths, and relevant keywords.
- `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`, and `app/opengraph-image.tsx` use Next.js metadata file conventions. Add every new public project/tool route to config so the sitemap remains complete.
- Shared Tiny URL pages and 404 pages must stay `noindex`. Do not publish cookie-based locale URLs as hreflang alternatives because RU and EN currently share the same route.
- Render structured data through the server-only `JsonLd` component and escape `<` in serialized JSON. Do not put raw script elements inside Client Components.

## Responsive header

- The full desktop navigation starts at 1180 px. Below that width, use the burger menu so Russian labels, language/theme controls, and author controls cannot overlap on tablets or small monitors.
- Keep the breakpoint consistent across the header grid, desktop navigation, desktop controls, burger trigger, and mobile menu.

## Skill variants

- Biography skill groups use the `SkillVariant` field only. Do not reintroduce the old `tone` field.
- `SkillsShowcase` owns the exhaustive `Record<SkillVariant, SkillStyle>` map so every variant defines chip, card-hover, and icon styling in one place.

## Visual effects and public activity

- `components/layout/Page.tsx` owns the decorative star-field backdrop. It repeats `public/images/space-stars.gif` as two pointer-inert Tailwind background layers with different scales and slow built-in opacity pulses. The supplied tile is intentionally cropped to 640 × 320 so its bright lower seam does not repeat across the page. Do not add section-specific CSS keyframes or background rules to `app/globals.css`.
- Statistics, public commits, and biography skill surfaces use HeroUI components plus Tailwind utilities only. Do not add section-specific classes or visual rules to `app/globals.css`.
- Use `next/link` for navigation links and `next/image` for raster images added to application UI.
- Every application button uses the shared `components/ui/Button.tsx` composition. Compound HeroUI triggers and native SSR placeholders must include `ButtonRipple` directly without nesting one button inside another.
- The statistics section renders an accessible Tailwind/SVG circular focus chart inside a HeroUI Card and server-fetched public commits inside a matching HeroUI Card. The GitHub request uses a shared two-minute server cache, fails closed to an unavailable state, and may use the optional server-only `GITHUB_TOKEN`. The client refreshes the public feed while the page is visible and when the tab regains focus; the token must never be exposed to the browser.
- Biography skill icons are registered once in `utils/skills.ts`.

## Project media and documentation

- Project slugs and fallback content remain in config. After migration `0008_project_metadata`, the nullable `project_contents.metadata` JSONB column stores validated author overrides, and the same row stores the gallery. The home catalog, public project page, SEO and documentation proxy must use the effective overrides. Keep the slug stable so existing links and media scopes remain valid.
- Author editing is server-gated and uses the existing authenticated content PUT endpoint. Save metadata and image URLs in one transaction, check the prior revision under a row lock, and retain the pending-media cleanup workflow. The editor must fail closed when it cannot read current database data. New links require HTTPS; editable documentation URLs are limited to `raw.githubusercontent.com` Markdown files to avoid arbitrary server-side fetches. Keep icon identifiers serializable and allowlisted.

- News and project originals (up to 20 images per entry, 10 MB each) are uploaded directly from the browser to Cloudinary with a short-lived server signature. Public galleries use a compact horizontal tilt carousel with responsive square transformations up to 1080 × 1080; it supports native horizontal touch scrolling, while the `cover` modal viewer uses the original asset and supports swipe navigation at 100% zoom.
- PostgreSQL stores only validated original Cloudinary delivery URLs. Never store image binaries, transformed preview URLs, or base64 payloads in the database.
- Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and the server-only `CLOUDINARY_API_SECRET`, then apply the checked-in Drizzle migration before using project media.
- Removed images are destroyed through Cloudinary after the owning database record is updated. Every signed upload is first registered as pending in PostgreSQL, confirmed after a successful save, and cleaned by the daily maintenance cron after 24 hours if it remains unreferenced. This prevents both orphaned uploads and accidental deletion after a lost save response. Keep gallery previews, metadata (`fl_getinfo`), and downloads (`fl_attachment`) as URL transformations derived from the stored original URL.
- Internal home-page section links must use root-qualified hashes such as `/#projects`; the tool directory lives at `/tools`. Markdown links beginning with `#` are normalized automatically.
- Project documentation is optional source Markdown referenced by the `documentationUrl` field of `ProjectConfig` and is rendered only on `/project/[slug]`. Use an HTTPS raw `.md` URL, such as GitHub Raw; the server fetches it with a one-hour cache and the renderer resolves relative links and images against that URL. Links to other `.md` files in the same configured repository branch open inside the same documentation card, with repository-relative breadcrumbs, generated section anchors, and browser back/forward history entries. Keep documentation in its native language; do not store it in PostgreSQL. The shared renderer supports GFM tables, `++underline++`, `~~strikethrough~~`, and a strict allowlist of sanitized HTML elements. Event handlers, scripts, styles, embedded documents, active media, and unsafe URL schemes must remain blocked. Tables remain horizontally scrollable on narrow screens.
- The home page reads the first Dev Notes page and author session on the server so hydration must not replace the feed or author controls with differently sized placeholders.

## Tiny URL lifecycle

- Public content is limited to 20,000 characters.
- Each anonymous owner is limited to 100 active items.
- Items expire after 30 days and can be deleted by the browser that created them.
- `vercel.json` invokes `/api/cron/short-urls` daily; configure `CRON_SECRET` so expired database rows are removed outside user requests.
- History endpoints return previews and metadata, not full stored content.
- Shared pages must remain `noindex`.

## Handoff format

After code changes, do not create an archive unless the user explicitly asks for one. Finish with one concise Git commit message.
