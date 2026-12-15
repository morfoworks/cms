// The picture of the homepage on the pages list (#thumbnail in admin.astro), on a site with no other page. After a save it
// shows the new texts at once; a new photo exists only in the rebuilt site, so it comes when publishing is done (publish.ts).
// The page is written into the frame rather than loaded from `/`, because the sites forbid being framed.
import CMS from '@sveltia/cms';
import { locales, onePage } from 'virtual:morfoworks-cms';
import { fill, loadHomepage } from './preview';

const draw = async (homepage: Promise<Document>, saved?: Record<string, any>) => {
  try {
    const page = (await homepage).cloneNode(true) as Document;
    for (const script of page.querySelectorAll('script')) script.remove();
    if (saved) fill(page.body, saved, () => undefined);
    // Only to look at: no scrollbar, and Tab skips its links.
    page.documentElement.style.overflow = 'hidden';
    page.body.inert = true;
    document.querySelector<HTMLIFrameElement>('#thumbnail iframe')!.srcdoc = page.documentElement.outerHTML;
  } catch (error) {
    // The list works without it: the picture's place stays grey.
    console.warn('No picture of the homepage', error);
  }
};

export const showPublished = () => onePage && draw(loadHomepage(locales[0], true));

if (onePage) {
  CMS.registerEventListener({
    name: 'postSave',
    handler: ({ entry }) => void draw(loadHomepage(locales[0]), (entry.get('data') as any).toJS()),
  });
  draw(loadHomepage(locales[0]));
}
