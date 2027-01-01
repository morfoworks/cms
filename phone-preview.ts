// On a phone Sveltia shows the form or the preview, one at a time, behind one button that admin.css draws as a switch,
// "Επεξεργασία | Προεπισκόπηση". Here the two keep their place: the preview opens where the form was, the form where it was
// left, and a text clicked in the preview opens its field, as it does beside the form on a wide screen.
const switchButton = () => document.querySelector<HTMLElement>('.pane-wrapper > [data-mode] .header button[aria-pressed]');
const form = () => document.querySelector<HTMLElement>('.pane-wrapper > [data-mode="edit"] .content');
const preview = () => document.querySelector<HTMLElement>('.pane-wrapper > [data-mode="preview"]');
const pause = () => new Promise((resolve) => setTimeout(resolve, 100));

/** The element showing a field, or the nearest group around it that is there. */
const showing = (root: ParentNode, path: string): HTMLElement | undefined => {
  for (const keys = path.split('.'); keys.length; keys.pop()) {
    const marks = [...root.querySelectorAll<HTMLElement>(`[data-key-path="${CSS.escape(keys.join('.'))}"]`)].filter((mark) => mark.getClientRects().length);
    // A phone number is in the header too: the page's own sections come first.
    if (marks.length) return marks.find((mark) => mark.closest('[data-cms-section]')) ?? marks[0];
  }
};

/** Brings a field to `y` pixels below the top of a pane, again as what is above it loads and grows. */
const bring = async (path: string, y: number, pane: () => { root: ParentNode; scroller: Element; top: number } | undefined) => {
  for (let tries = 0, done = 0; tries < 40 && done < 4; tries++) {
    const { root, scroller, top } = pane() ?? {};
    const mark = root && showing(root, path);
    if (mark) scroller!.scrollTop += mark.getBoundingClientRect().top - top! - y;
    if (mark?.dataset.keyPath === path) done++;
    await pause();
  }
};
const inForm = () => {
  const scroller = form();
  return scroller ? { root: scroller, scroller, top: scroller.getBoundingClientRect().top } : undefined;
};
const inPreview = () => {
  const page = preview()?.querySelector('iframe')?.contentDocument;
  return page?.querySelector('[data-key-path]') ? { root: page, scroller: page.scrollingElement!, top: 0 } : undefined;
};

// Where the form was left: the field a little below its top, and how far below.
let left: { path: string; y: number } | undefined;
let opening = false;

document.addEventListener(
  'click',
  (event) => {
    const button = (event.target as Element).closest<HTMLElement>('button');
    if (!button || button !== switchButton()) return;
    const toPreview = button.getAttribute('aria-pressed') === 'false';
    // A tap on the half already chosen does nothing. A screen reader presses the middle, which always switches.
    const { left: start, width } = button.getBoundingClientRect();
    const fromMiddle = event.clientX - start - width / 2;
    if (event.detail && Math.abs(fromMiddle) > 12 && fromMiddle > 0 !== toPreview) return event.stopImmediatePropagation();
    if (toPreview) {
      const box = form()!.getBoundingClientRect();
      const field = document.elementFromPoint(box.left + box.width / 2, box.top + 80)?.closest<HTMLElement>('.field[data-key-path]');
      left = field ? { path: field.dataset.keyPath!, y: field.getBoundingClientRect().top - box.top } : undefined;
      if (left && form()!.scrollTop > 0) bring(left.path, 80, inPreview);
    } else if (left && !opening) bring(left.path, left.y, inForm);
  },
  true,
);

// Sveltia's own message to open a field, sent by a click in the preview or the list of errors, needs the form on screen.
addEventListener('message', async ({ data, origin }) => {
  if (origin !== location.origin || data?.type !== 'highlight-editor-field' || form() || !preview()) return;
  opening = true;
  switchButton()?.click();
  opening = false;
  for (let tries = 0; tries < 30 && !form()?.querySelector('.field'); tries++) await pause();
  postMessage(data, origin);
});
