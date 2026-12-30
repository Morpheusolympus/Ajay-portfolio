import { defineConfig } from 'vite';
import { renderBody, renderHead } from './scripts/render.js';

// The site's full address, used for link previews. Change it if the site gets its own domain.
const site = process.env.SITE_URL || 'https://ajay-portfolio.ajaykarthik-ldn.workers.dev';

export default defineConfig({
  base: './',
  build: { target: 'es2020', cssTarget: ['safari15', 'chrome100'], assetsInlineLimit: 0 },
  plugins: [{
    name: 'render-content',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--head-->', () => renderHead(site)).replace('<!--body-->', () => renderBody()) },
  }],
});
