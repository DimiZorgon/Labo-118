import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import {
  buildNoscriptFallbackHtml,
  buildSeoHeadBlock,
  buildSitemapXml,
  ROUTE_CONFIGS,
  resolveRouteFromPathname,
  type RouteSeoConfig,
} from '../src/seo/metadata.ts';

const HEAD_PLACEHOLDER = '<!-- SEO_HEAD -->';
const NOSCRIPT_PLACEHOLDER = '<!-- SEO_NOSCRIPT -->';
const HEAD_START = '<!-- seo:head:start -->';
const HEAD_END = '<!-- seo:head:end -->';
const NOSCRIPT_START = '<!-- seo:noscript:start -->';
const NOSCRIPT_END = '<!-- seo:noscript:end -->';

function wrapHeadBlock(route: RouteSeoConfig, gscToken?: string): string {
  return `${HEAD_START}\n${buildSeoHeadBlock(route, gscToken)}\n    ${HEAD_END}`;
}

function wrapNoscriptBlock(route: RouteSeoConfig): string {
  return `${NOSCRIPT_START}\n    ${buildNoscriptFallbackHtml(route)}\n    ${NOSCRIPT_END}`;
}

function renderRouteHtml(templateHtml: string, route: RouteSeoConfig, gscToken?: string): string {
  const withLang = templateHtml.replace(
    /<html\b([^>]*)lang="[^"]*"/i,
    `<html$1lang="${route.locale}"`
  );
  const headWrapped = wrapHeadBlock(route, gscToken);
  const withHead = withLang.includes(HEAD_PLACEHOLDER)
    ? withLang.replace(HEAD_PLACEHOLDER, headWrapped)
    : withLang.replace(/<!-- seo:head:start -->[\s\S]*?<!-- seo:head:end -->/, headWrapped);

  const noscriptWrapped = wrapNoscriptBlock(route);
  return withHead.includes(NOSCRIPT_PLACEHOLDER)
    ? withHead.replace(NOSCRIPT_PLACEHOLDER, noscriptWrapped)
    : withHead.replace(/<!-- seo:noscript:start -->[\s\S]*?<!-- seo:noscript:end -->/, noscriptWrapped);
}

export function seoStaticRoutesPlugin(): Plugin {
  let outDirAbs = path.resolve(process.cwd(), 'dist');

  return {
    name: 'labo118-seo-static-routes',

    configResolved(config: ResolvedConfig) {
      outDirAbs = path.resolve(config.root, config.build.outDir);
    },

    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const reqUrl = ctx.originalUrl ?? ctx.path ?? '/';
        const matched = resolveRouteFromPathname(reqUrl) ?? ROUTE_CONFIGS[0];
        return renderRouteHtml(html, matched, process.env.VITE_GSC_VERIFICATION);
      },
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '/';
        if (
          req.method !== 'GET' ||
          url.includes('.') ||
          url.startsWith('/@') ||
          url.startsWith('/src/') ||
          url.startsWith('/node_modules/')
        ) {
          return next();
        }
        const matched = resolveRouteFromPathname(url);
        if (!matched || matched.path === '/') {
          return next();
        }
        try {
          const indexPath = path.resolve(server.config.root, 'index.html');
          const rawHtml = fs.readFileSync(indexPath, 'utf8');
          const transformed = await server.transformIndexHtml(url, rawHtml);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(transformed);
          return;
        } catch (err) {
          return next(err);
        }
      });
    },

    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ?? '/';
        if (req.method !== 'GET' || url.includes('.')) {
          return next();
        }
        const matched = resolveRouteFromPathname(url);
        if (!matched) {
          return next();
        }
        const relDir = matched.path.replace(/^\/+|\/+$/g, '');
        const htmlFile = relDir
          ? path.join(outDirAbs, relDir, 'index.html')
          : path.join(outDirAbs, 'index.html');
        if (fs.existsSync(htmlFile)) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(htmlFile, 'utf8'));
          return;
        }
        return next();
      });
    },

    closeBundle() {
      const distIndexPath = path.join(outDirAbs, 'index.html');
      if (!fs.existsSync(distIndexPath)) return;

      const builtRootHtml = fs.readFileSync(distIndexPath, 'utf8');
      for (const route of ROUTE_CONFIGS) {
        if (route.path === '/') continue;

        const routeHtml = renderRouteHtml(builtRootHtml, route, process.env.VITE_GSC_VERIFICATION);
        const relDir = route.path.replace(/^\/+|\/+$/g, '');
        const targetDir = path.join(outDirAbs, relDir);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml, 'utf8');
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(path.join(outDirAbs, 'sitemap.xml'), buildSitemapXml(todayIso), 'utf8');
    },
  };
}
