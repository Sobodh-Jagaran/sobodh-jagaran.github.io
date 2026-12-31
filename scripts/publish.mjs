#!/usr/bin/env node
/**
 * Publish the built SPA to the repository root.
 *
 * GitHub Pages serves this repo from the root of `main`, not from `dist/`.
 * `dist/` stays gitignored; this command copies only the shell and the hashed
 * bundles into the tree that Pages actually serves.
 *
 * Direction is one-way:
 *   html/shell.html + content/*.json  ->  dist/  ->  root index.html / 404.html
 *
 * The source shell is never a publish target. That boundary was added after
 * root index.html was briefly both source and output.
 */

import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENERATED_BANNER } from './lib/content.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'dist');
const DIST_INDEX = resolve(DIST, 'index.html');
const DIST_404 = resolve(DIST, '404.html');
const DIST_ASSETS = resolve(DIST, 'assets', 'build');
const OUT_ASSETS = resolve(ROOT, 'assets', 'build');
const SOURCE_SHELL = resolve(ROOT, 'html', 'shell.html');

if (!existsSync(SOURCE_SHELL)) {
  console.error('✗ html/shell.html is missing — published output must never be the source');
  process.exit(1);
}
if (!existsSync(DIST_INDEX)) {
  console.error('✗ dist/index.html is missing — run `npm run build` first');
  process.exit(1);
}
if (!existsSync(DIST_404)) {
  console.error('✗ dist/404.html is missing — the build did not emit the deep-link fallback');
  process.exit(1);
}
if (!existsSync(DIST_ASSETS)) {
  console.error('✗ dist/assets/build is missing — run `npm run build` first');
  process.exit(1);
}

const shell = readFileSync(DIST_INDEX, 'utf8');
const fallback = readFileSync(DIST_404, 'utf8');

if (!shell.includes(GENERATED_BANNER)) {
  console.error('✗ dist/index.html has no generated-file banner — refusing to publish');
  process.exit(1);
}
if (shell.includes('{{')) {
  console.error('✗ dist/index.html contains unresolved {{tokens}} — refusing to publish');
  process.exit(1);
}
if (shell !== fallback) {
  console.error('✗ dist/404.html differs from dist/index.html — deep links would render differently');
  process.exit(1);
}

copyFileSync(DIST_INDEX, resolve(ROOT, 'index.html'));
copyFileSync(DIST_404, resolve(ROOT, '404.html'));

for (const page of ['services.html', 'work.html', 'about.html']) {
  if (!existsSync(resolve(DIST, page))) {
    console.error(`✗ dist/${page} is missing — run \`npm run build\` first`);
    process.exit(1);
  }
  copyFileSync(resolve(DIST, page), resolve(ROOT, page));
}

rmSync(OUT_ASSETS, { recursive: true, force: true });
mkdirSync(OUT_ASSETS, { recursive: true });
cpSync(DIST_ASSETS, OUT_ASSETS, { recursive: true });

console.log('✓ published index.html, services.html, work.html, about.html, 404.html and assets/build/ to the repo root');
