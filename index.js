// The Morfoworks CMS as an Astro integration: Sveltia on /admin/ (admin.astro) with its live preview of the homepage
// (preview.ts), the publishing status after a save (publish.ts), the studio's Greek words for it (words.js), a language
// picker that keeps the preview open on a phone (language-picker.js), list items that reorder by touch (touch-handle.js,
// reorder.ts), and only the settings (client-settings.js) and banners (banners.js) a client needs.
// Each site keeps its own public/admin/config.yml.
//
//   integrations: [cms({ locales: ['el', 'en'], seed: '/seed/manifest.json' })]
//
// locales: the site's languages, the first served at the root and each other under /<locale>/. Default ['el'].
// seed:    the demo's manifest for Sveltia's in-browser test repo; client sites leave it out.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { fewerBanners } from './banners.js';
import { clientSettings } from './client-settings.js';
import { languagePicker } from './language-picker.js';
import { touchHandle } from './touch-handle.js';
import { clientWords } from './words.js';

const id = 'virtual:morfoworks-cms';

// When the commit this build is made from was created, in seconds: publish.ts knows a save is live once the site's
// build.json reaches it. Without git, when the build started, which is also after the commit.
const committedAt = (root) => {
  try {
    return Number(execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: fileURLToPath(root), encoding: 'utf8' })) || undefined;
  } catch {}
};

// Whether the homepage is all there is to edit, by the site's config.yml: the pages list then shows a picture of it.
const isOnePage = (publicDir) => {
  const { collections = [], singletons = [] } = parse(readFileSync(new URL('admin/config.yml', publicDir), 'utf8'));
  const files = collections.length === 1 && !singletons.length && collections[0].files;
  return files?.length === 1 && files[0].name === 'content';
};

export default function cms({ locales = ['el'], seed = null } = {}) {
  let root, publicDir;
  const options = {
    name: 'morfoworks-cms-options',
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load: (source) => {
      if (source !== `\0${id}`) return;
      const values = { locales, seed, onePage: isOnePage(publicDir) };
      return Object.entries(values).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`).join('\n');
    },
  };
  const startedAt = Math.floor(Date.now() / 1000);
  return {
    name: '@morfoworks/cms',
    hooks: {
      'astro:config:setup': ({ config, injectRoute, updateConfig }) => {
        ({ root, publicDir } = config);
        injectRoute({ pattern: '/admin', entrypoint: new URL('./admin.astro', import.meta.url) });
        updateConfig({
          vite: {
            plugins: [options, clientWords, languagePicker, clientSettings, fewerBanners, touchHandle],
            // In dev, Vite pre-bundles dependencies without running plugins; leaving Sveltia out lets ours reach it there too.
            optimizeDeps: { exclude: ['@sveltia/cms'] },
            // The Sveltia bundle on /admin is ~2.6 MB by design; only warn about chunks bigger than that.
            build: { chunkSizeWarningLimit: 3000 },
          },
        });
      },
      // The demo's saves stay in the visitor's browser and never publish, so it gets no build.json and no status.
      'astro:build:done': async ({ dir }) => {
        if (seed) return;
        const build = { committedAt: committedAt(root) ?? startedAt };
        await writeFile(new URL('admin/build.json', dir), JSON.stringify(build));
      },
    },
  };
}
