# fslga.lk

Website of the **Federation of Sri Lankan Local Government Authorities (FSLGA)**.

This is a static rebuild of the old WordPress + Elementor site at <https://fslga.lk/>.
The content (posts, pages, categories and media) was exported from WordPress once and
now lives in this repository, so the site builds to plain HTML/CSS with no server,
database or CMS. Old WordPress URLs keep working: posts stay at `/<slug>/`, and old
`wp-content`, category and feed URLs are redirected (see [Deploying](#deploying-to-vercel)).

## Stack

- [Astro](https://astro.build/) 7 – `output: 'static'`, `trailingSlash: 'always'` (every internal link ends in `/`)
- [Tailwind CSS](https://tailwindcss.com/) v4 via `@tailwindcss/vite` – no `tailwind.config`; the theme (brand colours, Poppins) is in `src/styles/global.css`
- TypeScript (strict), `@/` = `src/`
- pnpm
- [Web3Forms](https://web3forms.com/) for the contact form (no backend of our own)
- Hosting: Vercel (static)

No UI framework: pages are `.astro` components with small inline `<script>`s where needed
(header menu, About Us section nav, contact form).

## Commands

| Command            | Action                                                                  |
| ------------------ | ----------------------------------------------------------------------- |
| `pnpm install`     | Install dependencies                                                    |
| `pnpm dev`         | Dev server at <http://localhost:4321>                                   |
| `pnpm build`       | Type-check (`astro check`) and build to `./dist/` – must pass with 0 errors |
| `pnpm preview`     | Serve the built `./dist/` locally                                       |
| `pnpm check:links` | After a build: report internal links in `dist/` that point nowhere (exits 1 if any) |
| `pnpm export:wp`   | Re-export content from the WordPress site (see below)                   |

Before committing: `pnpm build && pnpm check:links`.

## Folder structure

```
src/
  pages/
    index.astro                 Home
    about-us.astro              About Us (#who-we-are, #what-we-do, #our-team, #our-partners)
    contact-us.astro            Contact Us + contact form
    contact-us/thank-you.astro  Where the form lands without JavaScript (noindex)
    [slug].astro                One page per post, at its WordPress URL (/<slug>/)
    <listing>/index.astro       Listings as a timeline of every post (publications/[...page].astro: 4 per page)
    ongoing-programs/, completed-programs/, newsletter/   One page each, laid out as on WordPress
    404.astro                   Not-found page
    sitemap.xml.ts              /sitemap.xml, generated from the same data as the pages
  layouts/BaseLayout.astro      <head> (title, description, canonical, Open Graph), header, footer
  components/                   Header, Footer, PageHero, PostTimeline, ListingPage, ProgramsPage,
                                PartnerCarousel, ContactDetails, ContactForm, SocialIcon
  data/
    site.ts                     Site name, logo, contact details, social links, main menu
    listings.ts                 Listing pages ↔ WordPress categories
    team.ts                     Staff and Board of Directors (About Us)
    partners.ts                 Partner logos and links (Home + About Us)
    posts.json                  ┐
    pages.json                  ├ exported from WordPress – generated, don't hand-edit
    categories.json             ┘
  lib/
    posts.ts                    Post helpers: postsIn, postImage, postExcerpt, postContent, postMeta…
    images.ts                   Picks WordPress's resized copies of an upload for srcset
    home.ts / about.ts          Read the Home / About Us text out of pages.json
    page-lists.ts               Program groups and newsletter editions, read from the WordPress pages
  styles/global.css             Tailwind entry, brand tokens, .wp-content (styles for post HTML)
  env.d.ts                      Types for environment variables
public/
  images/YYYY/MM/…              Images from wp-content/uploads (+ images/logo/)
  files/YYYY/MM/…               PDFs from wp-content/uploads
  robots.txt
scripts/
  export-wp.mjs                 WordPress → JSON + media export
  check-links.mjs               Internal link checker for dist/
vercel.json                     Redirects for old WordPress URLs, cache headers, trailing slashes
```

## How content works

All content comes from WordPress, exported to JSON by `scripts/export-wp.mjs` through the
public WordPress REST API (`/wp-json/wp/v2`):

- `src/data/posts.json` – every published post (title, date, `modified`, HTML content, excerpt, categories, featured image)
- `src/data/pages.json` – published pages (Home and About Us content is read from here)
- `src/data/categories.json` – categories
- `public/images/…` and `public/files/…` – every upload the content uses; URLs in the JSON already point here

Pages are built from that data at build time:

- **Posts** render at `/<slug>/`. Their WordPress HTML is cleaned up by `postContent()` in
  `src/lib/posts.ts` (lazy-loading, empty tags removed, srcsets added…) and styled by `.wp-content`.
  WordPress's sample "Welcome to WordPress" posts are skipped.
- **Listing pages** (Events, Publications, Videos…) show the posts of the categories set
  in `src/data/listings.ts`, 12 per page.
- **Ongoing / Completed Programs and Newsletter** (`fromPage: true` in `listings.ts`) follow
  the hand-built WordPress pages instead: posts grouped under each program, newsletter
  editions by year, in the same order (`src/lib/page-lists.ts`). To change them, edit those
  pages in WordPress and re-export. To add a listing, add an entry there and a
  `src/pages/<slug>/index.astro` like the existing ones.
- **Home / About Us** text is read from `pages.json` by `src/lib/home.ts` and `src/lib/about.ts`;
  the About Us build fails loudly if a section can't be found, rather than silently dropping it.
- **Hand-maintained data** (not touched by the export): `src/data/site.ts`, `listings.ts`,
  `team.ts` and `partners.ts`. Update staff, board members or partners there.

**Don't hand-edit the JSON files** – fix content in WordPress and re-export, or adjust the
output in the helpers in `src/lib/`.

### Re-running the WordPress export

Only needed if the old WordPress site changes (e.g. new posts are published there):

```powershell
pnpm export:wp
```

- Overwrites `src/data/posts.json`, `pages.json` and `categories.json`, and downloads any
  new uploads into `public/images` / `public/files` (files already present are skipped).
- Use another source site with the `WP_SITE` environment variable
  (PowerShell: `$env:WP_SITE = 'https://example.com'; pnpm export:wp`).
- Downloads that fail are listed in `scripts/export-wp-failed.json` (git-ignored).
- Afterwards run `pnpm build && pnpm check:links`, check the changes with `git diff`, and commit.

## Contact form (Web3Forms)

The site is static, so the form on `/contact-us/` posts straight to
`https://api.web3forms.com/submit`, which emails the message to the address the access key
belongs to.

1. Create a free access key at <https://web3forms.com/> using the inbox that should receive messages.
2. Copy `.env.example` to `.env` and set it:

   ```
   PUBLIC_WEB3FORMS_ACCESS_KEY=your-access-key
   ```

`.env` is git-ignored. The key is public by design (it is sent with the form), which is
why the variable has the `PUBLIC_` prefix. If the key is missing, the Contact page shows a
short note and an email link instead of the form, so nothing breaks.

The form works without JavaScript (normal POST, then a redirect to `/contact-us/thank-you/`).
With JavaScript it is sent with `fetch` and the result is shown in place. It has a hidden
`botcheck` honeypot against spam.

## Deploying to Vercel

1. Import the repository in Vercel.
2. Settings (also set in `vercel.json`):
   - **Framework preset:** Astro
   - **Build command:** `pnpm build`
   - **Output directory:** `dist`
3. **Environment variables:** add `PUBLIC_WEB3FORMS_ACCESS_KEY` (Production, and Preview if you
   want the form to work on preview deploys). Variables are read at build time, so redeploy after changing it.
4. Point the `fslga.lk` domain at the Vercel project.

`vercel.json` also handles:

- **301 redirects for old WordPress URLs:** `/wp-content/uploads/…` → `/files/…` (PDF, Office, zip)
  or `/images/…` (everything else), `/home/` → `/`, `/category/<slug>/` → its listing page
  (sub-categories follow their parent, unmatched → `/`), and `/feed/`, `/comments/feed/`,
  `/wp-admin/…`, `/wp-login.php`, `/xmlrpc.php`, `/author/…` → `/`.
- **Trailing slashes** on all page URLs.
- **Caching:** `/_astro/*` (hashed build assets) for a year, `/images/*` and `/files/*` for 30 days.

If you add a listing page or category, update the `/category/…` redirects in `vercel.json` too.

## Brand

Colours (Tailwind classes) from the old site: `primary` #4d0247 (headings), `brand` #6f0d67
(links, buttons), `ink` #4b4f58 (body text), `surface` #eef0f6 (page background),
`accent` #61ce70. Font: Poppins, with Noto Sans Sinhala / Tamil for Sinhala and Tamil text.
Use these classes (`text-primary`, `bg-brand`, `text-ink`, `bg-surface`…) rather than new colours.
