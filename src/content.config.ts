// CMS collections. Each one mirrors a Framer CMS collection field for field.
// Projects, Journal and Services are Markdown files (one file per entry).
// Team, Testimonials, FAQs, Gallery plates and Engagements are JSON lists.

import { defineCollection, z } from "astro:content";
import { glob, file } from "astro/loaders";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    category: z.string(),
    featured: z.boolean().default(false),
    cover: z.string(),
    thumbnail: z.string(),
    summary: z.string(), // Short description
    lede: z.string().optional(), // Story lede when it differs from the summary
    thesis: z.string(),
    client: z.string(),
    year: z.string(),
    discipline: z.string(),
    location: z.string(),
    role: z.string(),
    deliverables: z.string(),
    team: z.string(),
    credits: z.string(),
    outcome: z.string().optional(),
    seoTitle: z.string(),
    seoDescription: z.string(),
  }),
});

const journal = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/journal" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    featuredImage: z.string(),
    thumbnail: z.string(),
    excerpt: z.string(),
    author: z.string(),
    authorImage: z.string(),
    authorImageAlt: z.string().default(""),
    category: z.string(),
    tags: z.string(),
    date: z.coerce.date(),
    dateLabel: z.string(),
    readingTime: z.number(),
    readingTimeLabel: z.string(),
    seoTitle: z.string(),
    seoDescription: z.string(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/services" }),
  schema: z.object({
    title: z.string(),
    number: z.string(),
    order: z.number(),
    summary: z.string(),
    detail: z.string(),
    includes: z.string(),
    image: z.string(),
    price: z.string(),
    timeline: z.string(),
    bestFor: z.string(),
    approach: z.string(),
    outcome: z.string(),
    deliverables: z.array(z.string()).length(4),
  }),
});

const team = defineCollection({
  loader: file("src/content/team.json"),
  schema: z.object({
    name: z.string(),
    position: z.string(),
    photo: z.string(),
    bio: z.string(),
    basedIn: z.string(),
    order: z.number(),
  }),
});

const testimonials = defineCollection({
  loader: file("src/content/testimonials.json"),
  schema: z.object({
    name: z.string(),
    company: z.string(),
    role: z.string(),
    quote: z.string(),
    photo: z.string(),
    project: z.string(),
    order: z.number(),
  }),
});

const faqs = defineCollection({
  loader: file("src/content/faqs.json"),
  schema: z.object({ question: z.string(), answer: z.string(), order: z.number() }),
});

const gallery = defineCollection({
  loader: file("src/content/gallery.json"),
  schema: z.object({
    project: z.string(), // project slug, like the Framer filter by project
    image: z.string(),
    alt: z.string(),
    caption: z.string(),
    layout: z.enum(["full", "wide", "inset", "pair"]),
    order: z.number(),
  }),
});

const engagements = defineCollection({
  loader: file("src/content/engagements.json"),
  schema: z.object({
    tier: z.string(),
    price: z.string(),
    note: z.string(),
    features: z.array(z.string()),
    featured: z.boolean(),
    order: z.number(),
  }),
});

export const collections = { projects, journal, services, team, testimonials, faqs, gallery, engagements };
