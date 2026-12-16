# fslga.lk — project notes for Claude Code

Static Astro rebuild of https://fslga.lk/ (the old site is WordPress + Elementor).
The live WordPress site is the design and content reference: match its content, modernise the look.

## Stack
- Astro 7, `output: 'static'`, `trailingSlash: 'always'` — every internal link ends with `/`
- Tailwind CSS v4 via `@tailwindcss/vite` (no tailwind.config; theme lives in `src/styles/global.css` `@theme`)
- TypeScript strict, `@/` alias = `src/`
- pnpm on Windows (PowerShell). No React — use `.astro` components and small inline `<script>` only when needed.

## Commands
- `pnpm dev` — dev server at http://localhost:4321
- `pnpm build` — `astro check` + build; must pass with 0 errors before committing
- `pnpm check:links` — after a build, report broken internal links in `dist/` (must be 0)
- `pnpm export:wp` — re-pull WordPress content (only if the old site changes)

## Brand tokens (from the live site)
`primary #4d0247` (headings, dark purple) · `brand #6f0d67` (links/menu) · `ink #4b4f58` (body text) ·
`surface #eef0f6` (page bg) · `accent #61ce70` · font Poppins.
Also `muted #7a7a7a` (body copy in sections), `date #33439b` (card dates), `frame #e5eaed` (timeline frames), and breakpoint `desk:` = 1025px (the live site's desktop menu).
Use the Tailwind classes `text-primary`, `bg-brand`, `text-ink`, `bg-surface`, etc. Layout and colours copy the live site exactly; the few other greys are the live site's own values.

## Where things are
- `src/data/site.ts` — site name, logo, contact details, social links, main navigation
- `src/data/listings.ts` — listing pages ↔ WordPress categories (also update the `/category/…` redirects in `vercel.json`)
- `src/data/team.ts` / `partners.ts` — staff + board, partner logos (hand-maintained)
- `src/data/posts.json` / `pages.json` / `categories.json` — exported WordPress content (generated, don't hand-edit)
- `src/lib/posts.ts` — helpers: `posts`, `postsIn(cats)`, `postImage`, `postExcerpt`, `postHref`, `formatDate`, `postContent` (cleans WordPress HTML), `postMeta` (unique title/description)…
- `src/lib/images.ts` — `responsiveImage(url, minWidth)`: WordPress's resized copies as `src` + `srcset` (originals are often multi-MB)
- `src/lib/home.ts` / `about.ts` — Home / About Us text read from `pages.json`
- `src/lib/page-lists.ts` — program groups (Ongoing/Completed Programs) and newsletter editions, read from the WordPress pages (`fromPage` listings: one page, WordPress order, no pagination)
- `src/layouts/BaseLayout.astro` — wrap every page; props `title`, `description`, `image`, `noindex`; `slot="head"` for extra head tags
- `src/components/` — Header, Footer, PageHero (purple title bar), PostTimeline (the live site's post timeline), ListingPage, ProgramsPage, PartnerCarousel, ContactDetails, ContactForm (Web3Forms), SocialIcon
- `src/pages/[slug].astro` — one page per post at the WordPress URL; listing pages in `src/pages/<slug>/index.astro` (every post on one page, as live; only `publications/[...page].astro` paginates, 4 per page); also `about-us.astro`, `contact-us.astro` (Web3Forms, `PUBLIC_WEB3FORMS_ACCESS_KEY`), `404.astro`, `sitemap.xml.ts`
- `public/images/YYYY/MM/…` and `public/files/…` — media from wp-content/uploads (paths in JSON already point here)
- `public/images/logo/fslga-logo.png` — site logo
- `.wp-content` class in global.css styles WordPress post HTML

## Rules
- Keep WordPress URLs unchanged (posts live at `/<slug>/`).
- Content and images come from the JSON / `public/images` — don't hotlink fslga.lk.
- Mobile-first, accessible (alt text, labels, focus styles), lazy-load images below the fold.
- Reuse existing components and helpers before writing new ones.
- Run `pnpm build && pnpm check:links` after changes and fix any errors.
