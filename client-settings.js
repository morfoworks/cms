// The CMS settings a client sees: their account, light or dark, the CMS's language and underlined links. The rest are for
// us (API keys, developer mode, clearing the browser's data) or do nothing here (draft backups, which admin.astro keeps
// on), so only an account with the admin role on the login Worker gets them, by menu or by address. This filters the list
// in Sveltia's code at build time. If a Sveltia upgrade moves either part, everyone sees every setting again and the demo's
// `pnpm test:cms` says so.
const forClients = ['account', 'appearance', 'language', 'accessibility'];
const role = /[\w$]+\.account\?\.role\b/;
const lastPanel = /\{key:`developer`,icon:`code_xml`,component:[\w$]+\}\]/;

export const clientSettings = {
  name: 'sveltia-client-settings',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/@sveltia/cms/npm/') || ![role, lastPanel].every((part) => part.test(code))) return;
    const [accountRole] = code.match(role);
    return code.replace(lastPanel, (end) => `${end}.filter(({key})=>${accountRole}===\`admin\`||${JSON.stringify(forClients)}.includes(key))`);
  },
};
