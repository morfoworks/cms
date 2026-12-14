// The Morfoworks CMS as an Astro integration: Sveltia on /admin/ (admin.astro) with its live preview of the homepage
// (preview.ts) and the studio's Greek words for it (words.js). Each site keeps its own public/admin/config.yml.
//
//   integrations: [cms({ locales: ['el', 'en'], seed: '/seed/manifest.json' })]
//
// locales: the site's languages, the first served at the root and each other under /<locale>/. Default ['el'].
// seed:    the demo's manifest for Sveltia's in-browser test repo; client sites leave it out.
import { clientWords } from './words.js';

const id = 'virtual:morfoworks-cms';

export default function cms({ locales = ['el'], seed = null } = {}) {
  const options = {
    name: 'morfoworks-cms-options',
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load: (source) => (source === `\0${id}` ? `export const locales = ${JSON.stringify(locales)};\nexport const seed = ${JSON.stringify(seed)};` : undefined),
  };
  return {
    name: '@morfoworks/cms',
    hooks: {
      'astro:config:setup': ({ injectRoute, updateConfig }) => {
        injectRoute({ pattern: '/admin', entrypoint: new URL('./admin.astro', import.meta.url) });
        updateConfig({
          vite: {
            plugins: [options, clientWords],
            // In dev, Vite pre-bundles dependencies without running plugins; leaving Sveltia out lets clientWords reach it there too.
            optimizeDeps: { exclude: ['@sveltia/cms'] },
            // The Sveltia bundle on /admin is ~2.6 MB by design; only warn about chunks bigger than that.
            build: { chunkSizeWarningLimit: 3000 },
          },
        });
      },
    },
  };
}
