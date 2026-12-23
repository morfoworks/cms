// On a phone Sveltia shows the form or the preview, never both, and its language picker belongs to the form: picking a
// language in the preview jumped back to the form, and the picker went blank while the preview showed. These two edits to
// Sveltia's code keep the preview open in the language picked, and the language's name in the picker. `small` is Sveltia's
// own test for a screen with one pane. If a Sveltia upgrade moves either, the picker works Sveltia's way again and the demo's
// `pnpm test:cms` says so.
const small = /([\w$]+)\.isSmallScreen\|\|\1\.isMediumScreen/;
const shown = /([\w$]+\(\)\.current)\?\.mode===`preview`\?`preview`:void 0/;
const picked = /([\w$]+\(\)\.current)=\{mode:`edit`,locale:([\w$]+)\}(?=,[\w$]+\(\)\.current\?\.mode===`preview`&&)/;

export const languagePicker = {
  name: 'sveltia-language-picker',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/@sveltia/cms/npm/') || ![small, shown, picked].every((part) => part.test(code))) return;
    const [isSmall] = code.match(small);
    return code
      .replace(shown, (_, pane) => `${pane}?.mode===\`preview\`?(${isSmall}?${pane}.locale:\`preview\`):void 0`)
      .replace(picked, (_, pane, locale) => `${pane}={mode:(${isSmall})&&${pane}?.mode||\`edit\`,locale:${locale}}`);
  },
};
