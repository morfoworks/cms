// Without a mouse Sveltia swaps a list item's drag handle for up and down arrows, as browsers don't drag by touch. This
// edit to its code keeps the handle, and reorder.ts makes it work under a finger. Sveltia's other lists, which have no
// separate handle, keep their arrows. If a Sveltia upgrade moves this, a phone has no handle and the demo's `pnpm test:cms`
// says so.
const mouseOnly = /([\w$]+\.hasMouse)(?=&&([\w$]+)\(\)!==`buttons`)/;

export const touchHandle = {
  name: 'sveltia-touch-handle',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/@sveltia/cms/npm/') || !mouseOnly.test(code)) return;
    return code.replace(mouseOnly, (_, hasMouse, part) => `(${hasMouse}||${part}()===\`handle\`)`);
  },
};
