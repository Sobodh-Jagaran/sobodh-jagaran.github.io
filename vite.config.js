import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import {
  GENERATED_BANNER,
  applyTokens,
  buildJsonLd,
  loadContent,
  pageHtml,
  rawTokens,
} from './scripts/lib/content.mjs';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));

/**
 * This repository is a GitHub *user* site: sobodh-jagaran.github.io is served
 * at the domain root, not under a /repo-name/ subpath. The base is therefore
 * "/". If the site ever moves to a project Pages URL, change this one value.
 */
const BASE = '/';

const PUBLIC_ROUTES = new Set(['/', '/services', '/work', '/about']);

/** Keep the generated marker next to the doctype, never before it. */
const withGeneratedBanner = (html) =>
  /<!doctype html>/i.test(html)
    ? html.replace(/<!doctype html>/i, `<!DOCTYPE html>\n${GENERATED_BANNER}`)
    : `${GENERATED_BANNER}\n${html}`;

export default defineConfig({
  base: BASE,
  server: { port: 5173 },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets/build',
    rollupOptions: {
      input: {
    main: resolve(ROOT, 'html/shell.html'),
      },
    },
  },
  plugins: [
    {
      name: 'public-site-html',

      /**
       * Vite's dev fallback looks for /index.html. Root index.html is a
       * generated publish artifact, so direct clean-URL requests are rewritten
       * to the real source shell before Vite's internal middleware runs.
       */
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') return next();

          const url = new URL(req.url || '/', 'http://localhost');
          const path = url.pathname.replace(/\/+$/, '') || '/';

          if (!PUBLIC_ROUTES.has(path)) return next();

      req.url = `/html/shell.html${url.search}`;
          next();
        });
      },

      transformIndexHtml(html) {
        const { site, offers } = loadContent();

        if (!html.includes('<!--@jsonld-->')) {
          throw new Error('html/shell.html is missing the <!--@jsonld--> placeholder');
        }

        // Shell meta/title/WhatsApp links come from content/site.json. A
        // missing token throws instead of shipping a literal {{...}}.
        const scope = { site: { ...site, year: new Date().getFullYear() } };
        const withTokens = applyTokens(html, scope, rawTokens(site));

        return withGeneratedBanner(
          withTokens.replace('<!--@jsonld-->', buildJsonLd(site, offers))
        );
      },

      writeBundle() {
        // Vite emits dist/html/shell.html because the source lives in html/.
        // Pages needs dist/index.html; remove the intermediate directory so
        // the publish step has exactly one shell to copy.
        const distDir = resolve(ROOT, 'dist');
        const builtShell = resolve(distDir, 'html', 'shell.html');
        const distIndex = resolve(distDir, 'index.html');

        if (existsSync(builtShell)) {
          copyFileSync(builtShell, distIndex);
          rmSync(resolve(distDir, 'html'), { recursive: true, force: true });
        }

        if (!existsSync(distIndex)) {
          throw new Error('Build did not produce dist/index.html');
        }

        // GitHub Pages has no rewrite rules. A refresh on /services or /about
        // must land on the shell, not a dead 404. This copy makes that work.
        copyFileSync(distIndex, resolve(distDir, '404.html'));

        const { site } = loadContent();
        const shell = readFileSync(distIndex, 'utf8');
        Object.keys(site.pages).forEach((route) => {
          writeFileSync(resolve(distDir, `${route}.html`), pageHtml(shell, site, route));
        });
      },
    },
  ],
});
