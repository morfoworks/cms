/// <reference path="./virtual.d.ts" />
// Live CMS preview: the real homepage in the language being edited, with the entry's current values swapped in as the client types.
// Components mark the editable spots:
//   data-cms="a.b"             text
//   data-cms-paragraphs="a.b"  plain text, split into <p> on blank lines
//   data-cms-img="a.b"         image object { src, alt }
//   data-cms-if="a.b"          hidden while the field is empty (a "Directions" link while there is no map link)
//   data-cms-list="a.b"        list container; its first child is the item template, inside which
//     data-cms-item="key" is text, data-cms-item-img means the item itself is { src, alt },
//     and data-cms-index shows the position as 01, 02, ...
//   data-cms-section="a"       the block that shows top-level field `a`
//   data-key-path="a.b"        fixed text that belongs to field a.b (a "Call" button, an "Address" label): only opens it
// Something the built page doesn't render yet (e.g. a photo for a section that had none) appears once a save is published.
// Each mark also becomes a `data-key-path`, Sveltia's link between preview and form: clicking a marked element opens its field,
// focusing a field scrolls the preview to it, and Sync Scrolling pairs the outermost one at the top of each pane (the sections).
// Clicking anything else opens the nearest marked block around it, so give every visible bit of a field one of these marks.
// The site's languages come from the integration's `locales` option: the first at the root, each other under /<locale>/.
import CMS, { type CustomPreviewTemplateProps } from '@sveltia/cms';
import { locales } from 'virtual:morfoworks-cms';

const [defaultLocale] = locales;
const localePath = (locale: string) => (locale === defaultLocale ? '/' : `/${locale}/`);
// The site splits paragraphs the same way.
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

type Data = Record<string, any>;
type Image = { src?: string; alt?: string } | undefined;

const { createElement: h, useEffect, useRef, useState } = CMS.React;

// Each language's homepage, fetched once and again after a save is published (publish.ts). One that failed isn't kept.
const homepages = new Map<string, Promise<Document>>();
const fetchHomepage = async (locale: string) => {
  const response = await fetch(localePath(locale));
  if (!response.ok) throw new Error(`${response.url}: ${response.status}`);
  return new DOMParser().parseFromString(await response.text(), 'text/html');
};
export const loadHomepage = (locale: string) => {
  if (!homepages.has(locale)) {
    const homepage = fetchHomepage(locale);
    homepages.set(locale, homepage);
    homepage.catch(() => homepages.delete(locale));
  }
  return homepages.get(locale)!;
};
export const forgetHomepages = () => homepages.clear();

// Sveltia passes the language being previewed as the entry's `data`, and the site's other languages under `i18n`.
const previewLocale = (entry: CustomPreviewTemplateProps['entry']) => {
  const others = Object.keys((entry.get('i18n') as any)?.toJS?.() ?? {});
  return locales.find((locale) => !others.includes(locale)) ?? defaultLocale;
};

const at = (obj: Data, path: string): any => path.split('.').reduce((value, key) => value?.[key], obj);

