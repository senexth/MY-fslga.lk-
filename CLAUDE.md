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
- `pnpm export:wp` — re-pull WordPress content (only if the old site changes)

## Brand tokens (from the live site)
`primary #4d0247` (headings, dark purple) · `brand #6f0d67` (links/menu) · `ink #4b4f58` (body text) ·
`surface #eef0f6` (page bg) · `accent #61ce70` · font Poppins.
Use the Tailwind classes `text-primary`, `bg-brand`, `text-ink`, `bg-surface`, etc. — no new hex colours.

## Where things are
- `src/data/site.ts` — site name, logo, contact details, social links, main navigation
- `src/data/listings.ts` — listing pages ↔ WordPress categories
- `src/data/posts.json` / `pages.json` / `categories.json` — exported WordPress content (generated, don't hand-edit)
- `src/lib/posts.ts` — helpers: `posts`, `postsIn(cats)`, `postImage`, `postExcerpt`, `postHref`, `formatDate`, `postContent`…
- `src/layouts/BaseLayout.astro` — wrap every page; props `title`, `description`, `image`
- `src/components/` — Header, Footer, PageHero (banner + breadcrumb), PostCard, PostGrid, Pagination, ListingPage
- `src/pages/[slug].astro` — one page per post at the WordPress URL; listing pages in `src/pages/<slug>/[...page].astro`
- `public/images/YYYY/MM/…` and `public/files/…` — media from wp-content/uploads (paths in JSON already point here)
- `public/images/logo/fslga-logo.png` — site logo
- `.wp-content` class in global.css styles WordPress post HTML

## Rules
- Keep WordPress URLs unchanged (posts live at `/<slug>/`).
- Content and images come from the JSON / `public/images` — don't hotlink fslga.lk.
- Mobile-first, accessible (alt text, labels, focus styles), lazy-load images below the fold.
- Reuse existing components and helpers before writing new ones.
- Run `pnpm build` after changes and fix any errors.
