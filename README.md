# NOIRÉ, Astro edition

The Framer site "noire-studio" rebuilt in Astro: same pages, sections, copy, color tokens,
text styles, components, CMS content, images, motion and interactions, for Desktop, Tablet and Phone.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in /dist
npm run preview    # check the build locally
```

`npm run dev` and `npm run build` first run `npm run images`, which downloads all 102 images
and the hero video into `public/`. It only downloads what is missing, so it is quick after the first run.
Node 18.20 or newer is required.

## Pages

| Route | File |
| --- | --- |
| `/` | `src/pages/index.astro` |
| `/work`, `/work/[slug]` | `src/pages/work/` (8 projects) |
| `/about` | `src/pages/about.astro` |
| `/services`, `/services/[slug]` | `src/pages/services/` (6 services) |
| `/journal`, `/journal/[slug]` | `src/pages/journal/` (7 entries) |
| `/contact` | `src/pages/contact.astro` |
| `/privacy`, `/terms` | `src/pages/privacy.astro`, `src/pages/terms.astro` |
| 404 | `src/pages/404.astro` |
| `/style-guide` | Colors, typography, layout, motion, accessibility, guidelines (noindex) |
| `/components` | Every component, live (noindex) |

## Where things live

```
src/
  styles/
    tokens.css        34 color tokens (Framer color styles) + fonts + layout tokens
    typography.css    70 text styles (Framer text presets) with Desktop/Tablet/Phone sizes
    utilities.css     .c-* text color and .bg-* background helpers
    global.css        reset, layout helpers, link styles, motion system, rich text
  components/
    ui/               Button, TextLink, TextLinkInk, FilterChip, StatCard, ProjectCard,
                      ProjectCardWide, BlogCard, JournalCardSmall, JournalFeatureCard,
                      ClientCard, TestimonialCard, ServiceRow, ServiceDetailRow, ProcessStep,
                      ProcessRow, FAQItem, ContactDetailRow, DetailCell, AuthorCard,
                      GalleryPlate, TeamRow, TeamPreview, FormField, SubmitButton, Icon, Img
    layout/           Nav, Footer, ContactCTA, FloatingCTA
    sections/         PageHero, DetailHeader, StatsSection, ProcessSection,
                      TestimonialSection, RelatedSection, CarouselControls, LegalArticle
  layouts/BaseLayout.astro   head + SEO, skip link, nav, CTA, footer
  content/            the CMS (projects, journal, services as Markdown; team, testimonials,
                      faqs, gallery, engagements as JSON)
  content.config.ts   collection schemas (same fields as the Framer CMS)
  data/site.ts        studio name, email, nav, stats, process steps
  scripts/main.ts     all interaction (replaces every Framer code component and override)
scripts/
  fetch-images.mjs    downloads images and video
  gen_styles.py       regenerates tokens.css, typography.css, utilities.css, design-tokens.ts
  gen_content.py      the one-time CMS export
```

## Text styles

Use a class, never a raw size. `.ts-heading-h1`, `.ts-body-large`, `.ts-label-ink` and so on.
A node that swaps to another style on one breakpoint adds `.t-ts-*` (tablet) or `.p-ts-*` (phone),
for example `class="ts-heading-display-72 t-ts-heading-display-44 p-ts-heading-display-34"`.
A node that keeps the style but changes color adds a color helper, for example `c-text-soft`.

Breakpoints match Framer: Desktop 1440 and up, Tablet 768 to 1439, Phone below 768.

## Editing content

- New project: copy a file in `src/content/projects/`, change the front matter and text.
  Gallery images for it go in `src/content/gallery.json` with `"project": "<file name>"`.
- New journal entry: copy a file in `src/content/journal/`. The body is Markdown.
- Studio email, booking status, nav links: `src/data/site.ts`.
- Images: put the file in `public/images/` and use its file name in the content.

## Contact form

Open `src/pages/contact.astro` and paste your form service URL into `FORM_ENDPOINT`
(Formspree, Basin, Netlify Forms and similar). Without it the form opens the visitor's
email app with the enquiry filled in.

## Deploy

Any static host works: Netlify, Vercel, Cloudflare Pages, GitHub Pages.
Build command `npm run build`, output folder `dist`. Set `site` in `astro.config.mjs` to your domain.

## Differences from the Framer file

- Copy: every dash character was removed, as in the Framer content rules.
- Tablet nav also shows Work and About (Framer showed only three links on tablet).
- Page titles are always H1 (Framer used H2 on tablet and phone).
- Journal icon on the white section is muted gray so it is visible.
- Interactions are plain JavaScript and CSS; they respect "reduce motion".
