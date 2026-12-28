// Banners Sveltia shows that a client can do nothing about, taken out of its code at build time:
//   - entry locks unavailable: the login Worker's live connection dropped, which mends itself and never affects a save;
//   - an incident at GitHub, often in a part of it the CMS doesn't use (a save that fails says so itself);
//   - the news that Sveltia works on phones.
// Those that protect their work stay: offline, someone else editing the page, the page changed elsewhere. If a Sveltia
// upgrade moves one of these, its banner returns and the demo's `pnpm test:cms` says so.
const edits = [
  // Only the banner's own reading of the lock: whatever else Sveltia does with it is left alone.
  [/(?<=\(\(\)=>)[\w$]+\([\w$]+\.lockKey\)(?=\))/, (lock) => `(lock=>lock?.type===\`unavailable\`?void 0:lock)(${lock})`],
  [/\[`minor`,`major`\](?=\.includes\()/, () => '[]'],
  [/(?<=\(`mobileCta`\);)[\w$]+\(\(\)=>\{[\w$]+\.showIfNeeded\(\)\}\);/, () => ''],
];

export const fewerBanners = {
  name: 'sveltia-fewer-banners',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/@sveltia/cms/npm/') || !edits.some(([part]) => part.test(code))) return;
    return edits.reduce((code, [part, edit]) => code.replace(part, edit), code);
  },
};
