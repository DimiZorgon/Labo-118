import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildNoscriptFallbackHtml,
  buildSeoHeadBlock,
  buildSitemapXml,
  buildStructuredDataJsonLd,
  getRouteSeoConfig,
  resolveRouteFromPathname,
  ROUTE_CONFIGS,
  SITE_URL,
} from '../metadata';

describe('SEO Metadata, Static Routes, Sitemap & Structured Data', () => {
  it('defines 8 unique FR/EN routes covering all views with unique titles and descriptions', () => {
    expect(ROUTE_CONFIGS.length).toBe(8);
    const paths = new Set(ROUTE_CONFIGS.map((r) => r.path));
    const titles = new Set(ROUTE_CONFIGS.map((r) => r.title));
    const descriptions = new Set(ROUTE_CONFIGS.map((r) => r.description));
    expect(paths.size).toBe(8);
    expect(titles.size).toBe(8);
    expect(descriptions.size).toBe(8);
  });

  it('resolves clean routes with or without trailing slash', () => {
    expect(resolveRouteFromPathname('/')?.id).toBe('fr-lab');
    expect(resolveRouteFromPathname('/tableau-118')?.id).toBe('fr-periodic');
    expect(resolveRouteFromPathname('/tableau-118/')?.id).toBe('fr-periodic');
    expect(resolveRouteFromPathname('/codex')?.id).toBe('fr-codex');
    expect(resolveRouteFromPathname('/missions/')?.id).toBe('fr-missions');
    expect(resolveRouteFromPathname('/en')?.id).toBe('en-lab');
    expect(resolveRouteFromPathname('/en/')?.id).toBe('en-lab');
    expect(resolveRouteFromPathname('/en/periodic-table/')?.id).toBe('en-periodic');
    expect(resolveRouteFromPathname('/en/codex')?.id).toBe('en-codex');
    expect(resolveRouteFromPathname('/en/missions/')?.id).toBe('en-missions');
  });

  it('emits valid canonical, hreflang, OpenGraph, Twitter, JSON-LD and noscript per route', () => {
    for (const route of ROUTE_CONFIGS) {
      const head = buildSeoHeadBlock(route);
      expect(head).toContain(`<link rel="canonical" href="${SITE_URL}${route.path}" />`);
      expect(head).toContain('hreflang="fr"');
      expect(head).toContain('hreflang="en"');
      expect(head).toContain('hreflang="x-default"');
      expect(head).toContain('property="og:image"');
      expect(head).toContain('name="twitter:card"');
      expect(head).toContain('application/ld+json');

      const jsonLd = buildStructuredDataJsonLd(route) as { '@graph': Array<{ '@type': unknown }> };
      expect(Array.isArray(jsonLd['@graph'])).toBe(true);
      expect(jsonLd['@graph'].length).toBeGreaterThanOrEqual(3);

      const noscript = buildNoscriptFallbackHtml(route);
      expect(noscript).toContain(`<h1>${route.h1.replace(/&/g, '&amp;')}</h1>`);
    }

    expect(getRouteSeoConfig('codex', 'en').path).toBe('/en/codex/');
  });

  it('keeps public/robots.txt, public/sitemap.xml, public/site.webmanifest and icons in sync', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const robots = fs.readFileSync(path.join(publicDir, 'robots.txt'), 'utf8');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);

    const sitemap = buildSitemapXml('2026-11-27');
    for (const route of ROUTE_CONFIGS) {
      expect(sitemap).toContain(`<loc>${SITE_URL}${route.path}</loc>`);
    }

    const requiredAssets = [
      'favicon.svg',
      'favicon-32x32.png',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
      'og-image-fr.png',
      'og-image-en.png',
      'site.webmanifest',
      'llms.txt',
    ];
    for (const file of requiredAssets) {
      expect(fs.existsSync(path.join(publicDir, file)), `Missing public/${file}`).toBe(true);
    }
  });
});
