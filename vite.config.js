import { defineConfig } from 'vite';
import { renderBody, renderHead } from './scripts/render.js';

// Cloudflare Pages sets CF_PAGES_URL. Set SITE_URL once you have your own domain.
const site = process.env.SITE_URL || process.env.CF_PAGES_URL || '';

export default defineConfig({
  base: './',
  build: { target: 'es2020', cssTarget: ['safari15', 'chrome100'], assetsInlineLimit: 0 },
  plugins: [{
    name: 'render-content',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--head-->', () => renderHead(site)).replace('<!--body-->', () => renderBody()) },
  }],
});