export function fill(root: HTMLElement, data: Data, assetUrl: (src: string) => string | undefined) {
  const setText = (el: HTMLElement, value: unknown) => (el.textContent = value == null ? '' : String(value));
  const setImage = (el: HTMLElement, value: Image) => {
    el.hidden = !value?.src;
    // Not `instanceof HTMLImageElement`: the preview lives in an iframe, whose elements come from its own window.
    if (el.localName !== 'img' || !value?.src) return;
    const img = el as HTMLImageElement;
    img.alt = value.alt ?? '';
    // A photo the CMS has not loaded yet comes back as its path in content.json (/src/assets/uploads/…), which the
    // built site does not serve: keep the built page's resized copy of it. Uploads and loaded photos are blob: URLs.
    const url = assetUrl(value.src);
    if (!url || url.startsWith('/src/')) return;
    // The built page's srcset points at the resized originals and would win over a new upload.
    img.removeAttribute('srcset');
    img.src = url;
  };
  const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];

  const key = (el: HTMLElement, path: string) => (el.dataset.keyPath = path);

  for (const list of all('[data-cms-list]')) {
    const template = list.firstElementChild;
    if (!template) continue;
    const path = list.dataset.cmsList!;
    const items: Data[] = at(data, path) ?? [];
    key(list, path);
    list.replaceChildren(
      ...items.map((item, i) => {
        const el = template.cloneNode(true) as HTMLElement;
        key(el, `${path}.${i}`);
        for (const node of [el, ...el.querySelectorAll<HTMLElement>('*')]) {
          if (node.dataset.cmsItem) {
            setText(node, item?.[node.dataset.cmsItem]);
            key(node, `${path}.${i}.${node.dataset.cmsItem}`);
          }
          if ('cmsItemImg' in node.dataset) {
            setImage(node, item);
            key(node, `${path}.${i}.src`);
          }
          if ('cmsIndex' in node.dataset) node.textContent = String(i + 1).padStart(2, '0');
        }
        return el;
      }),
    );
  }

  for (const el of all('[data-cms-if]')) {
    el.hidden = !at(data, el.dataset.cmsIf!);
    key(el, el.dataset.cmsIf!);
  }
  for (const el of all('[data-cms-section]')) key(el, el.dataset.cmsSection!);
  for (const el of all('[data-cms]')) {
    setText(el, at(data, el.dataset.cms!));
    key(el, el.dataset.cms!);
  }
  // A photo's own field is its file (`.src`): clicking the picture opens the picker's field rather than the whole group.
  for (const el of all('[data-cms-img]')) {
    setImage(el, at(data, el.dataset.cmsImg!));
    key(el, `${el.dataset.cmsImg}.src`);
  }
  for (const el of all('[data-cms-paragraphs]')) {
    const doc = el.ownerDocument;
    el.replaceChildren(
      ...paragraphs(at(data, el.dataset.cmsParagraphs!) ?? '').map((p) => Object.assign(doc.createElement('p'), { textContent: p })),
    );
    key(el, el.dataset.cmsParagraphs!);
  }
}

export const LivePreview = ({ entry, getAsset, document: doc }: CustomPreviewTemplateProps) => {
  const root = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<Document | null>(null);
  const locale = previewLocale(entry);

  useEffect(() => void loadHomepage(locale).then(setPage), [locale]);

  // Keep clicks from navigating the preview frame. On the window, so Sveltia's listener on the document sees the click
  // first: it ignores prevented clicks, and opens the clicked element's field otherwise.
  useEffect(() => {
    const win = doc.defaultView!;
    const stop = (event: Event) => event.preventDefault();
    win.addEventListener('click', stop);
    return () => win.removeEventListener('click', stop);
  }, []);

  // Outline the innermost field under the pointer, so it's clear what a click will edit. Sections and lists are only
  // there to pair the panes, so they get none.
  useEffect(() => {
    const style = doc.createElement('style');
    style.textContent = `[data-key-path]:not([data-cms-section], [data-cms-list]):hover:not(:has([data-key-path]:hover)) {
      outline: 2px dashed color-mix(in srgb, currentColor 45%, transparent);
      outline-offset: 4px;
      cursor: pointer;
    }`;
    doc.head.append(style);
    return () => style.remove();
  }, []);

  // Bring the site's styles, accent colour and language into the preview frame (the styles once: they're the same in every language).
  useEffect(() => {
    if (!page) return;
    doc.documentElement.setAttribute('style', page.documentElement.getAttribute('style') ?? '');
    // Sync Scrolling sets the frame's scroll position every frame; a site's smooth scrolling would animate each one and lag.
    doc.documentElement.style.scrollBehavior = 'auto';
    doc.documentElement.lang = page.documentElement.lang;
    if (!doc.head.querySelector('[data-site-style]'))
      for (const el of page.head.querySelectorAll('link[rel="stylesheet"], style')) {
        const copy = doc.importNode(el, true) as HTMLElement;
        copy.dataset.siteStyle = '';
        doc.head.append(copy);
      }
  }, [page]);

  useEffect(() => {
    if (!page || !root.current) return;
    root.current.innerHTML = page.body.innerHTML;
    const data = (entry.get('data') as any)?.toJS?.() ?? {};
    fill(root.current, data, (src) => getAsset(src)?.url);
  });

  return h('div', { ref: root });
};
