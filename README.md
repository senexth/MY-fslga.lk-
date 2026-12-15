# fslga.lk

Static Astro rebuild of https://fslga.lk/ (previously WordPress + Elementor).

## Stack
- Astro (static output, `trailingSlash: 'always'`)
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- TypeScript (strict)
- pnpm

## Structure
```
src/
  layouts/     page layouts
  components/  shared UI (Header, Footer, cards…)
  pages/       routes
  data/        JSON content (posts, categories, pages exported from WordPress)
  styles/      global.css (Tailwind entry)
public/
  images/      images copied from wp-content/uploads
scripts/       one-off scripts (WordPress export)
```

## Commands
| Command        | Action                                  |
| -------------- | --------------------------------------- |
| `pnpm install` | Install dependencies                    |
| `pnpm dev`     | Dev server at http://localhost:4321     |
| `pnpm build`   | Type-check and build to `./dist/`       |
| `pnpm preview` | Preview the production build            |
