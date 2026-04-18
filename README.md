# johnselvinraj.com — Astro rebuild

A rebuild of [johnselvinraj.com](https://johnselvinraj.com) as a lean, static Astro site designed for Cloudflare Pages. Replaces the original WordPress + Elementor + simply-static export.

## Tech stack

| Layer          | Choice                                      | Why                                                                                |
| -------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| Framework      | [Astro 5](https://astro.build)              | Content-first, zero-JS by default, file-based routing, first-class Markdown + MDX. |
| Hosting        | Cloudflare Pages (static)                   | GitHub-connected deploys, automatic preview URLs for PRs, fast global edge.        |
| Content        | Astro content collections + Markdown        | One `.md` per case study. Zod schema validates frontmatter at build.               |
| Images         | `public/images/` (local) → optional R2 CDN  | See "Moving to R2" below.                                                          |
| Search / forms | None — no form embedded, Upwork + LinkedIn CTAs |                                                                                |
| Analytics      | Cloudflare Web Analytics (enable in CF dashboard) | Free, cookieless, no JS bloat.                                                |

## Directory layout

```
src/
├── components/
│   ├── atoms/          Button, Tag, Logo, SocialIcon, ResponsiveImage, FilterChip
│   ├── molecules/      CaseStudyCard, TestimonialCard, NavItem
│   └── organisms/      Header, Footer, HeroMetric, CaseStudyGrid, RelatedCaseStudies
├── layouts/            BaseLayout, CaseStudyLayout, ArchiveLayout
├── pages/              index, case-studies, contact-me, client-testimonials,
│                       [slug] (case studies + region archives), tag/[tag]
├── content/
│   └── case-studies/   12 .md files — one per case study
├── lib/                caseStudies.ts (queries + filters), image.ts, slug.ts
└── styles/             tokens.css (design tokens), global.css
scripts/                extract.mjs, copy-images.mjs, fix-image-paths.mjs
public/                 favicon.svg, robots.txt, images/
```

## Local development

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # outputs to dist/
npm run preview   # serves the production build locally
```

## Adding a case study

1. Copy any existing `src/content/case-studies/*.md` and rename to `your-slug.md`.
2. Update the frontmatter — the Zod schema in `src/content/config.ts` enforces required fields:

```yaml
---
title: "348% Increase in ARR"          # the big headline metric
client: "100ms"
contact: "Aniket Behera, COO & CoFounder"
excerpt: "One-to-two sentence meta description."
heroImage: "your-slug-cover-image.png" # filename only, lowercase
tags: [CRO, SEO, HubSpot]
region: asia                           # asia | europe | north-america
publishedDate: 2024-11-15
order: 5                               # lower = higher priority in listings
testimonial:                           # optional
  name: "Full Name"
  role: "Title, Company"
  quote: "..."
  avatar: "avatar-filename.png"
---

## Challenges
...

## Strategy
...

## Outcomes
- **Metric** — Description
```

3. Drop the hero image + any inline images into `public/images/` (lowercase filenames matching frontmatter).
4. `npm run build` — the case study page, tag archives, and region archive all regenerate automatically.

## Deploy to Cloudflare Pages

This repo is wired for **GitHub-based continuous deployment**. Every push to `main` triggers a build.

### One-time setup

1. Push this repo to GitHub (see next section).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the GitHub repo. Authorize Cloudflare to read it.
4. Build settings:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** (leave blank)
   - **Node version:** 20 (or newer)
5. Click **Save and Deploy**. First build takes ~30–60s.
6. Under **Custom domains** → add `johnselvinraj.com`. If the domain is already on Cloudflare DNS, it's one-click.

### Environment variables (optional)

| Variable            | When to set                                   | Value example                        |
| ------------------- | --------------------------------------------- | ------------------------------------ |
| `PUBLIC_IMAGE_CDN`  | After uploading images to R2 (see below).     | `https://cdn.johnselvinraj.com`      |

## Moving images to R2 (optional, when ready)

R2 is **not currently enabled** on your Cloudflare account. This is a one-time activation.

1. In the Cloudflare dashboard → **R2 Object Storage** → click **Enable R2** (accepts terms, requires adding a payment method — R2 has a generous free tier with 10 GB storage, no egress fees).
2. Create a bucket: `johnselvinraj-media`. (Can also be done from CLI: `wrangler r2 bucket create johnselvinraj-media`).
3. Upload all images from `public/images/`:
   ```bash
   cd johnselvinraj-site
   for f in public/images/*; do
     wrangler r2 object put johnselvinraj-media/$(basename "$f") --file "$f"
   done
   ```
4. Connect a custom domain to the bucket in **R2 → johnselvinraj-media → Settings → Custom Domains**, e.g. `cdn.johnselvinraj.com`.
5. In Cloudflare Pages → Settings → Environment Variables, set `PUBLIC_IMAGE_CDN=https://cdn.johnselvinraj.com` for both Production and Preview.
6. Re-deploy. The `imageUrl()` helper in `src/lib/image.ts` will now resolve to R2 URLs instead of `/images/*`.
7. Once you verify R2 works, you can delete `public/images/` from the repo to keep it lean.

## Content migration scripts

Included in `scripts/` for reference or re-runs:

- `extract.mjs` — parses the simply-static WordPress export at `/Users/johnair/Downloads/simply-static-1-1776442413/` and writes Markdown files into `src/content/case-studies/`.
- `copy-images.mjs` — copies referenced hero + inline images from `wp-content/uploads/2024/11/` to `public/images/` with normalized lowercase filenames.
- `fix-image-paths.mjs` — rewrites Markdown image refs to `/images/*` paths so Astro treats them as public URLs (not local assets).

## What changed from the WordPress version

- **Preserved:** homepage, 12 case studies, `/case-studies/` filtering (Location + Skillset), region archives (`/asia/`, `/europe/`, `/north-america/`), tag archives (`/tag/cro/`, …), client testimonials page, contact page, all original URLs.
- **Dropped:** WordPress admin, Elementor runtime, emoji scripts, author archive pagination (`/author/...`, `/page/2/`), comment system, dynamic sitemap (Astro generates one if you add `@astrojs/sitemap`).
- **Simplified:** filter pages use client-side JS on `/case-studies/` when user navigates with filters, and pre-rendered static HTML at `/asia/`, `/tag/seo/`, etc. for SEO.

## Roadmap

- [ ] Enable R2 + upload images (see section above).
- [ ] Add `@astrojs/sitemap` for auto-generated sitemap.
- [ ] Enable Cloudflare Web Analytics (paste snippet into `BaseLayout.astro`).
- [ ] Optional: add Cloudflare Turnstile + a Pages Function for a real contact form.
- [ ] Optional: add [Pagefind](https://pagefind.app) for static search.
