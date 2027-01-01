# Morfoworks CMS

`@morfoworks/cms`: the Sveltia CMS every Morfoworks site uses, as an Astro integration. Each site has its own design; this package is what they share. A site installs it from GitHub by tag and adds it to `astro.config.mjs`:

```js
// package.json: "@morfoworks/cms": "github:morfoworks/cms#v1.0.0"
import cms from '@morfoworks/cms';
integrations: [cms({ locales: ['el', 'en'] })]
```

The site keeps its own `public/admin/config.yml`: fields, backend, login.

## Files

- `index.js`: the integration. Adds the `/admin` route, the options (`locales`, `seed`) and whether the site is one page as a virtual module, the Vite plugins, and `/admin/build.json` (the time of the commit each build is made from; not on the demo).
- `admin.astro`: the admin page. It sets Sveltia's preferences (Greek on a first visit, draft backups on) and its `theme` option (the blue, the font, the corners), and adds the unsaved-changes dialog and photo-field clicks. `/admin/?setup` shows "Use Admin Secret" on the login page, which opens the login Worker's setup; clients never see it.
- `admin.css`: its look, over Sveltia's (lists and search results, the editor, the photos, settings, menus, dialogs, toasts). Sveltia's theme variables are named once, in the block near the top, each with a fallback; the rest of the file uses our names. While a field has an error, Sveltia's own button for its list of errors sits beside Save, and the list covers the preview. With the system's high contrast on, Sveltia's colours stay.
- `preview.ts`: the live preview of the site's real homepage.
- `phone-preview.ts`: on a phone, where the form and the preview take turns, each keeps its place, and a click in the preview opens the field in the form. The switch between them is Sveltia's preview button, drawn by `admin.css`.
- `publish.ts`: after a save, a card showing publishing until the site's `build.json` has the save, then "Δημοσιεύτηκε". In the editor the card gives way to a thin bar across the top of the screen, so it never covers the form. It hooks Sveltia's `preSave`/`postSave` events, not its markup.
- `thumbnail.ts`: the picture of the homepage on the pages list, only where `config.yml` has nothing else to edit (any other site gets a list of rows), laid over Sveltia's row by a CSS anchor rather than put in its markup.
- `words.js`: Sveltia's wording for a client, in Greek and English (photos are "εικόνες", pages "Σελίδες", a draft backup "αλλαγές που δεν αποθηκεύτηκαν"), what Sveltia's Greek still lacks, and no banner offering to switch to the browser's language.
- `language-picker.js`: on a phone, where Sveltia shows the form or the preview, picking a language in the preview keeps the preview open. It edits Sveltia's code at build time.
- `touch-handle.js` and `reorder.ts`: reordering list items by touch. The first keeps the drag handle where there is no mouse (an edit to Sveltia's code at build time); the second turns a finger on it into the drag events Sveltia reorders by.
- `client-settings.js`: which CMS settings a client sees (account, appearance, language, accessibility). An account with the admin role on the login Worker sees them all. It edits Sveltia's code at build time.
- `banners.js`: takes out the banners a client can do nothing about (entry locks unavailable, a GitHub incident, Sveltia's own news). A banner stays only if it protects their work or they can act on it, and says so in one or two short sentences of their words, without naming GitHub or Sveltia. It edits Sveltia's code at build time.
- `package.json`: pins `@sveltia/cms` to an exact version.

## What a site must provide

- Languages: the first in `locales` is served at `/`, each other under `/<locale>/`.
- In `config.yml`, a file entry named `content` holding the homepage's fields, which is what gets the live preview.
- In `config.yml`, an optional photo as a required group with an optional `src` (the demo's `hero.image`), and a schema that takes an empty `src` as no photo (`optionalImage` in the demo's `site.ts`). Sveltia puts a tick box above an optional group, and gives a required photo no × to remove it. Name the photo's description `alt` and put it after the photo: the form hides it until there is a photo.
- In `config.yml`, `type: email` or `type: url` on a text field the schema checks as one, and a schema that takes an optional text as missing (`alt` in the demo's `site.ts`): Sveltia leaves an empty optional field out of the file. A value the form accepts and the build refuses stops the site publishing.
- A page that closes up around an empty optional field: its element goes, and its padding, margin, gap, label and border go with it, so the section looks designed without it. Put the space on the element itself or in the parent's `gap`, never on its neighbours. For a text, keep the element in the page with `hidden={!value}` and `data-cms-if` beside `data-cms`, so the preview shows it again as the client types. Look at the page with each optional field empty.
- Every client-editable element of the homepage marked with the `data-cms*` attributes listed at the top of `preview.ts`. Plain-text paragraphs split on blank lines, as the preview splits them.

After a change to any of these, the tag message says what each site must change.

## Changing the admin's look

- Take the lightest tool that works: Sveltia's `theme` option, then one of its theme variables, then CSS, then a script that clicks Sveltia's own button, then an edit to its code at build time.
- Tie each rule to the markup it needs, and newer CSS to `@supports`, so that when an upgrade changes something Sveltia's plain version returns, not a broken one. The demo's `pnpm test:cms` has to open whatever a new rule is for, or it reports the rule as matching nothing.
- A button replaced by a click on something larger is hidden visually, not with `display: none`, so the keyboard still reaches it.
- Before a release, look at it on the demo in light and dark, at phone width, in Greek and English, by keyboard, in Firefox, and with high contrast and reduced motion on.

## Releasing a change

The demo (`morfoworks/demo`) is the test site: every version reaches it first, the way it will reach a client, through a version bump.

1. Here: commit on a branch and push.
2. In the demo, on a branch: `pnpm add github:morfoworks/cms#<commit>`, then `pnpm check` and `pnpm test:cms`. Open a PR and try `/admin/` on its Cloudflare preview. Claude opens this PR for every pushed CMS change without asking, and moves it to each new commit, so the user can try the change on the preview.
3. Once both pass: merge here, tag the merged commit (`git tag v1.0.1 && git push origin v1.0.1`), point the demo PR at the tag, and merge it.
4. Bring `cms-test` to the demo's `main`: its code is the demo's, and its `CLAUDE.md` has the merge and the few lines that differ. Then log in on its site, save, and check that the save reaches its repo and the publishing card turns to "Δημοσιεύτηκε": the demo never logs in or publishes, so this is the only test of either.
5. Then each client repo: a PR with the bump, `pnpm check` and `pnpm test:cms` if it has one, the Cloudflare build, merge.

The tag is the version. Every release bumps the patch number (v1.0.1, v1.0.2), new features included; only a refactor big enough to call for it raises the minor or major number.

## Upgrading Sveltia

Change the pin in `package.json` and release as above. The demo's `pnpm test:cms` names each rule of `admin.css` that no longer matches anything, each variable that no longer has a value, and each feature of `admin.astro` that stopped: fix the selector, or the name in the block near the top of `admin.css`. Then look through the admin for new parts of Sveltia a client doesn't need, or that are still in English, which no test can name. pnpm refuses package versions younger than its minimum release age, so a site installing a brand-new Sveltia either waits until it is old enough or lists it under `minimumReleaseAgeExclude` in its `pnpm-workspace.yaml`.

## Trying a change locally

In a site: `pnpm add file:<path to this repo>` (it copies the files, so run it again after each change), then go back to the tag before committing.
