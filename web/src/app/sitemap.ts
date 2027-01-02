import { guides } from '@/components/Guides';
import { imageTools } from '@/components/image-tools/catalog';
import { MetadataRoute } from 'next';

import { absoluteUrl } from '@/lib/seo';

// ─── Priority tiers ────────────────────────────────────────────────────────
//  1.0  Homepage
//  0.9  Primary SEO tool pages (one-per-intent, fully built)
//  0.7  Long-tail keyword variants + conversion tools
//  0.5  Supporting / e-sign / other pages
//
// NOTE: Only list canonical, indexable URLs here. Do NOT include:
//   • legacy short routes that 301-redirect (/merge, /compress, /ocr, ...) —
//     they belong in next.config.js redirects, not the sitemap.
//   • internal, non-landing paths (/viewer, /api) — those stay out of indexing.
// Every URL below must also be crawlable (not disallowed in robots.ts).

type Freq = MetadataRoute.Sitemap[number]['changeFrequency'];

function entry(url: string, priority: number, freq: Freq = 'monthly'): MetadataRoute.Sitemap[number] {
  // Omit lastModified until a reliable content date is available.
  return { url: absoluteUrl(url), changeFrequency: freq, priority };
}

// ─── Primary tool pages (0.9) ─────────────────────────────────────────────
const PRIMARY: string[] = [
  '/android-app',
  '/image-tools',
  ...imageTools.map(t => '/' + t.slug),
  '/sign-pdf',
  '/merge-pdf',
  '/compress-pdf',
  '/split-pdf',
  '/rotate-pdf',
  '/jpg-to-pdf',
  '/pdf-to-word',
  '/protect-pdf',
];

// ─── Long-tail keyword variants (0.7) ─────────────────────────────────────
const LONG_TAIL: string[] = [
  '/merge-pdf-online',
  '/combine-pdf-files',
  '/compress-pdf-to-100kb',
  '/reduce-pdf-size',
  '/pdf-compressor',
  '/convert-image-to-pdf',
  '/reorder-pages',
];

// ─── Supporting page-management tools (0.5) ───────────────────────────────
const SUPPORTING: string[] = [
  '/organize-pages',
  '/delete-pages',
  '/extract-pages',
  '/number-pages',
  '/crop',
  '/insert',
];



// ─── Conversion tools (0.7) ───────────────────────────────────────────────
const CONVERT: string[] = [
  '/pdf-to-jpg',
  '/pdf-to-ppt',
  '/pdf-to-excel',
  '/word-to-pdf',
  '/ppt-to-pdf',
  '/excel-to-pdf',
];

// ─── Other pages (0.5) ────────────────────────────────────────────────────
const OTHER: string[] = [
  '/tech-news',
  '/blog',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    // Homepage
    entry('/', 1.0, 'weekly'),

    // Primary SEO tool pages
    ...PRIMARY.map((p) => entry(p, 0.9, 'monthly')),

    // Long-tail programmatic pages
    ...LONG_TAIL.map((p) => entry(p, 0.7, 'monthly')),

    // Conversion tools
    ...CONVERT.map((p) => entry(p, 0.7, 'monthly')),

    // Supporting page-management tools
    ...SUPPORTING.map((p) => entry(p, 0.5, 'monthly')),


    // Other pages
    ...OTHER.map((p) => entry(p, 0.5, 'daily')),
    entry('/about', 0.5),
    entry('/contact', 0.5),
    ...guides.map(g => entry('/guides/' + g.slug, 0.7)),
    entry('/privacy', 0.3, 'yearly'),
    entry('/terms', 0.3, 'yearly'),
  ];
}
